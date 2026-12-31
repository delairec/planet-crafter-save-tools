export const RETENTION_DELAYS_IN_DAYS = [7, 30] as const;

export type RetentionDelayInDays = typeof RETENTION_DELAYS_IN_DAYS[number];

export const PRESELECTED_RETENTION_DELAY_IN_DAYS: RetentionDelayInDays = 7;
