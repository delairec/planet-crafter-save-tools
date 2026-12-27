interface AnsweringServer {
  hooks: {
    hook(name: 'response', onResponse: (response: Response) => void): unknown;
  };
}

const notFoundStatus = 404;

export default function forbidKeepingANotFoundResponse(server: AnsweringServer): void {
  server.hooks.hook('response', (response) => {
    if (response.status === notFoundStatus) {
      response.headers.set('Cache-Control', 'no-store');
    }
  });
}
