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
      weekday: 99400,
      weekdayUsd: 72,
      weekend: 113200,
      weekendUsd: 82,
      lastMinuteWeekday: 106300,
      lastMinuteWeekdayUsd: 77,
      lastMinuteWeekend: 124200,
      lastMinuteWeekendUsd: 90,
    },
  ],
  // Bluetour 10월~11월 rate; the course row has no free season slot (mid is 3월).
  "mekong-cc": [
    {
      month: 10,
      weekday: 85600,
      weekdayUsd: 62,
      weekend: 100700,
      weekendUsd: 73,
      lastMinuteWeekday: 85600,
      lastMinuteWeekdayUsd: 62,
      lastMinuteWeekend: 100700,
      lastMinuteWeekendUsd: 73,
    },
    {
      month: 11,
      weekday: 85600,
      weekdayUsd: 62,
      weekend: 100700,
      weekendUsd: 73,
      lastMinuteWeekday: 85600,
      lastMinuteWeekdayUsd: 62,
      lastMinuteWeekend: 100700,
      lastMinuteWeekendUsd: 73,
    },
  ],
};

export function monthRateFor(slug: string | undefined, month: number): MonthRate | undefined {
  return slug ? MONTH_RATES[slug]?.find((r) => r.month === month) : undefined;
}
