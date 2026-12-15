import { FocusTimer, TIMER_PRESET, TIMER_RESET, TIMER_START, timerTag } from './components.js';

export function* program(mount) {
  if (!customElements.get(timerTag)) customElements.define(timerTag, FocusTimer);
  const view = document.createElement(timerTag);
  let selectedMinutes = 25;
  let remaining = selectedMinutes * 60;
  let interval = null;
  let destroyed = false;

  function present(message = '') {
    view.present({ remaining, running: interval !== null, selectedMinutes, message });
  }

  function stopTimer() {
    if (interval !== null) clearInterval(interval);
    interval = null;
  }

  function tick() {
    remaining = Math.max(0, remaining - 1);
    if (remaining === 0) {
      stopTimer();
      present('Sessão concluída. Faça uma pausa antes da próxima.');
      return;
    }
    present();
  }

  function start() {
    if (destroyed || interval !== null || remaining === 0) return;
    interval = setInterval(tick, 1000);
    present();
  }

  function pause() {
    stopTimer();
    present('Sessão pausada. Retome quando estiver pronto.');
  }

  function reset() {
    stopTimer();
    remaining = selectedMinutes * 60;
    present('Relógio reiniciado.');
  }

  function onStart(event) {
    if (!(event instanceof CustomEvent) || event.target !== view) return;
    if (interval === null) start();
    else pause();
  }

  function onReset(event) {
    if (event instanceof CustomEvent && event.target === view) reset();
  }

  function onPreset(event) {
    if (!(event instanceof CustomEvent) || event.target !== view) return;
    const minutes = event.detail?.minutes;
    if (![15, 25, 45].includes(minutes) || interval !== null) return;
    selectedMinutes = minutes;
    remaining = selectedMinutes * 60;
    present(`Duração definida para ${minutes} minutos.`);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stopTimer();
    view.removeEventListener(TIMER_START, onStart);
    view.removeEventListener(TIMER_RESET, onReset);
    view.removeEventListener(TIMER_PRESET, onPreset);
    view.remove();
  }

  view.addEventListener(TIMER_START, onStart);
  view.addEventListener(TIMER_RESET, onReset);
  view.addEventListener(TIMER_PRESET, onPreset);
  mount.append(view);
  present();
  yield Object.freeze({ start, pause, reset, destroy });
}
