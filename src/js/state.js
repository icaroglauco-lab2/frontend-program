export function* createComponentState(initial) {
  let state = initial;
  while (true) {
    // O primeiro next() entrega state. A próxima chamada retoma o yield com um reducer.
    const reduce = yield state;
    state = reduce(state);
  }
}
