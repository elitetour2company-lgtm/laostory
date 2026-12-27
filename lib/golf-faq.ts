import { GolfCourse } from "@/types";
import { MONTH_RATES } from "@/lib/golf-month-rates";

function topic(name: string): string {
  if (/CC$/i.test(name)) return `${name}는`;
  const code = name.charCodeAt(name.length - 1);
  const hangul = code >= 0xac00 && code <= 0xd7a3;
  return hangul && (code - 0xac00) % 28 !== 0 ? `${name}은` : `${name}는`;
}

function seasonMonths(label?: string): number[] {
  const m = label?.match(/(\d+)월(?:\s*~\s*(\d+)월)?/);
  if (!m) return [];
  const start = Number(m[1]);
  const end = Number(m[2] ?? m[1]);
  const out: number[] = [];
  for (let k = start; out.length < 12; k = (k % 12) + 1) {
    out.push(k);
    if (k === end) break;
  }
  return out;
}

/** "4월~9월" for the months outside the peak and mid seasons, when they form one run. */
export function offSeasonLabel(
  c: Pick<GolfCourse, "slug" | "peakSeasonLabel" | "midSeasonLabel">
): string | null {
  const busy = new Set([
    ...seasonMonths(c.peakSeasonLabel),
    ...seasonMonths(c.midSeasonLabel),
    ...(MONTH_RATES[c.slug] ?? []).map((r) => r.month),
  ]);
  const off = Array.from({ length: 12 }, (_, i) => i + 1).filter((m) => !busy.has(m));
  if (off.length === 0 || off.length === 12) return null;
  const start = off.find((m) => busy.has(m === 1 ? 12 : m - 1));
  if (!start) return null;
  const run: number[] = [];
  for (let k = start; !busy.has(k) && run.length < 12; k = (k % 12) + 1) run.push(k);
  if (run.length !== off.length) return null;
  return run.length === 1 ? `${run[0]}월` : `${run[0]}월~${run[run.length - 1]}월`;
}

export function golfCourseFaq(c: GolfCourse): { q: string; a: string }[] {
  const items: { q: string; a: string }[] = [];

  if (c.peakSeasonPriceUsd && c.peakSeasonLabel) {
    const weekend = c.peakSeasonWeekendPriceUsd
      ? `, 주말 ${c.peakSeasonWeekendPriceUsd}달러`
      : "";
    // Months inside the peak season that have their own rate (e.g. 부영CC in January).
    const peakMonths = seasonMonths(c.peakSeasonLabel);
    const exceptions = (MONTH_RATES[c.slug] ?? [])
      .filter((r) => peakMonths.includes(r.month))
      .map((r) => ` ${r.month}월은 평일 ${r.weekdayUsd}달러, 주말 ${r.weekendUsd}달러입니다.`)
      .join("");
    items.push({
      q: `${c.name} 성수기 그린피는 얼마인가요?`,
      a: `${c.peakSeasonLabel} 성수기 18홀 1인 기준으로 평일 ${c.peakSeasonPriceUsd}달러${weekend}입니다.${exceptions} 시즌과 요일에 따라 달라질 수 있어서 날짜가 정해지면 확인해 드립니다.`,
    });
  } else if (c.priceUsd) {
    const weekend =
      c.weekendPriceUsd && c.weekendPriceUsd !== c.priceUsd
        ? `, 주말 ${c.weekendPriceUsd}달러`
        : "";
    items.push({
      q: `${c.name} 그린피는 얼마인가요?`,
      a: `18홀 1인 기준으로 평일 ${c.priceUsd}달러${weekend}입니다. 시즌과 요일에 따라 달라질 수 있습니다.`,
    });
  }

  const offLabel = c.peakSeasonPriceUsd ? offSeasonLabel(c) : null;
  if (offLabel && c.priceUsd && c.peakSeasonPriceUsd && c.priceUsd < c.peakSeasonPriceUsd) {
    const weekend =
      c.weekendPriceUsd && c.weekendPriceUsd !== c.priceUsd ? `, 주말 ${c.weekendPriceUsd}달러` : "";
    items.push({
      q: `${c.name} 비수기 그린피는 얼마인가요?`,
      a: `${offLabel} 비수기에는 18홀 1인 기준으로 평일 ${c.priceUsd}달러${weekend}입니다. 성수기 평일보다 ${c.peakSeasonPriceUsd - c.priceUsd}달러 낮습니다.`,
    });
  }

  if (c.priceUsd || c.peakSeasonPriceUsd) {
    const cart = c.includesCart ? "전동카트" : null;
    const caddie = c.includesCaddie ? "캐디" : null;
    const inc = [caddie, cart].filter(Boolean).join("와 ");
    items.push({
      q: `${c.name} 요금에 캐디와 카트가 포함되나요?`,
      a: inc
        ? `홈페이지 요금에는 ${inc}가 포함되어 있습니다.${
            c.includesCart ? "" : " 이 골프장은 전동카트가 없어서 걸어서 라운딩합니다."
          }`
        : "캐디와 카트 포함 여부는 예약할 때 확인해 드립니다.",
    });
  }

  const fees = c.extraFees ?? [];
  const tip = fees.find((f) => f.label.includes("캐디팁"));
  const rental = fees.find((f) => f.label.includes("클럽 렌탈"));
  if (tip || rental) {
    const parts = [
      tip ? `캐디팁은 ${tip.value}` : null,
      rental ? `클럽 렌탈은 ${rental.value}` : null,
    ].filter(Boolean);
    items.push({
      q: `${c.name} 이용 시 현장에서 따로 내는 비용이 있나요?`,
      a: `${parts.join(", ")}입니다. 그린피와 별도로 현장에서 지불합니다.`,
    });
  }

  if (c.oddHeadcountCartFeeUsd) {
    const weekend =
      c.oddHeadcountCartFeeWeekendUsd &&
      c.oddHeadcountCartFeeWeekendUsd !== c.oddHeadcountCartFeeUsd
        ? ` (주말 ${c.oddHeadcountCartFeeWeekendUsd}달러)`
        : "";
    items.push({
      q: `${c.name} 이용 시 인원이 홀수이면 추가 요금이 있나요?`,
      a: `조가 홀수 인원이면 카트 1대 추가 요금 ${c.oddHeadcountCartFeeUsd}달러${weekend}가 붙습니다.`,
    });
  }

  if (c.locationNote) {
    items.push({
      q: `${topic(c.name)} 어디에 있나요?`,
      a: `${c.location}에 있으며, ${c.locationNote}입니다.`,
    });
  }

  return items;
}
