import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withCodSpeed } from '@codspeed/tinybench-plugin';
import { Bench } from 'tinybench';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TimeQueue = require(path.resolve(__dirname, '..'));

const runCallbackQueue = (count, concurrency) =>
  new Promise((resolve) => {
    const q = new TimeQueue(
      (n, cb) => {
        queueMicrotask(() => cb(null, n * 2));
      },
      { concurrency },
    );
    q.on('drain', () => resolve(q.finished));
    for (let i = 0; i < count; i++) {
      q.push(i, () => {});
    }
  });

const runAsyncQueue = async (count, concurrency) => {
  const q = new TimeQueue(async (n) => n * 2, { concurrency });
  const promises = new Array(count);
  for (let i = 0; i < count; i++) {
    promises[i] = q.push(i);
  }
  await Promise.all(promises);
  return q.finished;
};

const useCodSpeed = process.argv.includes('--codspeed');
const bench = useCodSpeed
  ? withCodSpeed(new Bench())
  : new Bench({ time: 200 });

bench.add('callback worker: 1000 tasks (concurrency 16)', () =>
  runCallbackQueue(1000, 16),
);
bench.add('async worker: 1000 tasks (concurrency 16)', () =>
  runAsyncQueue(1000, 16),
);
bench.add('callback worker: 3000 tasks (concurrency 32)', () =>
  runCallbackQueue(3000, 32),
);

await bench.run();
console.table(bench.table());
