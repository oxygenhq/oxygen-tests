// test-language.js
// Tests JavaScript language features together with Oxygen commands. No browser is needed.

const { later, answer, Counter } = require('./support/language-reexports');

function same(actual, expected, name) {
    assert.equal(JSON.stringify(actual), JSON.stringify(expected), name);
}

utils.transaction('statements and expressions');
let sum = 0;
for (let i = later(0); i < later(3); i++) {
    sum += later(i);
}
while (later(sum) < 5) sum++;
do { sum += later(1); } while (later(sum) < 7);
for (const key in later({ a: 1 })) sum += later(1);
for (const x of later([1, 2])) sum += later(x);
same(sum, 11, 'loops');
let found;
switch (later('b')) {
    case later('a'): found = 1; break;
    case later('b'): found = 2; break;
    default: found = 3;
}
same(found, 2, 'switch');
same([later(0) || later(2), later(null) ?? 3, later(true) && later(4), later(false) ? 1 : 5], [2, 3, 4, 5], 'operators');
same(`${later('a')}-${later('b')}`, 'a-b', 'template literal');
function tag(strings, value) {
    return strings[0] + later(value);
}
same(tag`n=${5}`, 'n=5', 'tagged template');
const { a, b: [c], ...rest } = later({ a: 1, b: [2], d: 3 });
same([a, c, rest], [1, 2, { d: 3 }], 'destructuring');
same([...later([1, 2]), ...[later(3)]], [1, 2, 3], 'spread');
log.info('statements and expressions: PASS');

utils.transaction('errors');
const order = [];
function withFinally() {
    try {
        return later('try');
    }
    finally {
        order.push(later('finally'));
    }
}
order.push(withFinally());
try {
    throw later(new Error('thrown'));
}
catch ({ message }) {
    order.push(message);
}
function fails() {
    later(1);
    throw new Error('in function');
}
try {
    fails();
}
catch (e) {
    order.push(e.message);
}
same(order, ['finally', 'try', 'thrown', 'in function'], 'try/catch/finally');
log.info('errors: PASS');

utils.transaction('functions');
const square = x => later(x) * x;
same(square(3), 9, 'arrow');
same((function () { return later(1); })() + (() => later(2))(), 3, 'immediately invoked');
const makeAdder = n => x => later(n + x);
same(makeAdder(1)(2), 3, 'closure');
function addK(x) {
    return later(this.k + x);
}
same([addK.call({ k: 1 }, 1), addK.apply({ k: 1 }, [2]), addK.bind({ k: 1 })(3)], [2, 3, 4], 'call, apply, bind');
function factorial(n) {
    return n <= 1 ? 1 : n * factorial(later(n - 1));
}
same(factorial(4), 24, 'recursion');
function withDefaults(x = later(1), y = x + 1, ...others) {
    return [x, y, others.length, arguments.length];
}
same(withDefaults(), [1, 2, 0, 0], 'default parameters');
same(withDefaults(5, 6, 7, 8), [5, 6, 2, 4], 'rest parameters');
same(new Error(later('boom')).message, 'boom', 'command as constructor argument');
log.info('functions: PASS');

utils.transaction('classes');
class Base {
    #secret = 1;
    arrow = () => later(2);
    static create() {
        return new this();
    }
    #hidden() {
        return later(this.#secret);
    }
    value() {
        return this.#hidden();
    }
}
class Child extends Base {
    value() {
        return super.value() + 1;
    }
}
const child = Child.create();
same([child.value(), child.arrow()], [2, 2], 'private members, inheritance, static method');
log.info('classes: PASS');

utils.transaction('optional chaining');
const obj = { run() { return later([1, 2]); } };
const nothing = null;
same([obj?.run().length, obj.run?.()[0], obj.walk?.() === undefined, nothing?.run().length === undefined],
    [2, 1, true, true], 'optional calls');
same(later?.(1) + 1, 2, 'optional function call');
same(nothing?.list.find(x => later(x)) === undefined, true, 'optional find');
log.info('optional chaining: PASS');

utils.transaction('array methods with commands');
const list = [1, 2, 3];
const seen = [];
list.forEach(x => seen.push(later(x)));
same(seen, list, 'forEach');
same(list.map(x => later(x * 10)), [10, 20, 30], 'map');
same(list.filter(x => later(x) > 1), [2, 3], 'filter');
same([list.find(x => later(x) > 1), list.findIndex(x => later(x) > 1)], [2, 1], 'find, findIndex');
same([list.findLast(x => later(x) < 3), list.findLastIndex(x => later(x) < 3)], [2, 1], 'findLast, findLastIndex');
same([list.some(x => later(x) === 2), list.every(x => later(x) === 2)], [true, false], 'some, every');
same(list.reduce((total, x) => total + later(x), 0), 6, 'reduce');
same(list.reduce((total, x) => total + later(x)), 6, 'reduce without initial value');
same(['a', 'b'].reduceRight((text, x) => text + later(x), ''), 'ba', 'reduceRight');
same([1, 2].flatMap(x => [later(x), x]), [1, 1, 2, 2], 'flatMap');
same(Array.from(list, x => later(x)), list, 'Array.from');
same(list.map(later), list, 'function passed by name');
same([[1], [2]].map(inner => inner.map(x => later(x))), [[1], [2]], 'nested');
Object.entries({ k: 1 }).forEach(([key, value]) => same([key, later(value)], ['k', 1], 'entries'));
log.info('array methods with commands: PASS');

utils.transaction('promises');
same(later(1).then(x => x + 1), 2, 'then');
same(later(3).catch(() => 0), 3, 'catch');
same(Promise.all([later(1), later(2)]), [1, 2], 'Promise.all');
same(Promise.all(list.map(async x => later(x))), list, 'async map');
same(await new Promise(resolve => setTimeout(() => resolve(7), 1)), 7, 'await new Promise');
log.info('promises: PASS');

utils.transaction('functions called by JavaScript itself');
class Named {
    constructor() {
        this.name = ' page ';
    }
    toString() {
        return this.name.trim();
    }
    toJSON() {
        return { name: this.name.trim() };
    }
}
class Amount {
    valueOf() {
        return 4;
    }
}
same(`${new Named()}`, 'page', 'toString');
same(JSON.parse(JSON.stringify(new Named())), { name: 'page' }, 'toJSON');
same(new Amount() * 2, 8, 'valueOf');
same([3, 1, 2].sort((x, y) => x - y), [1, 2, 3], 'inline comparator');
function byName(x, y) {
    return x.localeCompare(y);
}
same(['b', 'a'].sort(byName), ['a', 'b'], 'comparator passed by name');
same('abc'.replace(/a/, m => m.toUpperCase()), 'Abc', 'replace');
same(JSON.parse(JSON.stringify({ n: 1 }, (k, v) => typeof v === 'number' ? v + 1 : v)), { n: 2 }, 'replacer');
function* numbers() {
    yield 1;
    yield Math.max(1, 2);
}
same([...numbers()], [1, 2], 'generator');
const iterable = {
    *[Symbol.iterator]() {
        yield 1;
    }
};
same([...iterable], [1], 'iterator');
log.info('functions called by JavaScript itself: PASS');

utils.transaction('ES module re-exports');
same([answer, later(1), Counter.next(), Counter.next()], [42, 1, 1, 2], 're-exports');
log.info('ES module re-exports: PASS');
