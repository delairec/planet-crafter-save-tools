import {GameReleaseDetectionError} from './GameReleaseDetectionError.ts';
import {parseSerializableTypes, type SerializableType} from './parseSerializableTypes.ts';
import type {SaveFields} from './SaveFields.ts';

const SAVE_METHOD_PARAMETERS = /\bvoid SaveToJson\(([^)]*)\)/;
const LAST_SEGMENTS_OF_NAMES = /\w+(?![\w.])/g;

function listNamedTypes(text: string): string[] {
  return text.match(LAST_SEGMENTS_OF_NAMES) ?? [];
}

function listRootTypeNames(sources: string[]): string[] {
  return sources.flatMap(source => listNamedTypes(SAVE_METHOD_PARAMETERS.exec(source)?.[1] ?? ''));
}

function collectSavedTypes(rootTypeNames: string[], typesByName: Map<string, SerializableType>): Set<SerializableType> {
  const savedTypes = new Set<SerializableType>();
  const typeNamesToVisit = [...rootTypeNames];
  for (const typeName of typeNamesToVisit) {
    const type = typesByName.get(typeName);
    if (type !== undefined && !savedTypes.has(type)) {
      savedTypes.add(type);
      typeNamesToVisit.push(...[...type.baseTypes, ...Object.values(type.fields)].flatMap(listNamedTypes));
    }
  }
  return savedTypes;
}

export function readSaveFields(sources: string[]): SaveFields {
  const typesByName = new Map(sources.flatMap(parseSerializableTypes).map(type => [type.name, type]));
  const savedTypes = [...collectSavedTypes(listRootTypeNames(sources), typesByName)]
    .filter(({fields}) => Object.keys(fields).length > 0);
  if (savedTypes.length === 0) {
    throw new GameReleaseDetectionError('no type the game writes into a save was found in its assembly');
  }
  return Object.fromEntries(savedTypes.map(({name, fields}) => [name, fields]));
}
