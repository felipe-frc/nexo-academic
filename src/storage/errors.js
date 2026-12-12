export class StorageError extends Error {
  constructor(message, code, options = {}) {
    super(message, options.cause ? { cause: options.cause } : undefined);
    this.name = 'StorageError';
    this.code = code;
    this.details = options.details ?? null;
  }
}
