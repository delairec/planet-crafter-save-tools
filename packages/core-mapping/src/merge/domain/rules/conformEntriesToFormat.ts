export interface ConformedEntries<Entry> {
  readonly entries: readonly Entry[];
  readonly droppedFields: readonly string[];
  readonly defaultedFields: readonly string[];
}

export function conformEntriesToFormat<Entry extends object>(
  entries: readonly Entry[],
  formatModel: Entry | undefined,
  formatFieldsAtGameStart: Partial<Entry>
): ConformedEntries<Entry> {
  if (formatModel === undefined) {
    return {entries, droppedFields: [], defaultedFields: []};
  }

  const formatFields = Object.keys(formatFieldsAtGameStart);

  return {
    entries: entries.map(entry => conformEntry(entry, formatModel, formatFieldsAtGameStart)),
    droppedFields: formatFields.filter(field => !(field in formatModel) && entries.some(entry => field in entry)),
    defaultedFields: formatFields.filter(field => field in formatModel && entries.some(entry => !(field in entry)))
  };
}

function conformEntry<Entry extends object>(entry: Entry, formatModel: Entry, formatFieldsAtGameStart: Partial<Entry>): Entry {
  const formatFields = Object.keys(formatFieldsAtGameStart);
  const fieldsAtGameStart = Object.entries(formatFieldsAtGameStart).filter(([field]) => field in formatModel);
  const keptFields = Object.entries(entry).filter(([field]) => !formatFields.includes(field) || field in formatModel);
  const conformedFields: Record<string, unknown> = Object.fromEntries([...fieldsAtGameStart, ...keptFields]);
  const fieldsInFormatOrder = Object.fromEntries(Object.keys(formatModel).filter(field => field in conformedFields).map(field => [field, conformedFields[field]]));

  return {...fieldsInFormatOrder, ...conformedFields} as Entry;
}
