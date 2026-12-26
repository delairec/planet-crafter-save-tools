import {existsSync} from 'node:fs';
import {readdir, readFile} from 'node:fs/promises';
import {homedir, tmpdir} from 'node:os';
import {join} from 'node:path';
import {runAsEntryPoint, type ScriptIo} from '../common/scriptIo.ts';
import {compareSaveFields} from './compareSaveFields.ts';
import {decompileAssembly} from './decompileAssembly.ts';
import {findInstalledGame, type InstalledGame} from './findInstalledGame.ts';
import {findRejectedSaves} from './findRejectedSaves.ts';
import type {Finding} from './Finding.ts';
import {GameReleaseDetectionError} from './GameReleaseDetectionError.ts';
import {readDeclaredReleases} from './readDeclaredReleases.ts';
import {readGameRelease} from './readGameRelease.ts';
import {readSaveFields} from './readSaveFields.ts';
import type {SaveFields} from './SaveFields.ts';

const COMMAND_NAME = 'detect:game-release';
const FINGERPRINT_PATH = 'scripts/game-release/saveFields.json';
const UPDATE_FINGERPRINT_ARGUMENT = '--update-fingerprint';
const SAVE_FILE_EXTENSION = '.json';

export interface Machine {
  homeDirectory: string;
  temporaryDirectory: string;
}

interface InstalledRelease {
  release: string;
  build: string;
  saveFields: SaveFields;
}

function rejectUnknownArguments(commandLineArguments: string[]): void {
  const unknownArgument = commandLineArguments.find(argument => argument !== UPDATE_FINGERPRINT_ARGUMENT);
  if (unknownArgument !== undefined) {
    throw new GameReleaseDetectionError(`unknown argument ${unknownArgument}, only ${UPDATE_FINGERPRINT_ARGUMENT} is known`);
  }
}

async function readInstalledRelease({build, releaseFilePath, assemblyPath}: InstalledGame, machine: Machine): Promise<InstalledRelease> {
  const release = await readGameRelease(releaseFilePath);
  const saveFields = readSaveFields(await decompileAssembly({assemblyPath, ...machine}));
  return {release, build, saveFields};
}

async function readSaves(saveDirectory: string): Promise<string[]> {
  const fileNames = existsSync(saveDirectory) ? await readdir(saveDirectory) : [];
  return Promise.all(fileNames
    .filter(fileName => fileName.endsWith(SAVE_FILE_EXTENSION))
    .map(fileName => readFile(join(saveDirectory, fileName), 'utf8')));
}

async function findUndeclaredRelease(io: ScriptIo, release: string): Promise<Finding[]> {
  const declaredReleases = await readDeclaredReleases(io);
  return declaredReleases.has(release)
    ? []
    : [{key: `undeclared-release/${release}`, description: `the corpus declares no GAME_RELEASE ${release}`}];
}

async function updateFingerprint(io: ScriptIo, {release, build, saveFields}: InstalledRelease): Promise<void> {
  await io.writeText(FINGERPRINT_PATH, `${JSON.stringify(saveFields, null, 2)}\n`);
  io.printError(`${COMMAND_NAME}: ${FINGERPRINT_PATH} holds the fields of release ${release}, Steam build ${build}.`);
}

async function reportFindings(io: ScriptIo, {release, build, saveFields}: InstalledRelease, saves: string[]): Promise<void> {
  const findings = [
    ...await findUndeclaredRelease(io, release),
    ...compareSaveFields({versioned: JSON.parse(await io.readText(FINGERPRINT_PATH)), installed: saveFields}),
    ...await findRejectedSaves(saves)
  ];
  if (saves.length === 0) {
    io.printError(`${COMMAND_NAME}: no save of the game was found, none is validated.`);
  }
  findings.forEach(({key, description}) => io.print(`${key}: ${description} (installed release ${release}, Steam build ${build})`));
}

async function inspectInstalledGame(io: ScriptIo, machine: Machine): Promise<void> {
  rejectUnknownArguments(io.commandLineArguments);
  const game = await findInstalledGame(machine.homeDirectory);
  if (game === null) {
    io.printError(`${COMMAND_NAME}: the game is not installed in a Steam library of this machine.`);
    return;
  }
  const installedRelease = await readInstalledRelease(game, machine);
  if (io.commandLineArguments.includes(UPDATE_FINGERPRINT_ARGUMENT)) {
    await updateFingerprint(io, installedRelease);
    return;
  }
  await reportFindings(io, installedRelease, await readSaves(game.saveDirectory));
}

function describeFailure(error: unknown): string {
  if (error instanceof GameReleaseDetectionError) {
    return error.message;
  }
  const {code, name} = error as NodeJS.ErrnoException;
  return `unexpected error ${code ?? name}`;
}

export async function detectGameRelease(io: ScriptIo, machine: Machine): Promise<void> {
  let exitCode = 0;
  try {
    await inspectInstalledGame(io, machine);
  } catch (error) {
    io.printError(`${COMMAND_NAME} failed: ${describeFailure(error)}.`);
    exitCode = 1;
  }
  io.exit(exitCode);
}

await runAsEntryPoint(import.meta.main, io => detectGameRelease(io, {homeDirectory: homedir(), temporaryDirectory: tmpdir()}));
