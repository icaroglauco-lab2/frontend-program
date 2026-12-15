import '../styles.css';
import { program } from './program.js';

const mount = document.getElementById('app');
if (!mount) throw new Error('Elemento #app ausente.');

const first = program(mount).next();
if (first.done) throw new Error('O programa não entregou a API.');

export const app = first.value;
