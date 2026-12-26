import type {ScriptIo} from '../common/scriptIo.ts';
import {readCorpusLines} from '../guards/repository/check-corpus-anchors.ts';

const CORPUS_FILES_PATTERN = 'docs/**/*.awawa';
const RELEASE_KEYWORD = 'GAME_RELEASE';

export async function readDeclaredReleases(io: ScriptIo): Promise<Set<string>> {
  const releases = new Set<string>();
  for await (const file of io.scanFiles(CORPUS_FILES_PATTERN)) {
    readCorpusLines(await io.readText(file))
      .filter(({keyword}) => keyword === RELEASE_KEYWORD)
      .forEach(({pieces}) => releases.add(pieces[0]));
  }
  return releases;
}
