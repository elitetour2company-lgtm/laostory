/** Months whose green fee differs from the season rate, shipped with code like last-minute rates. */
export type MonthRate = {
  month: number;
  weekday: number;
  weekdayUsd: number;
  weekend: number;
  weekendUsd: number;
  lastMinuteWeekday: number;
  lastMinuteWeekdayUsd: number;
  lastMinuteWeekend: number;
  lastMinuteWeekendUsd: number;
};

export const MONTH_RATES: Record<string, MonthRate[]> = {
  "booyoung-cc": [
    {
      month: 1,
      weekday: 97200,
      weekdayUsd: 72,
      weekend: 110700,
      weekendUsd: 82,
      lastMinuteWeekday: 104000,
      lastMinuteWeekdayUsd: 77,
      lastMinuteWeekend: 121500,
      lastMinuteWeekendUsd: 90,
    },
  ],
};

export function monthRateFor(slug: string | undefined, month: number): MonthRate | undefined {
  return slug ? MONTH_RATES[slug]?.find((r) => r.month === month) : undefined;
}
