export function* createTaskCollection(initial) {
  let state = initial;
  while (true) {
    const reduce = yield state;
    state = reduce(state);
  }
}
