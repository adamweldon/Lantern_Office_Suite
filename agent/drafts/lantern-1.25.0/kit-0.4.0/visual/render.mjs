// Run one trusted project adapter per worker. No shared render state between frames.
// A Worker provides memory/time limits and lifecycle isolation, not a security sandbox.
import { parentPort, workerData } from 'node:worker_threads';
import { pathToFileURL } from 'node:url';
import { encodePNG } from './pixels.mjs';
const { adapter, file, scene } = workerData;
const mod = await import(pathToFileURL(adapter).href);
if (typeof mod.render !== 'function') throw Error('Adapter must export render({file, scene})');
const frame = await mod.render({file, scene});
if (frame.width !== scene.width || frame.height !== scene.height) throw Error('Adapter dimensions differ from scene');
const png = encodePNG(frame);
parentPort.postMessage({png, facts: JSON.parse(JSON.stringify(frame.facts ?? null)), errors: []});
