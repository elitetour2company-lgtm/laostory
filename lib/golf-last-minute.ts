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
    { season: "10월~11월", weekday: 81000, weekdayUsd: 60, weekend: 94500, weekendUsd: 70 },
    { season: "12월~3월", weekday: 101300, weekdayUsd: 75, weekend: 118800, weekendUsd: 88 },
  ],
};
