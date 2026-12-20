import { deflateSync, inflateSync } from 'node:zlib';

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const MAX_SIDE = 4096;
const MAX_PNG_BYTES = MAX_SIDE * (MAX_SIDE * 4 + 1) + 2 * 1024 * 1024;
const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, start) => {
  let value = start;
  for (let bit = 0; bit < 8; bit++) {
    value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  }
  return value;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function checkDimensions(width, height) {
  for (const side of [width, height]) {
    if (!Number.isInteger(side) || side < 1 || side > MAX_SIDE) {
      throw new RangeError(`Image dimensions must be integers from 1 to ${MAX_SIDE}`);
    }
  }
}

function checkFrame(frame) {
  if (!frame || typeof frame !== 'object') throw new TypeError('Expected an RGBA frame');
  const { width, height, data } = frame;
  checkDimensions(width, height);
  if (!(data instanceof Uint8Array) || data.length !== width * height * 4) {
    throw new TypeError('Expected four RGBA bytes per pixel');
  }
}

function pngChunk(type, payload) {
  const chunk = Buffer.allocUnsafe(payload.length + 12);
  chunk.writeUInt32BE(payload.length);
  chunk.write(type, 4, 4, 'ascii');
  payload.copy(chunk, 8);
  chunk.writeUInt32BE(crc32(chunk.subarray(4, -4)), chunk.length - 4);
  return chunk;
}

export function encodePNG(frame) {
  checkFrame(frame);
  const { width, height, data } = frame;
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const stride = width * 4;
  const rows = Buffer.allocUnsafe((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const offset = y * (stride + 1);
    rows[offset] = 0;
    rows.set(data.subarray(y * stride, (y + 1) * stride), offset + 1);
  }
  return Buffer.concat([
    SIGNATURE, pngChunk('IHDR', header), pngChunk('IDAT', deflateSync(rows)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function paeth(left, above, upperLeft) {
  const estimate = left + above - upperLeft;
  const leftDistance = Math.abs(estimate - left);
  const aboveDistance = Math.abs(estimate - above);
  const cornerDistance = Math.abs(estimate - upperLeft);
  if (leftDistance <= aboveDistance && leftDistance <= cornerDistance) return left;
  if (aboveDistance <= cornerDistance) return above;
  return upperLeft;
}

function unpackRows(rows, width, height, channels) {
  const stride = width * channels;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const row = y * (stride + 1) + 1;
    const filter = rows[row - 1];
    if (filter > 4) throw new Error(`Invalid PNG row filter ${filter}`);
    const previous = row - stride - 1;
    for (let x = 0; filter !== 0 && x < stride; x++) {
      const left = x >= channels ? rows[row + x - channels] : 0;
      const above = y > 0 ? rows[previous + x] : 0;
      const upperLeft = y > 0 && x >= channels ? rows[previous + x - channels] : 0;
      switch (filter) {
        case 1: rows[row + x] += left; break;
        case 2: rows[row + x] += above; break;
        case 3: rows[row + x] += (left + above) >>> 1; break;
        case 4: rows[row + x] += paeth(left, above, upperLeft); break;
      }
    }
    const dest = y * width * 4;
    if (channels === 4) {
      data.set(rows.subarray(row, row + stride), dest);
    } else {
      for (let x = 0; x < width; x++) {
        const source = row + x * 3;
        const target = dest + x * 4;
        data[target] = rows[source];
        data[target + 1] = rows[source + 1];
        data[target + 2] = rows[source + 2];
        data[target + 3] = 255;
      }
    }
  }
  return { width, height, data };
}

export function decodePNG(input) {
  if (!(input instanceof Uint8Array)) throw new TypeError('Expected PNG bytes');
  if (input.byteLength > MAX_PNG_BYTES) throw new RangeError('PNG exceeds the size limit');
  const bytes = Buffer.from(input.buffer, input.byteOffset, input.byteLength);
  if (!bytes.subarray(0, 8).equals(SIGNATURE)) throw new Error('Invalid PNG signature');
  let width, height, channels;
  let palette = false;
  let ended = false;
  let dataStart = 0;
  let dataEnd = 0;
  let dataLength = 0;
  for (let offset = 8; offset < bytes.length;) {
    if (bytes.length - offset < 12) throw new Error('Truncated PNG chunk');
    const length = bytes.readUInt32BE(offset);
    const end = offset + length + 12;
    if (end > bytes.length) throw new Error('Truncated PNG chunk');
    const type = bytes.toString('latin1', offset + 4, offset + 8);
    if (offset === 8 && type !== 'IHDR') throw new Error('PNG must start with IHDR');
    if (!/^[A-Za-z]{2}[A-Z][A-Za-z]$/.test(type)) throw new Error('Invalid PNG chunk type');
    if (crc32(bytes.subarray(offset + 4, end - 4)) !== bytes.readUInt32BE(end - 4)) {
      throw new Error(`Invalid PNG CRC for ${type}`);
    }
    switch (type) {
      case 'IHDR': {
        if (offset !== 8 || length !== 13) throw new Error('Invalid PNG IHDR');
        const header = offset + 8;
        width = bytes.readUInt32BE(header);
        height = bytes.readUInt32BE(header + 4);
        checkDimensions(width, height);
        const depth = bytes[header + 8];
        const color = bytes[header + 9];
        const encoding = bytes.subarray(header + 10, header + 13);
        if (depth !== 8 || (color !== 2 && color !== 6) || encoding.some(value => value !== 0)) {
          throw new Error('Expected non-interlaced 8-bit RGB or RGBA PNG');
        }
        channels = color === 2 ? 3 : 4;
        break;
      }
      case 'PLTE':
        if (palette || dataEnd || length < 3 || length > 768 || length % 3 !== 0) {
          throw new Error('Invalid PNG PLTE');
        }
        palette = true;
        break;
      case 'IDAT':
        if (dataEnd && dataEnd !== offset) throw new Error('PNG IDAT chunks must be consecutive');
        if (!dataStart) dataStart = offset;
        dataEnd = end;
        dataLength += length;
        break;
      case 'IEND':
        if (length !== 0 || end !== bytes.length) throw new Error('Invalid PNG IEND');
        ended = true;
        break;
      case 'tRNS':
        throw new Error('PNG transparency requires RGBA');
      default:
        if (type[0] === type[0].toUpperCase()) throw new Error(`Unsupported PNG chunk ${type}`);
    }
    offset = end;
  }
  if (!dataLength || !ended) throw new Error('PNG is missing IDAT data or IEND');
  let compressed = bytes.subarray(dataStart + 8, dataEnd - 4);
  if (compressed.length !== dataLength) {
    compressed = Buffer.allocUnsafe(dataLength);
    for (let offset = dataStart, target = 0; offset < dataEnd;) {
      const length = bytes.readUInt32BE(offset);
      bytes.copy(compressed, target, offset + 8, offset + 8 + length);
      offset += length + 12;
      target += length;
    }
  }
  const expectedLength = (width * channels + 1) * height;
  let inflated;
  try {
    inflated = inflateSync(compressed, { maxOutputLength: expectedLength, info: true });
  } catch (error) {
    throw new Error('Invalid PNG zlib data or decompressed size', { cause: error });
  }
  if (inflated.buffer.length !== expectedLength || inflated.engine.bytesWritten !== dataLength) {
    throw new Error('PNG zlib data does not match the declared image size');
  }
  return unpackRows(inflated.buffer, width, height, channels);
}

function numberOption(name, value, max) {
  if (!Number.isFinite(value) || value < 0 || value > max) {
    throw new RangeError(`${name} must be a finite number from 0 to ${max}`);
  }
}

function maskEvents(masks, width, height) {
  if (!Array.isArray(masks)) throw new TypeError('masks must be an array of rectangles');
  const events = new Map();
  function add(y, left, right, delta) {
    if (!events.has(y)) events.set(y, []);
    events.get(y).push([left, right, delta]);
  }
  for (const mask of masks) {
    if (!Array.isArray(mask) || mask.length !== 4) {
      throw new TypeError('Each mask must have four integer coordinates [x, y, width, height]');
    }
    const [x, y, w, h] = mask;
    if (![x, y, w, h].every(Number.isInteger) || x < 0 || y < 0 || w < 1 || h < 1 ||
        x + w > width || y + h > height) {
      throw new RangeError('Mask rectangles must have positive area and fit inside the image');
    }
    add(y, x, x + w, 1);
    add(y + h, x, x + w, -1);
  }
  return events;
}

function luminance(r, g, b, alpha) {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) * (alpha / 255);
}

export function compareFrames(base, candidate, options = {}) {
  checkFrame(base);
  checkFrame(candidate);
  const { width, height } = base;
  if (width !== candidate.width || height !== candidate.height) {
    throw new RangeError(`Image dimensions differ (${width}x${height} and ${candidate.width}x${candidate.height})`);
  }
  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('Comparison options must be an object');
  }
  const {
    threshold = 12, maxChanged = 0.01, maxMAE = 3, minStdDev = 0, minChanged = 0, masks = [],
  } = options;
  numberOption('threshold', threshold, 255);
  numberOption('maxChanged', maxChanged, 1);
  numberOption('maxMAE', maxMAE, 255);
  numberOption('minStdDev', minStdDev, 255);
  numberOption('minChanged', minChanged, 1);
  if (minChanged > maxChanged) throw new RangeError('minChanged cannot exceed maxChanged');
  const events = maskEvents(masks, width, height);
  const columns = new Int32Array(width + 1);
  const pixels = new Uint8Array(width * height * 4);
  const a = base.data;
  const b = candidate.data;
  let samples = 0;
  let changedPixels = 0;
  let totalError = 0;
  let baseMean = 0;
  let candidateMean = 0;
  let baseVariation = 0;
  let candidateVariation = 0;
  for (let y = 0, i = 0; y < height; y++) {
    for (const [left, right, delta] of events.get(y) ?? []) {
      columns[left] += delta;
      columns[right] -= delta;
    }
    let covered = 0;
    for (let x = 0; x < width; x++, i += 4) {
      covered += columns[x];
      const candidateLight = luminance(b[i], b[i + 1], b[i + 2], b[i + 3]);
      const dark = Math.round(candidateLight * (covered ? 0.12 : 0.35));
      pixels[i] = pixels[i + 1] = pixels[i + 2] = dark;
      pixels[i + 3] = 255;
      if (covered) continue;

      samples++;
      const baseLight = luminance(a[i], a[i + 1], a[i + 2], a[i + 3]);
      const baseDelta = baseLight - baseMean;
      const candidateDelta = candidateLight - candidateMean;
      baseMean += baseDelta / samples;
      candidateMean += candidateDelta / samples;
      baseVariation += baseDelta * (baseLight - baseMean);
      candidateVariation += candidateDelta * (candidateLight - candidateMean);

      const red = Math.abs(a[i] - b[i]);
      const green = Math.abs(a[i + 1] - b[i + 1]);
      const blue = Math.abs(a[i + 2] - b[i + 2]);
      const alpha = Math.abs(a[i + 3] - b[i + 3]);
      totalError += red + green + blue + alpha;
      const delta = Math.max(red, green, blue, alpha);
      if (delta > threshold) {
        changedPixels++;
        pixels[i] = 255;
        pixels[i + 1] = 32 + Math.floor(delta * 223 / 255);
        pixels[i + 2] = 16;
      }
    }
  }
  if (!samples) throw new RangeError('Comparison has no unmasked pixels');
  const changedRatio = changedPixels / samples;
  const mae = totalError / (samples * 4);
  const baseStdDev = Math.sqrt(baseVariation / samples);
  const candidateStdDev = Math.sqrt(candidateVariation / samples);
  const problems = [];
  if (changedRatio > maxChanged) problems.push(`Changed pixel ratio ${changedRatio} exceeds ${maxChanged}`);
  if (changedRatio < minChanged) problems.push(`Changed pixel ratio ${changedRatio} is below ${minChanged}`);
  if (mae > maxMAE) problems.push(`Mean absolute error ${mae} exceeds ${maxMAE}`);
  if (candidateStdDev < minStdDev) problems.push(`Candidate luminance deviation ${candidateStdDev} is below ${minStdDev}`);
  if (baseStdDev > 0 && candidateStdDev === 0) problems.push('Candidate is blank and the baseline has visible variation');
  return {
    ok: problems.length === 0,
    problems,
    stats: { changedRatio, mae, changedPixels, samples, baseStdDev, candidateStdDev, maskedPixels: width * height - samples },
    diff: { width, height, data: pixels },
  };
}

export function browserCompareSource() {
  const helpers = [checkDimensions, checkFrame, numberOption, maskEvents, luminance];
  return `(() => {
    const MAX_SIDE = ${MAX_SIDE};
    ${helpers.map(helper => helper.toString()).join('\n')}
    return ${compareFrames.toString()};
  })()`;
}
