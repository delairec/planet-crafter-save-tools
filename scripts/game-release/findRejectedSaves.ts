import {createHash} from 'node:crypto';
import {GameReleasesReaderService} from '../../packages/core-mapping/src/save/infrastructure/GameReleasesReaderService.ts';
import {SaveSectionsParserService} from '../../packages/core-mapping/src/save/infrastructure/SaveSectionsParserService.ts';
import {SaveValidatorService} from '../../packages/core-mapping/src/save/infrastructure/SaveValidatorService.ts';
import {ValidateSaveFile} from '../../packages/core-mapping/src/validation/application/ValidateSaveFile.ts';
import type {Finding} from './Finding.ts';
import {SaveRejectionPresenter} from './SaveRejectionPresenter.ts';

const VALIDATED_FILE_NAME = 'save.json';
const DECLARED_RELEASE = /"version":"(\d+\.\d{3})"/;
const UNKNOWN_RELEASE = 'unknown';
const REASONS_SEPARATOR = '; ';
const FINGERPRINT_LENGTH = 12;

interface RejectedSaves {
  release: string;
  reasons: string;
  count: number;
}

async function listRejectionReasons(content: string): Promise<string[]> {
  const presenter = new SaveRejectionPresenter();
  const useCase = new ValidateSaveFile(new SaveValidatorService(), new SaveSectionsParserService(), new GameReleasesReaderService(), presenter);
  await useCase.execute({fileName: VALIDATED_FILE_NAME, content});
  return [...new Set(presenter.reasons)].sort();
}

function readDeclaredRelease(save: string): string {
  return DECLARED_RELEASE.exec(save)?.[1] ?? UNKNOWN_RELEASE;
}

function buildKey(release: string, reasons: string): string {
  return `rejected-saves/${release}/${createHash('sha256').update(reasons).digest('hex').slice(0, FINGERPRINT_LENGTH)}`;
}

export async function findRejectedSaves(saves: string[]): Promise<Finding[]> {
  const rejectedSavesByKey = new Map<string, RejectedSaves>();
  for (const save of saves) {
    const reasons = (await listRejectionReasons(save)).join(REASONS_SEPARATOR);
    if (reasons === '') {
      continue;
    }
    const release = readDeclaredRelease(save);
    const key = buildKey(release, reasons);
    const count = (rejectedSavesByKey.get(key)?.count ?? 0) + 1;
    rejectedSavesByKey.set(key, {release, reasons, count});
  }
  return [...rejectedSavesByKey].map(([key, {release, reasons, count}]) => ({
    key,
    description: `${count} save(s) of release ${release} rejected: ${reasons}`
  }));
}
