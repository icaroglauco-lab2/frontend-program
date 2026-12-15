export const TIMER_START = 'timer:start';
export const TIMER_RESET = 'timer:reset';
export const TIMER_PRESET = 'timer:preset';
export const timerTag = 'focus-timer';

export class FocusTimer extends HTMLElement {
  #display;
  #label;
  #status;
  #initialized = false;

  constructor() {
    super();
  }

  connectedCallback() {
    if (this.#initialized) return;
    this.#initialized = true;
    this.classList.add('focus-timer');
    this.append(document.querySelector('#focus-timer-template').content.cloneNode(true));
    this.#display = this.querySelector('.time-display');
    this.#label = this.querySelector('.timer-label');
    this.#status = this.querySelector('.timer-status');
    this.querySelector('.start-button').addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent(TIMER_START, { bubbles: true }));
    });
    this.querySelector('.reset-button').addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent(TIMER_RESET, { bubbles: true }));
    });
    this.querySelectorAll('[data-minutes]').forEach(button => button.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent(TIMER_PRESET, {
        bubbles: true,
        detail: { minutes: Number(button.dataset.minutes) },
      }));
    }));
  }

  present({ remaining, running, selectedMinutes, message }) {
    const minutes = Math.floor(remaining / 60).toString().padStart(2, '0');
    const seconds = (remaining % 60).toString().padStart(2, '0');
    this.#display.value = `${minutes}:${seconds}`;
    this.#label.textContent = running ? 'EM ANDAMENTO' : 'PRONTO PARA COMEÇAR';
    this.#status.textContent = message;
    const start = this.querySelector('.start-button');
    start.textContent = running ? 'Pausar sessão' : 'Começar sessão';
    start.setAttribute('aria-label', running ? 'Pausar sessão de foco' : 'Começar sessão de foco');
    start.dataset.action = running ? 'pause' : 'start';
    this.querySelectorAll('[data-minutes]').forEach(button => {
      const selected = Number(button.dataset.minutes) === selectedMinutes;
      button.setAttribute('aria-pressed', String(selected));
      button.disabled = running;
    });
    this.#label.dataset.running = String(running);
  }
}
