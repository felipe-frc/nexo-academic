import { STORAGE_ERROR_CODES } from './constants.js';
import { StorageError } from './errors.js';

export function validateStorageAdapter(adapter) {
  if (
    !adapter ||
    typeof adapter !== 'object' ||
    typeof adapter.getItem !== 'function' ||
    typeof adapter.setItem !== 'function'
  ) {
    throw new StorageError(
      'Adaptador de armazenamento inválido: os métodos getItem e setItem são obrigatórios.',
      STORAGE_ERROR_CODES.UNAVAILABLE,
    );
  }
}

export function createMemoryStorageAdapter(initialEntries = {}) {
  const store = new Map();

  for (const [key, value] of Object.entries(initialEntries)) {
    store.set(String(key), String(value));
  }

  return {
    getItem(key) {
      return store.has(String(key)) ? store.get(String(key)) : null;
    },
    setItem(key, value) {
      store.set(String(key), String(value));
    },
    removeItem(key) {
      store.delete(String(key));
    },
    clear() {
      store.clear();
    },
  };
}

export function createBrowserStorageAdapter(storage = globalThis.localStorage) {
  if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') {
    throw new StorageError(
      'LocalStorage não está disponível neste ambiente.',
      STORAGE_ERROR_CODES.UNAVAILABLE,
    );
  }

  return {
    getItem(key) {
      try {
        return storage.getItem(key);
      } catch (error) {
        throw new StorageError(
          `Falha ao ler dados do armazenamento local para a chave "${key}".`,
          STORAGE_ERROR_CODES.READ_ERROR,
          { cause: error },
        );
      }
    },
    setItem(key, value) {
      try {
        storage.setItem(key, value);
      } catch (error) {
        throw new StorageError(
          `Falha ao gravar dados no armazenamento local para a chave "${key}".`,
          STORAGE_ERROR_CODES.WRITE_ERROR,
          { cause: error },
        );
      }
    },
    removeItem(key) {
      try {
        if (typeof storage.removeItem === 'function') {
          storage.removeItem(key);
        }
      } catch (error) {
        throw new StorageError(
          `Falha ao remover dados do armazenamento local para a chave "${key}".`,
          STORAGE_ERROR_CODES.WRITE_ERROR,
          { cause: error },
        );
      }
    },
  };
}
