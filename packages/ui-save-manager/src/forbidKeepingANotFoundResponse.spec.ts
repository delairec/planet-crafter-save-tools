import {describe, expect, it} from 'bun:test';
import forbidKeepingANotFoundResponse from './forbidKeepingANotFoundResponse';

function createServer() {
  const responseListeners: ((response: Response) => void)[] = [];

  return {
    hooks: {
      hook: (_name: 'response', onResponse: (response: Response) => void) => responseListeners.push(onResponse)
    },
    answer: (response: Response) => responseListeners.forEach((onResponse) => onResponse(response))
  };
}

describe('forbidKeepingANotFoundResponse', () => {
  describe('When the server answers that an address is not found, with the one-year cache of an asset', () => {
    it('should forbid keeping the answer', () => {
      // Arrange
      const server = createServer();
      forbidKeepingANotFoundResponse(server);
      const response = new Response('Not Found', {status: 404, headers: {'Cache-Control': 'public, max-age=31536000, immutable'}});

      // Act
      server.answer(response);

      // Assert
      expect(response.headers.get('Cache-Control')).toBe('no-store');
    });
  });

  describe('When the server answers with an asset, with its one-year cache', () => {
    it('should leave the asset its cache', () => {
      // Arrange
      const server = createServer();
      forbidKeepingANotFoundResponse(server);
      const response = new Response('export {};', {status: 200, headers: {'Cache-Control': 'public, max-age=31536000, immutable'}});

      // Act
      server.answer(response);

      // Assert
      expect(response.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    });
  });
});
