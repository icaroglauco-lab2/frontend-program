export function* createComponentState<State>(
  initial: State,
): Generator<State, never, (current: State) => State> {
  let state = initial;
  while (true) {
    const reduce = yield state;
    state = reduce(state);
  }
}
