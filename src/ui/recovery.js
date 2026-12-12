import {
  STORAGE_INSPECTION_STATUS,
  exportRawStoredData,
  resetStoredData,
} from '../storage/index.js';
import { clearElement, createElement } from './dom.js';

const INSPECTION_DESCRIPTIONS = Object.freeze({
  [STORAGE_INSPECTION_STATUS.INVALID_JSON]:
    'O conteúdo salvo no LocalStorage não é um JSON válido.',
  [STORAGE_INSPECTION_STATUS.SCHEMA_MISMATCH]:
    'Os dados armazenados pertencem a uma versão de esquema incompatível.',
  [STORAGE_INSPECTION_STATUS.CORRUPTED_DATA]:
    'Os dados armazenados violam regras de integridade acadêmica (ex.: referências órfãs ou valores inválidos).',
  [STORAGE_INSPECTION_STATUS.READ_ERROR]:
    'Não foi possível ler os dados do armazenamento local neste navegador.',
});

export function renderRecoveryView(container, { adapter, storageKey, inspection, onRecovered, feedback }) {
  clearElement(container);

  let confirmChecked = false;
  let exportedRawText = inspection.rawContent ?? null;

  const card = createElement('section', { className: 'card' });
  const title = createElement('h2', {
    className: 'card-title',
    text: 'Recuperação Controlada do Armazenamento',
  });
  const description = createElement('p', {
    className: 'card-subtitle',
    text:
      INSPECTION_DESCRIPTIONS[inspection.status] ??
      'Foram detectados dados inválidos no armazenamento local.',
  });

  const warningBox = createElement(
    'div',
    { className: 'notice-box danger', attrs: { role: 'alert' } },
    createElement('strong', { text: 'Seus dados originais foram preservados. ' }),
    'O Nexo Academic nunca apaga ou sobrescreve dados corrompidos automaticamente. Exporte o conteúdo bruto abaixo antes de autorizar o reset.',
  );

  const errorDetail = createElement('p', {
    className: 'form-help',
    text: `Diagnóstico (${inspection.status}): ${inspection.error?.message ?? 'Erro de integridade.'}`,
  });

  const exportContainer = createElement('div', { className: 'form-field' });
  const exportLabel = createElement('label', {
    text: 'Conteúdo bruto armazenado (somente leitura)',
    attrs: { for: 'raw-storage-export' },
  });
  const exportTextarea = createElement('textarea', {
    className: 'raw-export-area',
    attrs: {
      id: 'raw-storage-export',
      readonly: true,
      'aria-label': 'Conteúdo bruto armazenado',
    },
  });
  exportTextarea.value = exportedRawText ?? '(Conteúdo indisponível para leitura)';
  exportContainer.append(exportLabel, exportTextarea);

  const actionsRow = createElement('div', { className: 'form-actions' });

  const exportBtn = createElement('button', {
    className: 'btn btn-secondary',
    text: 'Exportar conteúdo bruto (.json)',
    attrs: { type: 'button' },
    on: {
      click: () => {
        try {
          const exported = exportRawStoredData(adapter, storageKey);
          exportedRawText = exported.rawContent ?? '';
          exportTextarea.value = exportedRawText || '(Armazenamento vazio)';
          const blob = new Blob([exportedRawText], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const link = createElement('a', {
            attrs: { href: url, download: 'nexo-academic-backup-bruto.json' },
          });
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          feedback.showSuccess('Conteúdo bruto exportado para inspeção.');
        } catch (error) {
          feedback.showError(error.message);
        }
      },
    },
  });

  const confirmBox = createElement('div', { className: 'confirm-box' });
  const checkboxId = 'confirm-storage-reset';
  const checkbox = createElement('input', {
    attrs: { type: 'checkbox', id: checkboxId },
    on: {
      change: (event) => {
        confirmChecked = event.target.checked;
        resetBtn.disabled = !confirmChecked;
      },
    },
  });
  const checkboxLabel = createElement(
    'label',
    { attrs: { for: checkboxId } },
    checkbox,
    ' Confirmo que desejo redefinir o armazenamento local para um estado vazio.',
  );

  const resetBtn = createElement('button', {
    className: 'btn btn-danger',
    text: 'Confirmar reset controlado',
    attrs: { type: 'button', disabled: true },
    on: {
      click: () => {
        try {
          resetStoredData(adapter, { confirm: confirmChecked, storageKey });
          feedback.showSuccess('Armazenamento redefinido com segurança.');
          onRecovered();
        } catch (error) {
          feedback.showError(error.message);
        }
      },
    },
  });

  actionsRow.append(exportBtn);
  confirmBox.append(checkboxLabel, resetBtn);
  card.append(title, description, warningBox, errorDetail, exportContainer, actionsRow, confirmBox);
  container.appendChild(card);
}
