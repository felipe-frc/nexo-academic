import { ACADEMIC_STATUS } from '../domain/index.js';
import { ACADEMIC_STATUS_LABELS, TIMELINE_CATEGORY } from '../analytics/index.js';

export function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

export function createElement(tag, options = {}, ...children) {
  const element = document.createElement(tag);

  if (options.className) {
    element.className = options.className;
  }

  if (options.text !== undefined && options.text !== null) {
    element.textContent = String(options.text);
  }

  if (options.attrs) {
    for (const [key, value] of Object.entries(options.attrs)) {
      if (value !== undefined && value !== null && value !== false) {
        element.setAttribute(key, value === true ? '' : String(value));
      }
    }
  }

  if (options.on) {
    for (const [eventName, handler] of Object.entries(options.on)) {
      element.addEventListener(eventName, handler);
    }
  }

  for (const child of children) {
    if (child === null || child === undefined || child === false) {
      continue;
    }

    if (typeof child === 'string' || typeof child === 'number') {
      element.appendChild(document.createTextNode(String(child)));
    } else {
      element.appendChild(child);
    }
  }

  return element;
}

export function formatNumberPtBr(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return '—';
  }

  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatPoints(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'Indisponível';
  }

  return `${formatNumberPtBr(value)} pts`;
}

export function formatPercentage(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'Indisponível';
  }

  return `${formatNumberPtBr(value)}%`;
}

export function formatDateBr(isoDate) {
  if (typeof isoDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return '—';
  }

  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function parseOptionalNumber(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return null;
  }

  const normalized = String(rawValue).trim().replace(',', '.');
  if (normalized.length === 0) {
    return null;
  }

  return Number(normalized);
}

export function getStatusMeta(status) {
  switch (status) {
    case ACADEMIC_STATUS.APPROVED:
      return {
        label: ACADEMIC_STATUS_LABELS[status],
        badgeClass: 'badge-success',
        symbol: '✓',
      };
    case ACADEMIC_STATUS.IN_PROGRESS:
      return {
        label: ACADEMIC_STATUS_LABELS[status],
        badgeClass: 'badge-primary',
        symbol: '●',
      };
    case ACADEMIC_STATUS.INFEASIBLE:
      return {
        label: ACADEMIC_STATUS_LABELS[status],
        badgeClass: 'badge-warning',
        symbol: '!',
      };
    case ACADEMIC_STATUS.FAILED_BY_SCORE:
      return {
        label: ACADEMIC_STATUS_LABELS[status],
        badgeClass: 'badge-danger',
        symbol: '✕',
      };
    default:
      return {
        label: 'Desconhecido',
        badgeClass: 'badge-neutral',
        symbol: '?',
      };
  }
}

export function getTimelineMeta(category) {
  switch (category) {
    case TIMELINE_CATEGORY.PAST_PENDING:
      return { badgeClass: 'badge-warning', symbol: '!' };
    case TIMELINE_CATEGORY.TODAY:
      return { badgeClass: 'badge-primary', symbol: '★' };
    case TIMELINE_CATEGORY.UPCOMING:
      return { badgeClass: 'badge-neutral', symbol: '◷' };
    default:
      return { badgeClass: 'badge-neutral', symbol: '•' };
  }
}

export function createStatusBadge(status) {
  const meta = getStatusMeta(status);
  return createElement('span', {
    className: `badge ${meta.badgeClass}`,
    text: `${meta.symbol} ${meta.label}`,
  });
}

export function createColorDot(color) {
  const dot = createElement('span', {
    className: 'subject-dot',
    attrs: { 'aria-hidden': 'true' },
  });
  dot.style.backgroundColor = color;
  return dot;
}
