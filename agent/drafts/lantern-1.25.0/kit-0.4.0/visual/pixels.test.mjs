import assert from 'node:assert/strict';
import test from 'node:test';
import { deflateSync } from 'node:zlib';
import { compareFrames, decodePNG, encodePNG } from './pixels.mjs';

const signature = Buffer.from('89504e470d0a1a0a', 'hex');

function chunk(type, payload = Buffer.alloc(0)) {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), payload]);
  let crc = -1;
  for (const byte of body) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  const size = Buffer.alloc(4);
  size.writeUInt32BE(payload.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(~crc >>> 0);
  return Buffer.concat([size, body, checksum]);
}

function png({ width = 1, height = 1, color = 2, interlace = 0, rows = [0, 5, 12, 1], imageData }) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = color;
  header[12] = interlace;
  const compressed = deflateSync(Buffer.from(rows));
  const idat = imageData ? imageData(compressed) : [chunk('IDAT', compressed)];
  return Buffer.concat([signature, chunk('IHDR', header), ...idat, chunk('IEND')]);
}

function frame(width, height, color) {
  const data = new Uint8Array(width * height * 4);
  for (let pixel = 0; pixel < width * height; pixel++) data.set(color, pixel * 4);
  return { width, height, data };
}

test('round-trips RGBA including partial alpha and sliced byte views', () => {
  const image = { width: 2, height: 2, data: Uint8Array.of(
    0, 1, 255, 127, 4, 250, 9, 255,
    255, 255, 244, 0, 44, 101, 7, 254,
  ) };
  const encoded = encodePNG(image);
  assert.ok(Buffer.isBuffer(encoded));
  assert.deepEqual(encoded.subarray(0, 8), signature);
  const padded = Buffer.concat([Buffer.from([0]), encoded, Buffer.from([0])]);
  assert.deepEqual(decodePNG(padded.subarray(1, -1)), image);
});

test('decodes all five RGB filters and split IDAT bytes with opaque alpha', () => {
  const image = png({
    width: 2, height: 5,
    rows: [
      0, 250, 10, 40, 20, 238, 90,
      1, 3, 200, 100, 1, 18, 206,
      2, 255, 10, 250, 12, 50, 222,
      3, 10, 30, 50, 20, 40, 60,
      4, 200, 246, 239, 203, 204, 205,
    ],
    imageData: data => [chunk('IDAT', data.subarray(0, 3)), chunk('IDAT', data.subarray(3))],
  });
  assert.deepEqual(decodePNG(image), { width: 2, height: 5, data: Uint8Array.of(
    250, 10, 40, 255, 20, 238, 90, 255,
    3, 200, 100, 255, 4, 218, 50, 255,
    2, 210, 94, 255, 16, 12, 16, 255,
    11, 135, 97, 255, 33, 113, 116, 255,
    211, 125, 80, 255, 158, 61, 46, 255,
  ) });
});

test('validates malformed PNGs, unsupported formats, and compressed data bounds', () => {
  const valid = png({});
  const corrupted = Buffer.from(valid);
  corrupted[45] ^= 1;
  assert.throws(() => decodePNG(valid.subarray(0, 2)), /signature/);
  assert.throws(() => decodePNG(valid.subarray(0, -1)), /Truncated/);
  assert.throws(() => decodePNG(corrupted), /CRC/);
  assert.throws(() => decodePNG(Buffer.concat([valid, Buffer.from([0])])), /IEND/);
  assert.throws(() => decodePNG(valid.subarray(0, -12)), /missing.*IEND/);
  assert.throws(() => decodePNG(png({ width: 4097 })), /dimensions/);
  assert.throws(() => decodePNG(png({ width: 0 })), /dimensions/);
  assert.throws(() => decodePNG(png({ interlace: 1 })), /non-interlaced/);
  assert.throws(() => decodePNG(png({ color: 3 })), /RGB/);
  assert.throws(() => decodePNG(png({ rows: [5, 1, 1, 1] })), /row filter/);
  assert.throws(() => decodePNG(png({ rows: [0, 0] })), /image size/);
  assert.throws(() => decodePNG(png({ rows: new Uint8Array(1024) })), /decompressed size/);
  assert.throws(() => decodePNG(png({
    imageData: data => [chunk('IDAT', Buffer.concat([data, Buffer.from([0])]))],
  })), /zlib data/);
  assert.throws(() => decodePNG(png({
    imageData: data => [chunk('IDAT', data.subarray(0, 3)), chunk('tEXt'), chunk('IDAT', data.subarray(3))],
  })), /consecutive/);
  assert.throws(() => encodePNG({ width: 1, height: 1, data: Uint8Array.of(255) }), /RGBA bytes/);
});

