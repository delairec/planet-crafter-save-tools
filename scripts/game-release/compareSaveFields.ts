import type {Finding} from './Finding.ts';
import type {SaveFields} from './SaveFields.ts';

export interface SaveFieldsComparison {
  versioned: SaveFields;
  installed: SaveFields;
}

interface SavedField {
  typeName: string;
  fieldName: string;
  fieldType: string;
}

function indexFieldsByPath(saveFields: SaveFields): Map<string, SavedField> {
  return new Map(Object.entries(saveFields).flatMap(([typeName, fields]) =>
    Object.entries(fields).map(([fieldName, fieldType]) => [`${typeName}.${fieldName}`, {typeName, fieldName, fieldType}])));
}

function removeSpaces(fieldType: string): string {
  return fieldType.replaceAll(' ', '');
}

function compareInstalledField(path: string, {typeName, fieldName, fieldType}: SavedField, versionedField: SavedField | undefined): Finding[] {
  if (versionedField === undefined) {
    return [{
      key: `save-field-added/${path}/${removeSpaces(fieldType)}`,
      description: `${typeName} gains the field ${fieldName} of type ${fieldType}`
    }];
  }
  if (versionedField.fieldType !== fieldType) {
    return [{
      key: `save-field-retyped/${path}/${removeSpaces(fieldType)}`,
      description: `the field ${fieldName} of ${typeName} goes from type ${versionedField.fieldType} to type ${fieldType}`
    }];
  }
  return [];
}

export function compareSaveFields({versioned, installed}: SaveFieldsComparison): Finding[] {
  const versionedFields = indexFieldsByPath(versioned);
  const installedFields = indexFieldsByPath(installed);
  return [
    ...[...installedFields].flatMap(([path, field]) => compareInstalledField(path, field, versionedFields.get(path))),
    ...[...versionedFields].filter(([path]) => !installedFields.has(path)).map(([path, {typeName, fieldName, fieldType}]) => ({
      key: `save-field-removed/${path}`,
      description: `${typeName} loses the field ${fieldName} of type ${fieldType}`
    }))
  ];
}
