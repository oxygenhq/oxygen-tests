// ES module exports, re-exported by language-reexports.js
export function later(value) {
    utils.pause(1);
    return value;
}

export const answer = 42;

export default class Counter {
    static #count = 0;

    static next() {
        return later(++Counter.#count);
    }
}