test('detects broad color drift below the per-pixel threshold', () => {
  const baseline = frame(2, 2, [20, 40, 70, 255]);
  const candidate = frame(2, 2, [25, 45, 75, 255]);
  const result = compareFrames(baseline, candidate);
  assert.equal(result.stats.changedPixels, 0);
  assert.equal(result.stats.changedRatio, 0);
  assert.equal(result.stats.mae, 3.75);
  assert.equal(result.ok, false);
  assert.match(result.problems[0], /Mean absolute error/);
  assert.equal(compareFrames(baseline, candidate, { maxMAE: 3.75 }).ok, true);
  assert.equal(compareFrames(baseline, candidate, { threshold: 5, maxMAE: 4 }).ok, true);
  assert.equal(compareFrames(baseline, candidate, { threshold: 4, maxMAE: 4 }).ok, false);
});

test('counts alpha differences and emits a screenshot-sized opaque heat map', () => {
  const baseline = frame(2, 2, [20, 40, 70, 255]);
  const candidate = { ...baseline, data: baseline.data.slice() };
  candidate.data[3] = 210;
  const result = compareFrames(baseline, candidate, { maxChanged: 0.25, minChanged: 0.25 });
  assert.equal(result.ok, true);
  assert.equal(result.stats.changedPixels, 1);
  assert.equal(result.stats.changedRatio, 0.25);
  assert.equal(result.stats.mae, 45 / 16);
  assert.equal(result.stats.samples, 4);
  assert.equal(result.diff.data[0], 255);
  assert.equal(result.diff.data[4], result.diff.data[5]);
  assert.equal(result.diff.data[7], 255);
  assert.deepEqual(decodePNG(encodePNG(result.diff)), result.diff);
  assert.match(compareFrames(baseline, baseline, { minChanged: 0.01 }).problems[0], /below/);
});

test('detects a wiped candidate even when drift allowances are wide', () => {
  const baseline = frame(2, 2, [0, 0, 0, 255]);
  baseline.data.set([255, 255, 255, 255]);
  const blank = frame(2, 2, [0, 0, 0, 255]);
  const result = compareFrames(baseline, blank, { maxChanged: 1, maxMAE: 255 });
  assert.equal(result.stats.candidateStdDev, 0);
  assert.ok(result.stats.baseStdDev > 0);
  assert.equal(result.ok, false);
  assert.match(result.problems[0], /blank/);
  assert.equal(compareFrames(blank, blank).ok, true);
  assert.match(compareFrames(blank, blank, { minStdDev: 1 }).problems[0], /deviation/);
});

test('excludes overlapping rectangular masks from all comparison metrics', () => {
  const baseline = frame(3, 2, [0, 0, 0, 255]);
  const candidate = { ...baseline, data: baseline.data.slice() };
  candidate.data[4] = 255;
  candidate.data[20] = 255;
  const masks = [[0, 0, 2, 1], [1, 0, 1, 2]];
  const result = compareFrames(baseline, candidate, { masks, maxMAE: 255 });
  assert.equal(result.stats.samples, 3);
  assert.equal(result.stats.maskedPixels, 3);
  assert.equal(result.stats.changedPixels, 1);
  assert.equal(result.stats.mae, 255 / 12);
  assert.equal(result.stats.changedRatio, 1 / 3);
  assert.equal(result.diff.data[4], result.diff.data[5]);
  assert.equal(result.diff.data[20], 255);
  assert.equal(compareFrames(baseline, candidate, { masks: [...masks, [2, 1, 1, 1]] }).ok, true);
});

test('rejects incompatible sizes, invalid options, invalid masks and all-masked frames', () => {
  const baseline = frame(2, 2, [0, 0, 0, 255]);
  assert.throws(() => compareFrames(baseline, frame(1, 4, [0, 0, 0, 255])), /dimensions differ/);
  assert.throws(() => compareFrames(baseline, baseline, null), /options/);
  for (const options of [{ threshold: -1 }, { maxChanged: NaN }, { maxMAE: Infinity },
    { minStdDev: null }, { minChanged: 0.5 }, { masks: null }, { masks: [[0, 1]] },
    { masks: [[0, 0, 0, 1]] }, { masks: [[0, 0, 1.5, 1]] }, { masks: [[1, 0, 2, 1]] }]) {
    assert.throws(() => compareFrames(baseline, baseline, options));
  }
  assert.throws(() => compareFrames(baseline, baseline, { masks: [[0, 0, 2, 2]] }), /unmasked/);
});
