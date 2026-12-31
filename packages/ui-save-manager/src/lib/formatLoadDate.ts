const loadDateFormat = new Intl.DateTimeFormat('en-GB', {dateStyle: 'medium', timeStyle: 'short'});

export function formatLoadDate(loadedAt: number): string {
  return loadDateFormat.format(loadedAt);
}
