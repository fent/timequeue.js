import type { Store, StoreOptions } from './store';

export default class MemoryStore implements Store {
  public maxQueued: number;
  private _queue: unknown[][];
  private _head = 0;
  constructor(options: StoreOptions) {
    this.maxQueued = options.maxQueued;
    this._queue = [];
  }

  async getQueueLen() {
    return this._queue.length - this._head;
  }
  async getNextTask() {
    if (this._head >= this._queue.length) {
      return undefined;
    }
    const task = this._queue[this._head];
    this._queue[this._head++] = undefined as unknown as unknown[];
    if (this._head * 2 >= this._queue.length) {
      this._queue = this._queue.slice(this._head);
      this._head = 0;
    }
    return task;
  }
  async pushTask(args: unknown[]) {
    if (this._queue.length - this._head < this.maxQueued) {
      this._queue.push(args);
    }
  }
  async clear() {
    this._queue = [];
    this._head = 0;
  }
}
