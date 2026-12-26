import {mkdtemp, rm} from 'node:fs/promises';
import {join} from 'node:path';
import {Glob} from 'bun';
import {GameReleaseDetectionError} from './GameReleaseDetectionError.ts';

const DECOMPILER_PATH = '.dotnet/tools/ilspycmd';
const SOURCE_FILES_PATTERN = '**/*.cs';

export interface Decompilation {
  assemblyPath: string;
  homeDirectory: string;
  temporaryDirectory: string;
}

interface DecompilerRun {
  decompilerPath: string;
  assemblyPath: string;
  outputDirectory: string;
}

async function runDecompiler({decompilerPath, assemblyPath, outputDirectory}: DecompilerRun): Promise<void> {
  const exitCode = await Bun.spawn([decompilerPath, '-p', '--disable-updatecheck', '-o', outputDirectory, assemblyPath], {
    stdout: 'ignore',
    stderr: 'ignore'
  }).exited;
  if (exitCode !== 0) {
    throw new GameReleaseDetectionError(`ilspycmd failed on the assembly of the game with exit code ${exitCode}`);
  }
}

async function readSources(directory: string): Promise<string[]> {
  const sourcePaths = await Array.fromAsync(new Glob(SOURCE_FILES_PATTERN).scan({cwd: directory, absolute: true}));
  return Promise.all(sourcePaths.sort().map(sourcePath => Bun.file(sourcePath).text()));
}

export async function decompileAssembly({assemblyPath, homeDirectory, temporaryDirectory}: Decompilation): Promise<string[]> {
  const decompilerPath = join(homeDirectory, DECOMPILER_PATH);
  if (!await Bun.file(decompilerPath).exists()) {
    throw new GameReleaseDetectionError('ilspycmd is not installed: dotnet tool install -g ilspycmd');
  }
  const outputDirectory = await mkdtemp(join(temporaryDirectory, 'detect-game-release-'));
  try {
    await runDecompiler({decompilerPath, assemblyPath, outputDirectory});
    return await readSources(outputDirectory);
  } finally {
    await rm(outputDirectory, {recursive: true, force: true});
  }
}
