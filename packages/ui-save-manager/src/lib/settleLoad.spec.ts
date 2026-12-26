import {describe, expect, it} from 'bun:test';
import {LoadOutcome, settleLoad} from './settleLoad';

interface SaveNameViewModel {
  saveName: string;
}

describe('settleLoad', () => {
  describe('When the load completes', () => {
    it('should hand over what was loaded', async () => {
      // Arrange
      const load = Promise.resolve<SaveNameViewModel>({saveName: 'Merged Save'});

      // Act
      const outcome = await settleLoad(load);

      // Assert
      expect<LoadOutcome<SaveNameViewModel>>(outcome).toEqual({status: 'ready', viewModel: {saveName: 'Merged Save'}});
    });
  });

  describe('When the load fails', () => {
    it('should hand over the cause instead of failing itself', async () => {
      // Arrange
      const load = Promise.reject<SaveNameViewModel>(new Error('The identity is out of reach'));

      // Act
      const outcome = await settleLoad(load);

      // Assert
      expect<LoadOutcome<SaveNameViewModel>>(outcome).toEqual({status: 'failed', error: new Error('The identity is out of reach')});
    });
  });
});
