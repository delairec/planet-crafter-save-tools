import {chmod, mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';

export const FAKE_BUILD = '30000001';

function createCopyingDecompiler(sourcesDirectory: string): string {
  return `#!/bin/sh
while [ "$1" != "-o" ]; do shift; done
cp -R "${sourcesDirectory}/." "$2"
`;
}

const FAILING_DECOMPILER = `#!/bin/sh
while [ "$1" != "-o" ]; do shift; done
echo partial > "$2/Partial.cs"
echo "cannot read $3" >&2
exit 70
`;

export interface FakeGameInstallOptions {
  release?: string;
  build?: string;
  sources?: Record<string, string>;
  saves?: Record<string, string>;
  decompiler?: 'working' | 'failing' | 'missing';
}

export interface FakeGameInstall {
  libraryDirectory: string;
  homeDirectory: string;
  temporaryDirectory: string;
  saveDirectory: string;
  dataDirectory: string;
  manifestPath: string;
  remove: () => Promise<void>;
}

async function writeFiles(directory: string, files: Record<string, string>): Promise<void> {
  await mkdir(directory, {recursive: true});
  await Promise.all(Object.entries(files).map(async ([path, content]) => {
    await mkdir(dirname(join(directory, path)), {recursive: true});
    await writeFile(join(directory, path), content);
  }));
}

async function installDecompiler(homeDirectory: string, script: string): Promise<void> {
  await writeFiles(join(homeDirectory, '.dotnet/tools'), {ilspycmd: script});
  await chmod(join(homeDirectory, '.dotnet/tools/ilspycmd'), 0o755);
}

export async function createFakeGameInstall({
  release = '2.210',
  build = FAKE_BUILD,
  sources = {},
  saves = {},
  decompiler = 'working'
}: FakeGameInstallOptions = {}): Promise<FakeGameInstall> {
  const sandbox = await mkdtemp(join(tmpdir(), 'fake-game-install-'));
  const libraryDirectory = join(sandbox, 'library');
  const homeDirectory = join(sandbox, 'home');
  const temporaryDirectory = join(sandbox, 'temporary');
  const sourcesDirectory = join(sandbox, 'sources');
  const steamAppsDirectory = join(libraryDirectory, 'steamapps');
  const dataDirectory = join(steamAppsDirectory, 'common/The Planet Crafter/Planet Crafter_Data');
  const saveDirectory = join(steamAppsDirectory, 'compatdata/1284190/pfx/drive_c/users/steamuser/AppData/LocalLow/MijuGames/Planet Crafter');
  const manifestPath = join(steamAppsDirectory, 'appmanifest_1284190.acf');

  await mkdir(temporaryDirectory, {recursive: true});
  await writeFiles(join(homeDirectory, '.steam/steam/steamapps'), {
    'libraryfolders.vdf': `"libraryfolders"\n{\n\t"0"\n\t{\n\t\t"path"\t\t"${join(sandbox, 'empty-library')}"\n\t}\n\t"1"\n\t{\n\t\t"path"\t\t"${libraryDirectory}"\n\t}\n}\n`
  });
  await writeFiles(steamAppsDirectory, {
    'appmanifest_1284190.acf': `"AppState"\n{\n\t"appid"\t\t"1284190"\n\t"buildid"\t\t"${build}"\n\t"TargetBuildID"\t\t"0"\n}\n`
  });
  await writeFiles(dataDirectory, {
    globalgamemanagers: `\0\0\u000b\0\0\0MijuGames 1\0\u0005\0\0\0${release}\0\0\0\u0004\0\0\0free`,
    'Managed/Assembly-CSharp.dll': 'MZ'
  });
  await writeFiles(saveDirectory, saves);
  await writeFiles(sourcesDirectory, sources);

  if (decompiler === 'working') {
    await installDecompiler(homeDirectory, createCopyingDecompiler(sourcesDirectory));
  }
  if (decompiler === 'failing') {
    await installDecompiler(homeDirectory, FAILING_DECOMPILER);
  }

  return {
    libraryDirectory,
    homeDirectory,
    temporaryDirectory,
    saveDirectory,
    dataDirectory,
    manifestPath,
    remove: () => rm(sandbox, {recursive: true, force: true})
  };
}
