// Sends visitor actions to Naver Ads (conversion report) and Google Analytics.
// Naver's ad report only shows certain types; "lead" and "custom0xx" are among them.
const EVENTS = {
  consultation: { naver: "lead", ga: "generate_lead" },
  kakaoOpen: { naver: "custom001", ga: "kakao_open" },
  kakaoAdd: { naver: "custom002", ga: "kakao_add" },
} as const;

type TrackedWindow = Window & {
  wcs?: { trans?: (event: { type: string }) => void };
  gtag?: (command: "event", name: string) => void;
};

const sent = new Set<string>();

export function trackConversion(name: keyof typeof EVENTS) {
  // Repeated taps by one visitor would otherwise inflate the count.
  if (sent.has(name)) return;
  sent.add(name);

  const w = window as TrackedWindow;
  try {
    w.wcs?.trans?.({ type: EVENTS[name].naver });
    w.gtag?.("event", EVENTS[name].ga);
  } catch {
    // Tracking must never break the inquiry or chat flow.
  }
}
