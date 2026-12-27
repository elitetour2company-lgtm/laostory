"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import { formatPrice, formatPriceUsd } from "@/lib/format";
import { currentMonthKst } from "@/lib/golf-season";
import { LAST_MINUTE_DAYS, LAST_MINUTE_RATES } from "@/lib/golf-last-minute";
import { MONTH_RATES, monthRateFor } from "@/lib/golf-month-rates";
import { offSeasonLabel } from "@/lib/golf-faq";
import type { GolfSpecialRate } from "@/types";

type Props = {
  itemName: string;
  slug?: string;
  price: number;
  priceUsd?: number;
  weekendPrice?: number;
  weekendPriceUsd?: number;
  peakSeasonLabel?: string;
  peakSeasonPrice?: number;
  peakSeasonPriceUsd?: number;
  peakSeasonWeekendPrice?: number;
  peakSeasonWeekendPriceUsd?: number;
  midSeasonLabel?: string;
  midSeasonPrice?: number;
  midSeasonPriceUsd?: number;
  midSeasonWeekendPrice?: number;
  midSeasonWeekendPriceUsd?: number;
  specialRates?: GolfSpecialRate[];
  oddHeadcountCartFee?: number;
  oddHeadcountCartFeeUsd?: number;
  oddHeadcountCartFeeWeekend?: number;
  oddHeadcountCartFeeWeekendUsd?: number;
  maxGuests?: number;
  compact?: boolean;
};

function todayISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function isWeekend(iso: string): boolean {
  const [y, m, d] = iso.split("-").map(Number);
  const day = new Date(y, m - 1, d).getDay();
  return day === 0 || day === 6;
}

// Labels look like "12월~3월" — parse the two month numbers, which may wrap
// across a calendar year (e.g. Oct through Mar).
function parseSeasonMonths(label?: string): [number, number] | null {
  if (!label) return null;
  const match = label.match(/(\d+)월(?:\s*~\s*(\d+)월)?/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2] ?? match[1])];
}

function isMonthInSeason(month: number, [start, end]: [number, number]): boolean {
  return start <= end ? month >= start && month <= end : month >= start || month <= end;
}

function daysUntil(iso: string): number {
  return Math.round((Date.parse(iso) - Date.parse(todayISO())) / 86_400_000);
}

function formatDateKorean(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const weekday = ["일", "월", "화", "수", "목", "금", "토"][date.getDay()];
  return `${y}년 ${m}월 ${d}일 (${weekday})`;
}

type RateRow = {
  label: string;
  weekday: number;
  weekdayUsd?: number;
  weekend: number;
  weekendUsd?: number;
};

function RateCell({ krw, usd }: { krw: number; usd?: number }) {
  return (
    <td className="py-1.5 pl-2 text-right align-top tabular-nums">
      <span className="block text-[12.5px] font-medium text-text">₩{krw.toLocaleString("ko-KR")}</span>
      {usd ? <span className="block text-[11px] text-text-soft">${usd}</span> : null}
    </td>
  );
}

