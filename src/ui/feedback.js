import { clearElement, createElement } from './dom.js';

export function createFeedbackController(container) {
  let currentMessage = null;

  function render() {
    clearElement(container);

    if (!currentMessage) {
      return;
    }

    const role = currentMessage.type === 'error' ? 'alert' : 'status';
    const banner = createElement(
      'div',
      {
        className: `feedback-banner ${currentMessage.type}`,
        attrs: {
          role,
          tabindex: '-1',
          'aria-live': currentMessage.type === 'error' ? 'assertive' : 'polite',
        },
      },
      createElement('span', { text: currentMessage.text }),
      createElement('button', {
        className: 'feedback-close',
        text: '×',
        attrs: { type: 'button', 'aria-label': 'Fechar aviso' },
        on: {
          click: () => {
            clear();
          },
        },
      }),
    );

    container.appendChild(banner);
    if (currentMessage.type === 'error' && typeof banner.focus === 'function') {
      banner.focus();
    }
  }

  function show(type, text) {
    currentMessage = { type, text };
    render();
  }

  function clear() {
    currentMessage = null;
    render();
  }

  return {
    showSuccess: (text) => show('success', text),
    showError: (text) => show('error', text),
    showWarning: (text) => show('warning', text),
    clear,
  };
}
