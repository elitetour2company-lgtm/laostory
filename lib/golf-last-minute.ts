/** Higher green fees that apply when the tee time is booked 3 days or less ahead. */
export type LastMinuteRate = {
  /** Season label it belongs to, matching the course's mid/peak season label. */
  season: string;
  weekday: number;
  weekdayUsd: number;
  weekend: number;
  weekendUsd: number;
};

export const LAST_MINUTE_DAYS = 3;

// Shipped with code: the golf table has no column for this.
export const LAST_MINUTE_RATES: Record<string, LastMinuteRate[]> = {
  "booyoung-cc": [
    { season: "10월~11월", weekday: 84000, weekdayUsd: 60, weekend: 98000, weekendUsd: 70 },
    { season: "12월~3월", weekday: 105000, weekdayUsd: 75, weekend: 123200, weekendUsd: 88 },
  ],
};