function RateTable({ title = "시즌별 요금", rows }: { title?: string; rows: RateRow[] }) {
  if (rows.length === 0) return null;
  return (
    <table className="mt-3 w-full border-t border-border text-[12px] text-text-soft">
      <thead>
        <tr>
          <th className="py-1.5 text-left font-medium">{title}</th>
          <th className="py-1.5 pl-2 text-right font-normal">평일</th>
          <th className="py-1.5 pl-2 text-right font-normal">주말</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className="border-t border-border/60">
            <th scope="row" className="py-1.5 text-left align-top text-[12.5px] font-normal text-text">
              {r.label}
            </th>
            <RateCell krw={r.weekday} usd={r.weekdayUsd} />
            <RateCell krw={r.weekend} usd={r.weekendUsd} />
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function GolfPriceCalculator({
  itemName,
  slug,
  price,
  priceUsd,
  weekendPrice,
  weekendPriceUsd,
  peakSeasonLabel,
  peakSeasonPrice,
  peakSeasonPriceUsd,
  peakSeasonWeekendPrice,
  peakSeasonWeekendPriceUsd,
  midSeasonLabel,
  midSeasonPrice,
  midSeasonPriceUsd,
  midSeasonWeekendPrice,
  midSeasonWeekendPriceUsd,
  specialRates,
  oddHeadcountCartFee,
  oddHeadcountCartFeeUsd,
  oddHeadcountCartFeeWeekend,
  oddHeadcountCartFeeWeekendUsd,
  maxGuests = 20,
  compact = false,
}: Props) {
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(1);
  const [afternoon, setAfternoon] = useState(false);

  const weekend = date ? isWeekend(date) : false;
  // Until a date is picked, show this month's rate.
  const seasonMonth = date ? Number(date.split("-")[1]) : currentMonthKst();
  const seasonMonths = parseSeasonMonths(peakSeasonLabel);
  const isPeakSeason = Boolean(
    seasonMonths && peakSeasonPrice && isMonthInSeason(seasonMonth, seasonMonths)
  );

  const midMonths = parseSeasonMonths(midSeasonLabel);
  const isMidSeason = Boolean(
    !isPeakSeason &&
      midMonths &&
      midSeasonPrice &&
      isMonthInSeason(seasonMonth, midMonths)
  );

  const monthRate = monthRateFor(slug, seasonMonth);
  const seasonRegularPrice = monthRate
    ? weekend
      ? monthRate.weekend
      : monthRate.weekday
    : isPeakSeason
    ? weekend && peakSeasonWeekendPrice
      ? peakSeasonWeekendPrice
      : peakSeasonPrice!
    : isMidSeason
      ? weekend && midSeasonWeekendPrice
        ? midSeasonWeekendPrice
        : midSeasonPrice!
      : weekend && weekendPrice
        ? weekendPrice
        : price;
  const seasonRegularPriceUsd = monthRate
    ? weekend
      ? monthRate.weekendUsd
      : monthRate.weekdayUsd
    : isPeakSeason
    ? weekend && peakSeasonWeekendPriceUsd
      ? peakSeasonWeekendPriceUsd
      : peakSeasonPriceUsd
    : isMidSeason
      ? weekend && midSeasonWeekendPriceUsd
        ? midSeasonWeekendPriceUsd
        : midSeasonPriceUsd
      : weekend && weekendPriceUsd
        ? weekendPriceUsd
        : priceUsd;
  const lastMinuteRates = (slug && LAST_MINUTE_RATES[slug]) || [];
  const season = isPeakSeason ? peakSeasonLabel : isMidSeason ? midSeasonLabel : undefined;
  const lastMinute =
    date && daysUntil(date) <= LAST_MINUTE_DAYS
      ? monthRate
        ? {
            season: `${monthRate.month}월`,
            weekday: monthRate.lastMinuteWeekday,
            weekdayUsd: monthRate.lastMinuteWeekdayUsd,
            weekend: monthRate.lastMinuteWeekend,
            weekendUsd: monthRate.lastMinuteWeekendUsd,
          }
        : lastMinuteRates.find((r) => r.season === season)
      : undefined;
  const regularUnitPrice = lastMinute
    ? weekend
      ? lastMinute.weekend
      : lastMinute.weekday
    : seasonRegularPrice;
  const regularUnitPriceUsd = lastMinute
    ? weekend
      ? lastMinute.weekendUsd
      : lastMinute.weekdayUsd
    : seasonRegularPriceUsd;
  const dayIndex = date
    ? (() => {
        const [y, m, d] = date.split("-").map(Number);
        return new Date(y, m - 1, d).getDay();
      })()
    : null;
  const monthNumber = date ? Number(date.split("-")[1]) : null;
  const rateApplies = (r: GolfSpecialRate) => {
    if (r.showOnly || dayIndex === null || monthNumber === null) return false;
    if (r.afternoon && !afternoon) return false;
    if (r.days && !r.days.includes(dayIndex)) return false;
    if (r.months) {
      const window = parseSeasonMonths(r.months);
      if (!window || !isMonthInSeason(monthNumber, window)) return false;
    }
    return true;
  };
  const specialRate = (specialRates ?? [])
    .filter(rateApplies)
    .sort((a, b) => a.price - b.price)[0];
  const useSpecial = Boolean(specialRate && specialRate.price < regularUnitPrice);
  const unitPrice = useSpecial ? specialRate!.price : regularUnitPrice;
  const unitPriceUsd = useSpecial ? specialRate!.priceUsd : regularUnitPriceUsd;
  const hasAfternoonRate = (specialRates ?? []).some((r) => r.afternoon && !r.showOnly);
  const hasWeekendRate = Boolean(
    isPeakSeason
      ? peakSeasonWeekendPrice && peakSeasonWeekendPrice !== peakSeasonPrice
      : isMidSeason
        ? midSeasonWeekendPrice && midSeasonWeekendPrice !== midSeasonPrice
        : weekendPrice && weekendPrice !== price
  );
  const hasPeakSeason = Boolean(seasonMonths && peakSeasonPrice);
  const hasMidSeason = Boolean(midMonths && midSeasonPrice);
  const monthRates = (slug && MONTH_RATES[slug]) || [];
  const seasonal = hasPeakSeason || hasMidSeason || monthRates.length > 0;
  const baseLabel = seasonal
    ? (slug && offSeasonLabel({ slug, peakSeasonLabel, midSeasonLabel })) || "그 외 기간"
    : "연중";
  const rateRows: RateRow[] =
    seasonal || (weekendPrice && weekendPrice !== price)
      ? [
          {
            label: baseLabel,
            weekday: price,
            weekdayUsd: priceUsd,
            weekend: weekendPrice ?? price,
            weekendUsd: weekendPriceUsd ?? priceUsd,
          },
        ]
      : [];
  if (hasMidSeason) {
    rateRows.push({
      label: midSeasonLabel!,
      weekday: midSeasonPrice!,
      weekdayUsd: midSeasonPriceUsd,
      weekend: midSeasonWeekendPrice ?? midSeasonPrice!,
      weekendUsd: midSeasonWeekendPriceUsd ?? midSeasonPriceUsd,
    });
  }
  if (hasPeakSeason) {
    rateRows.push({
      label: peakSeasonLabel!,
      weekday: peakSeasonPrice!,
      weekdayUsd: peakSeasonPriceUsd,
      weekend: peakSeasonWeekendPrice ?? peakSeasonPrice!,
      weekendUsd: peakSeasonWeekendPriceUsd ?? peakSeasonPriceUsd,
    });
  }
  for (const r of monthRates) rateRows.push({ ...r, label: `${r.month}월` });
  // List from October, when the golf season starts.
  const seasonOrder = (label: string) => ((parseSeasonMonths(label)?.[0] ?? 9) + 2) % 12;
  rateRows.sort((a, b) => seasonOrder(a.label) - seasonOrder(b.label));
  const lastMinuteRows: RateRow[] = [
    ...lastMinuteRates.map((r) => ({ ...r, label: r.season })),
    ...monthRates
      .filter((r) => r.lastMinuteWeekday !== r.weekday || r.lastMinuteWeekend !== r.weekend)
      .map((r) => ({
        label: `${r.month}월`,
        weekday: r.lastMinuteWeekday,
        weekdayUsd: r.lastMinuteWeekdayUsd,
        weekend: r.lastMinuteWeekend,
        weekendUsd: r.lastMinuteWeekendUsd,
      })),
  ];
  const otherSeasonLabels = [
    hasMidSeason ? midSeasonLabel : null,
    hasPeakSeason ? peakSeasonLabel : null,
  ].filter(Boolean);
  const rateNote = useSpecial
    ? `${specialRate!.label} 요금이 적용돼요`
    : !date
    ? hasPeakSeason || hasMidSeason
      ? `이번 달${hasWeekendRate ? " 평일" : ""} 요금이에요. 날짜를 고르면 그날 요금으로 바뀌어요`
      : null
    : lastMinute
      ? `${LAST_MINUTE_DAYS}일 이내 예약(${lastMinute.season} ${weekend ? "주말" : "평일"}) 요금이 적용돼요`
    : isPeakSeason
      ? `성수기(${peakSeasonLabel})${hasWeekendRate ? ` ${weekend ? "주말" : "평일"}` : ""} 요금이 적용돼요`
      : isMidSeason
        ? `${midSeasonLabel}${hasWeekendRate ? ` ${weekend ? "주말" : "평일"}` : ""} 요금이 적용돼요`
        : hasWeekendRate
          ? `${weekend ? "주말(토·일)" : "평일"} 요금이 적용돼요`
          : hasPeakSeason || hasMidSeason
            ? `${otherSeasonLabels.join(", ")} 외에는 지금 요금이 적용돼요`
            : null;

  // A lone golfer has no cart to split, so the surcharge only kicks in once a
  // group of 3+ can't divide evenly into 2-seat carts.
  const needsOddCart = guests >= 3 && guests % 2 !== 0;
  const oddFee = weekend && oddHeadcountCartFeeWeekend ? oddHeadcountCartFeeWeekend : oddHeadcountCartFee;
  const oddFeeUsd =
    weekend && oddHeadcountCartFeeWeekendUsd ? oddHeadcountCartFeeWeekendUsd : oddHeadcountCartFeeUsd;
  const cartSurcharge = needsOddCart && oddFee ? oddFee : 0;
  const cartSurchargeUsd = needsOddCart && oddFeeUsd ? oddFeeUsd : 0;

  const total = unitPrice * guests + cartSurcharge;
  const totalUsd = unitPriceUsd !== undefined ? unitPriceUsd * guests + cartSurchargeUsd : undefined;

  const decrement = () => setGuests((g) => Math.max(1, g - 1));
  const increment = () => setGuests((g) => Math.min(maxGuests, g + 1));

  const bookingHref = `/consultation?${new URLSearchParams({
    items: `${itemName} - ${date ? `${formatDateKorean(date)} · ` : ""}${guests}인 - ${formatPrice(total)}${
      totalUsd !== undefined ? ` (${formatPriceUsd(totalUsd)})` : ""
    }`,
    ...(date ? { travelDate: date } : {}),
  }).toString()}`;

  const stepper = (
    <div className={`flex items-center ${compact ? "gap-1.5" : "gap-3"}`}>
      <button
        type="button"
        onClick={decrement}
        disabled={guests === 1}
        aria-label="인원 감소"
        className={`flex items-center justify-center rounded-full border border-border transition-colors hover:border-forest disabled:opacity-40 disabled:hover:border-border ${
          compact ? "h-6 w-6" : "h-8 w-8"
        }`}
      >
        <Minus size={compact ? 12 : 15} strokeWidth={2} />
      </button>
      <span
        className={`text-center font-semibold tabular-nums text-text ${
          compact ? "w-4 text-[13px]" : "w-5 text-[15px]"
        }`}
      >
        {guests}
      </span>
      <button
        type="button"
        onClick={increment}
        disabled={guests === maxGuests}
        aria-label="인원 증가"
        className={`flex items-center justify-center rounded-full border border-border transition-colors hover:border-forest disabled:opacity-40 disabled:hover:border-border ${
          compact ? "h-6 w-6" : "h-8 w-8"
        }`}
      >
        <Plus size={compact ? 12 : 15} strokeWidth={2} />
      </button>
    </div>
  );

  const afternoonToggle = hasAfternoonRate ? (
    <label
      className={`flex cursor-pointer items-center gap-1.5 text-text-soft ${
        compact ? "mt-1 text-[10.5px]" : "mt-3 text-[12.5px]"
      }`}
    >
      <input
        type="checkbox"
        checked={afternoon}
        onChange={(e) => setAfternoon(e.target.checked)}
        className="h-3.5 w-3.5 accent-forest"
      />
      오후 특가 티타임 (13:30 이후)
    </label>
  ) : null;

  const dateField = (
    <label className="block">
      <span className={`mb-1 block text-text-soft ${compact ? "text-[10.5px]" : "text-[12.5px] font-medium"}`}>
        라운딩 날짜
      </span>
      <input
        type="date"
        min={todayISO()}
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className={`w-full rounded-sm border border-border text-text outline-none focus:border-forest ${
          compact ? "px-2 py-1.5 text-[12.5px]" : "px-3 py-2.5 text-[14px]"
        }`}
      />
    </label>
  );

  if (compact) {
    return (
      <>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="w-28 flex-shrink-0">{dateField}</div>
            <div className="ml-auto">{stepper}</div>
          </div>
          {afternoonToggle}
          <p className="mt-1 flex items-baseline gap-1 text-[16px] font-semibold text-forest">
            <span className="tabular-nums">{formatPrice(total)}</span>
            <span className="text-[10.5px] font-normal text-text-soft">1인기준</span>
          </p>
          {date && (hasWeekendRate || isPeakSeason || isMidSeason || useSpecial) ? (
            <p className="text-[10px] text-text-soft">
              {useSpecial ? "특별가" : lastMinute ? "3일 이내 예약가" : isPeakSeason ? "성수기가" : isMidSeason ? "시즌가" : weekend ? "주말가" : "평일가"} {formatPrice(unitPrice)} × {guests}인
            </p>
          ) : null}
          {cartSurcharge > 0 ? (
            <p className="text-[10px] text-text-soft">홀수 인원 카트비 +{formatPrice(cartSurcharge)}</p>
          ) : null}
        </div>
        <Button href={bookingHref} variant="primary" className="flex-shrink-0">
          예약하기
        </Button>
      </>
    );
  }

  return (
    <>
      <div>
        <p className="text-[13px] text-text-soft">그린피</p>

        <div className="mt-3">{dateField}</div>

        {afternoonToggle}

        {rateNote ? <p className="mt-1.5 text-[12px] text-text-soft">{rateNote}</p> : null}

        <div className="mt-3 flex items-center gap-3">
          <span className="text-[13px] text-text-soft">인원</span>
          {stepper}
        </div>

        <p className="mt-3 flex items-baseline gap-1.5 text-[22px] font-semibold text-forest">
          <span className="tabular-nums">{formatPrice(total)}</span>
          <span className="text-[12px] font-normal text-text-soft">1인기준</span>
        </p>
        {guests > 1 ? (
          <p className="mt-0.5 text-[12px] text-text-soft">
            <span className="tabular-nums">{formatPrice(unitPrice)}</span> × {guests}인
          </p>
        ) : null}
        {cartSurcharge > 0 ? (
          <p className="mt-0.5 text-[12px] text-text-soft">
            홀수 인원 카트비 +<span className="tabular-nums">{formatPrice(cartSurcharge)}</span>
          </p>
        ) : null}
        {totalUsd !== undefined ? (
          <p className="mt-0.5 text-[13px] text-text-soft">
            <span className="tabular-nums">{formatPriceUsd(totalUsd)}</span>
          </p>
        ) : null}
      </div>
      <Button href={bookingHref} variant="primary" className="mt-5 w-full">
        예약하기
      </Button>
      <Button href={bookingHref} variant="ghost" className="mt-2.5 w-full">
        1:1 여행상담
      </Button>
      <div className="mt-5">
        <RateTable rows={rateRows} />
        {(specialRates ?? []).map((r) => (
          <p key={r.label + (r.months ?? "")} className="mt-0.5 text-[11.5px] text-text-soft">
            {r.label}
            {r.months ? ` ${r.months}` : ""} {formatPrice(r.price)}
            {r.priceUsd ? ` (${formatPriceUsd(r.priceUsd)})` : ""}
          </p>
        ))}
        {lastMinuteRows.length > 0 ? (
          <RateTable title={`${LAST_MINUTE_DAYS}일 이내 예약`} rows={lastMinuteRows} />
        ) : null}
      </div>
    </>
  );
}
