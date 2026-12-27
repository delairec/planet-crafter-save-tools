import {describe, expect, it} from 'bun:test';
import {BrigadeRequestKeeper} from './BrigadeRequestKeeper.ts';
import {createFakeWatchMachine} from './testing/createFakeWatchMachine.ts';

describe('BrigadeRequestKeeper', () => {
  describe('When the project holds requests', () => {
    it('should read the text of each, whatever became of it', () => {
      // Arrange
      const {runCommand, commandLines} = createFakeWatchMachine({requestTexts: {shop_r1: 'empty the cart', shop_r2: 'print the receipt'}});
      const keeper = new BrigadeRequestKeeper(runCommand, 'shop');

      // Act
      const texts = keeper.readTexts();

      // Assert
      expect(texts).toEqual(['empty the cart', 'print the receipt']);
      expect(commandLines).toEqual([
        ['brigade', 'request', 'list', '--project', 'shop', '--json'],
        ['brigade', 'request', 'show', 'shop_r1', '--json'],
        ['brigade', 'request', 'show', 'shop_r2', '--json']
      ]);
    });
  });

  describe('When the project holds no request', () => {
    it('should read none', () => {
      // Arrange
      const {runCommand} = createFakeWatchMachine();
      const keeper = new BrigadeRequestKeeper(runCommand, 'shop');

      // Act
      const texts = keeper.readTexts();

      // Assert
      expect(texts).toEqual([]);
    });
  });

  describe('When a request is recorded', () => {
    it('should hand its text to brigade and answer its name', () => {
      // Arrange
      const {runCommand, commandLines} = createFakeWatchMachine();
      const keeper = new BrigadeRequestKeeper(runCommand, 'shop');

      // Act
      const name = keeper.record('empty the cart');

      // Assert
      expect(name).toBe('shop_r7');
      expect(commandLines).toEqual([['brigade', 'request', 'new', 'shop', 'empty the cart', '--json']]);
    });
  });

  describe('When brigade refuses', () => {
    it('should fail on the action it refused and the cause it gives', () => {
      // Arrange
      const {runCommand} = createFakeWatchMachine({brigadeRefusals: {new: '@PROJECT.shop is paused'}});
      const keeper = new BrigadeRequestKeeper(runCommand, 'shop');

      // Act
      const recordRequest = () => keeper.record('empty the cart');

      // Assert
      expect(recordRequest).toThrow('brigade request new failed: brigade: error: @PROJECT.shop is paused');
    });
  });
});
