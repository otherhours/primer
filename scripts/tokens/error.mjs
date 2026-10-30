export class TokenError extends Error {
  constructor(message, file, line) {
    super(file ? `${file}:${line ?? 1}: ${message}` : message);
    this.name = 'TokenError';
  }
}

export const fail = (token, message) => {
  throw new TokenError(message, token?.file, token?.line);
};
