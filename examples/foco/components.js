export const TIMER_START = 'timer:start';
export const TIMER_RESET = 'timer:reset';
export const TIMER_PRESET = 'timer:preset';
export const timerTag = 'focus-timer';

export class FocusTimer extends HTMLElement {
  #display = document.createElement('output');
  #label = document.createElement('p');
  #status = document.createElement('p');
  #initialized = false;

  constructor() {
    super();
  }

  connectedCallback() {
    if (this.#initialized) return;
    this.#initialized = true;
    this.classList.add('focus-timer');
    this.innerHTML = `
      <header class="topbar"><a href="../../" class="brand">FP / EXEMPLOS</a><span>APLICAÇÃO 002</span></header>
      <section class="timer-layout" aria-labelledby="focus-title">
        <div class="timer-copy"><p class="eyebrow">UM TEMPO DE CADA VEZ</p><h1 id="focus-title">Faça espaço<br>para o foco.</h1><p>Escolha uma duração. O relógio cuida do resto enquanto você trabalha em uma coisa só.</p><a class="source-link" href="https://github.com/icaroglauco-lab2/frontend-program/tree/main/examples/foco">COMO FOI CONSTRUÍDO ↗</a></div>
        <div class="timer-console"><div class="console-top"><span class="live-dot"></span><span class="session-label">SESSÃO DE FOCO</span><span class="session-number">01</span></div><div class="clock-face"></div><div class="preset-row" aria-label="Duração da sessão"><button type="button" data-minutes="15" aria-pressed="false">15 min</button><button type="button" data-minutes="25" aria-pressed="true">25 min</button><button type="button" data-minutes="45" aria-pressed="false">45 min</button></div><div class="timer-controls"><button type="button" class="start-button">Começar sessão</button><button type="button" class="reset-button">Reiniciar</button></div><p class="timer-status" role="status" aria-live="polite"></p></div>
      </section>
      <footer class="bottomline"><span>O TEMPO É SEU.</span><span>ESTADO TEMPORÁRIO · REINICIA AO RECARREGAR</span></footer>
    `;
    this.#display.className = 'time-display';
    this.#display.setAttribute('aria-label', 'Tempo restante');
    this.#label.className = 'timer-label';
    this.#status = this.querySelector('.timer-status');
    this.querySelector('.clock-face').append(this.#display, this.#label);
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
