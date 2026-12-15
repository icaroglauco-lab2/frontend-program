import { deepStrictEqual } from 'node:assert/strict';
import { stateIterator } from '../src/state.ts';

const initial = Object.freeze({ expanded: false });
const state = stateIterator<Readonly<{ expanded: boolean }>>(initial);
const first = state.next().value;
const open = state.next(current => ({ ...current, expanded: true })).value;
const closed = state.next(current => ({ ...current, expanded: false })).value;

deepStrictEqual([first, open, closed], [
  { expanded: false }, { expanded: true }, { expanded: false },
]);
deepStrictEqual(initial, { expanded: false });
console.table({ initial: first, open, closed });
