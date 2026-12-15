import { stateIterator } from './state.ts';

export const COUNTER_ADJUST = 'counter:adjust';
export type AdjustIntent = Readonly<{ delta: 1 | -1 }>;
let nextRuleId = 0;

declare global {
  interface HTMLElementEventMap {
    'counter:adjust': CustomEvent<AdjustIntent>;
  }
}

const ruleTag = 'program-counter-rule';

class CounterRuleElement extends HTMLElement {
  readonly #state = stateIterator<Readonly<{ detailsExpanded: boolean }>>({
    detailsExpanded: false,
  });
  readonly #rule = document.createElement('p');
  readonly #details = document.createElement('p');
  readonly #toggle = document.createElement('button');

  constructor() {
    super();
    const initial = this.#state.next().value;
    this.#rule.className = 'counter-rule';
    this.#details.id = `counter-rule-details-${++nextRuleId}`;
    this.#details.className = 'counter-rule';
    this.#details.textContent = 'Ao atingir um limite, novas tentativas de ultrapassá-lo mantêm o total atual.';
    this.#toggle.type = 'button';
    this.#toggle.className = 'rule-toggle';
    this.#toggle.setAttribute('aria-controls', this.#details.id);
    this.#toggle.addEventListener('click', () => {
      const next = this.#state.next(current => ({
        ...current,
        detailsExpanded: !current.detailsExpanded,
      })).value;
      this.#renderDetails(next.detailsExpanded);
    });
    this.#renderDetails(initial.detailsExpanded);
  }

  connectedCallback(): void {
    this.append(this.#rule, this.#toggle, this.#details);
  }

  present(rule: string): void {
    this.#rule.textContent = rule;
  }

  #renderDetails(expanded: boolean): void {
    this.#toggle.textContent = expanded ? 'Ocultar detalhes do limite' : 'Ver detalhes do limite';
    this.#toggle.setAttribute('aria-expanded', String(expanded));
    this.#details.hidden = !expanded;
  }
}

export class CounterElement extends HTMLElement {
  readonly #groupState = stateIterator<Readonly<{ ruleVisible: boolean }>>({ ruleVisible: false });
  readonly #panel = document.createElement('section');
  readonly #total = document.createElement('output');
  readonly #feedback = document.createElement('p');
  readonly #rule = document.createElement(ruleTag) as CounterRuleElement;
  readonly #toggle = document.createElement('button');

  constructor() {
    super();
    const initial = this.#groupState.next().value;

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
    this.#toggle.setAttribute('aria-controls', this.#rule.id);
    this.#toggle.addEventListener('click', () => {
      const next = this.#groupState.next(current => ({
        ...current,
        ruleVisible: !current.ruleVisible,
      })).value;
      this.#renderRuleVisibility(next.ruleVisible);
    });
    this.#renderRuleVisibility(initial.ruleVisible);
    this.#panel.append(this.#total, controls, this.#feedback, this.#toggle, this.#rule);
  }

  connectedCallback(): void {
    this.append(this.#panel);
  }

  present(count: number, message: string, rule: string): void {
    this.#total.value = String(count);
    this.#feedback.textContent = message;
    this.#rule.present(rule);
  }

  #renderRuleVisibility(visible: boolean): void {
    this.#toggle.textContent = visible ? 'Ocultar regra' : 'Mostrar regra';
    this.#toggle.setAttribute('aria-expanded', String(visible));
    this.#rule.hidden = !visible;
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

export const counterTag = 'program-counter';

export function registerCounterElements(): void {
  if (!customElements.get(ruleTag)) customElements.define(ruleTag, CounterRuleElement);
  if (!customElements.get(counterTag)) customElements.define(counterTag, CounterElement);
}
