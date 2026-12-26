import {join} from 'node:path';
import {GameReleaseDetectionError} from './GameReleaseDetectionError.ts';

const LIBRARY_FOLDERS_PATH = '.steam/steam/steamapps/libraryfolders.vdf';
const LIBRARY_PATH = /"path"\s+"([^"]+)"/g;
const MANIFEST_PATH = 'steamapps/appmanifest_1284190.acf';
const BUILD = /"buildid"\s+"(\d+)"/;
const DATA_DIRECTORY = 'steamapps/common/The Planet Crafter/Planet Crafter_Data';
const SAVE_DIRECTORY = 'steamapps/compatdata/1284190/pfx/drive_c/users/steamuser/AppData/LocalLow/MijuGames/Planet Crafter';

export interface InstalledGame {
  build: string;
  releaseFilePath: string;
  assemblyPath: string;
  saveDirectory: string;
}

async function readTextIfPresent(filePath: string): Promise<string> {
  const file = Bun.file(filePath);
  return await file.exists() ? file.text() : '';
}

async function findGameLibrary(homeDirectory: string): Promise<string | null> {
  const libraryFolders = await readTextIfPresent(join(homeDirectory, LIBRARY_FOLDERS_PATH));
  for (const [, library] of libraryFolders.matchAll(LIBRARY_PATH)) {
    if (await Bun.file(join(library, MANIFEST_PATH)).exists()) {
      return library;
    }
  }
  return null;
}

async function readBuild(library: string): Promise<string> {
  const build = BUILD.exec(await Bun.file(join(library, MANIFEST_PATH)).text());
  if (build === null) {
    throw new GameReleaseDetectionError('the Steam build of the installed game cannot be read');
  }
  return build[1];
}

export async function findInstalledGame(homeDirectory: string): Promise<InstalledGame | null> {
  const library = await findGameLibrary(homeDirectory);
  if (library === null) {
    return null;
  }
  return {
    build: await readBuild(library),
    releaseFilePath: join(library, DATA_DIRECTORY, 'globalgamemanagers'),
    assemblyPath: join(library, DATA_DIRECTORY, 'Managed/Assembly-CSharp.dll'),
    saveDirectory: join(library, SAVE_DIRECTORY)
  };
}
