import { COUNTER_ADJUST, CounterElement, CounterRuleElement, counterTag, ruleTag } from './components.ts';
import type { AdjustIntent } from './components.ts';

export interface CounterAPI {
  adjust(delta: AdjustIntent['delta']): void;
  snapshot(): Readonly<{ count: number }>;
  destroy(): void;
}

const activeMounts = new WeakSet<HTMLElement>();
const limit = 5;

export function* program(mount: HTMLElement): Generator<CounterAPI, void, void> {
  if (activeMounts.has(mount)) throw new Error('O programa já está ativo neste elemento.');
  if (!customElements.get(ruleTag)) customElements.define(ruleTag, CounterRuleElement);
  if (!customElements.get(counterTag)) customElements.define(counterTag, CounterElement);

  const view = document.createElement(counterTag) as CounterElement;
  const rule = `O contador aceita de 0 a ${limit} unidades.`;
  let count = 0;
  let destroyed = false;

  function adjust(delta: AdjustIntent['delta']): void {
    if (destroyed || (delta !== -1 && delta !== 1)) return;
    const proposed = count + delta;
    if (proposed < 0 || proposed > limit) {
      view.present(count, proposed < 0 ? 'O mínimo é 0.' : `O máximo é ${limit}.`, rule);
      return;
    }
    count = proposed;
    view.present(count, '', rule);
  }

  function handleAdjust(event: CustomEvent<AdjustIntent>): void {
    if (!(event instanceof CustomEvent) || event.target !== view) return;
    const delta: unknown = event.detail?.delta;
    if (delta === -1 || delta === 1) adjust(delta);
  }

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;
    mount.removeEventListener(COUNTER_ADJUST, handleAdjust);
    view.remove();
    activeMounts.delete(mount);
  }

  view.present(count, '', rule);
  mount.addEventListener(COUNTER_ADJUST, handleAdjust);
  activeMounts.add(mount);

  try {
    mount.append(view);
    yield Object.freeze({ adjust, snapshot: () => Object.freeze({ count }), destroy });
  } finally {
    destroy();
  }
}
