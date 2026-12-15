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
  // Bluetour 10월~11월 rate; the course row has no free season slot (mid is 3월).
  "mekong-cc": [
    {
      month: 10,
      weekday: 84000,
      weekdayUsd: 62,
      weekend: 98000,
      weekendUsd: 73,
      lastMinuteWeekday: 84000,
      lastMinuteWeekdayUsd: 62,
      lastMinuteWeekend: 98000,
      lastMinuteWeekendUsd: 73,
    },
    {
      month: 11,
      weekday: 84000,
      weekdayUsd: 62,
      weekend: 98000,
      weekendUsd: 73,
      lastMinuteWeekday: 84000,
      lastMinuteWeekdayUsd: 62,
      lastMinuteWeekend: 98000,
      lastMinuteWeekendUsd: 73,
    },
  ],
};

export function monthRateFor(slug: string | undefined, month: number): MonthRate | undefined {
  return slug ? MONTH_RATES[slug]?.find((r) => r.month === month) : undefined;
}
