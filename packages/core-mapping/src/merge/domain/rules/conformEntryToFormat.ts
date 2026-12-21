export interface FormatConversion<Entry> {
  readonly fieldsLeftOut: readonly (keyof Entry)[];
  readonly fieldsAdded: Partial<Entry>;
}

export function conformEntryToFormat<Entry extends object>(entry: Entry, {fieldsLeftOut, fieldsAdded}: FormatConversion<Entry>): Entry {
  const keptFields = Object.entries(entry).filter(([field]) => !fieldsLeftOut.includes(field as keyof Entry));

  return {...Object.fromEntries(keptFields), ...fieldsAdded} as Entry;
}
