import { stateIterator } from './state.ts';

export const COUNTER_ADJUST = 'counter:adjust';
export type AdjustIntent = Readonly<{ delta: 1 | -1 }>;
let nextRuleId = 0;

declare global {
  interface HTMLElementEventMap {
    'counter:adjust': CustomEvent<AdjustIntent>;
  }
}

export class CounterElement extends HTMLElement {
  readonly #state = stateIterator<Readonly<{ expanded: boolean }>>({ expanded: false });
  readonly #panel = document.createElement('section');
  readonly #total = document.createElement('output');
  readonly #feedback = document.createElement('p');
  readonly #rule = document.createElement('p');
  readonly #toggle = document.createElement('button');

  constructor() {
    super();
    const initial = this.#state.next().value;

    const controls = document.createElement('div');
    controls.className = 'counter-controls';
    controls.append(
      this.#adjustButton('Remover unidade', -1),
      this.#adjustButton('Adicionar unidade', 1),
    );
    this.#panel.className = 'counter';
    this.#panel.setAttribute('aria-label', 'Contador');
    this.#total.setAttribute('aria-label', 'Total de unidades');
    this.#feedback.setAttribute('role', 'status');
    this.#feedback.className = 'feedback';
    this.#toggle.type = 'button';
    this.#toggle.className = 'rule-toggle';
    this.#rule.id = `counter-rule-${++nextRuleId}`;
    this.#rule.className = 'counter-rule';
    this.#toggle.setAttribute('aria-controls', this.#rule.id);
    this.#toggle.addEventListener('click', () => {
      const next = this.#state.next(current => ({ ...current, expanded: !current.expanded })).value;
      this.#renderRule(next.expanded);
    });
    this.#renderRule(initial.expanded);
    this.#panel.append(this.#total, controls, this.#feedback, this.#toggle, this.#rule);
  }

  connectedCallback(): void {
    this.append(this.#panel);
  }

  present(count: number, message: string, rule: string): void {
    this.#total.value = String(count);
    this.#feedback.textContent = message;
    this.#rule.textContent = rule;
  }

  #renderRule(expanded: boolean): void {
    this.#toggle.textContent = expanded ? 'Ocultar regra' : 'Mostrar regra';
    this.#toggle.setAttribute('aria-expanded', String(expanded));
    this.#rule.hidden = !expanded;
  }

  #adjustButton(label: string, delta: AdjustIntent['delta']): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent<AdjustIntent>(COUNTER_ADJUST, {
        detail: { delta },
        bubbles: true,
      }));
    });
    return button;
  }
}
