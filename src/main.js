import { createNexoApp } from './ui/index.js';

const rootElement = document.getElementById('app');

if (rootElement) {
  createNexoApp(rootElement);
}
