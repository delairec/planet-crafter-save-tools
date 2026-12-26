import {afterEach, beforeEach, describe, expect, it, spyOn, type Mock} from 'bun:test';
import {createComponent, Errored} from 'solid-js';
import {configureServerErrors, renderToStream} from '@solidjs/web';
import './serverSetup';

const cause = new Error('The page is out of reach');

function BrokenPage(): never {
  throw cause;
}

async function renderTheBrokenPage(): Promise<string> {
  return renderToStream(() => createComponent(Errored, {
    fallback: 'Internal Server Error',
    get children() {
      return createComponent(BrokenPage, {});
    }
  }));
}

describe('serverSetup', () => {
  let logError: Mock<typeof console.error>;

  beforeEach(() => {
    logError = spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    logError.mockRestore();
    configureServerErrors({onError: undefined});
  });

  describe('When the server fails to render a page', () => {
    it('should write the cause to the server log', async () => {
      // Act
      await renderTheBrokenPage();

      // Assert
      expect(logError).toHaveBeenCalledWith(cause);
    });
  });
});
