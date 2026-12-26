import type {SaveFileValidationPresenterPort} from '../../packages/core-mapping/src/validation/application/ports/SaveFileValidationPresenterPort.ts';
import type {InvalidSaveFileResponse} from '../../packages/core-mapping/src/validation/application/responses/InvalidSaveFileResponse.ts';
import type {SaveFileWithUnreadableLinesResponse} from '../../packages/core-mapping/src/validation/application/responses/SaveFileWithUnreadableLinesResponse.ts';
import {describeRejectionReason} from './describeRejectionReason.ts';

export class SaveRejectionPresenter implements SaveFileValidationPresenterPort {
  private rejectionReasons: string[] = [];

  get reasons(): string[] {
    return this.rejectionReasons;
  }

  presentValidSaveFile(): void {
    this.rejectionReasons = [];
  }

  presentInvalidSaveFile({errors}: InvalidSaveFileResponse): void {
    this.rejectionReasons = errors.map(describeRejectionReason);
  }

  presentFileWithoutJsonExtension(): void {
    this.rejectionReasons = ['the file has no .json extension'];
  }

  presentSaveFileWithUnreadableLines({unreadableLines}: SaveFileWithUnreadableLinesResponse): void {
    this.rejectionReasons = unreadableLines.map(describeRejectionReason);
  }

  presentSaveFileWithoutUniqueHost(): void {
    this.rejectionReasons = ['players: not exactly one host'];
  }
}
