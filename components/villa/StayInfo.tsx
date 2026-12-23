import type { StayDetail } from "@/data/stays";
import { formatPrice, formatPriceUsd } from "@/lib/format";

// Same rate Blue Tour uses (82,800원 = $60).
const KRW_PER_USD = 1380;

const heading = "text-[18px] font-semibold text-forest md:text-[20px]";
const list = "mt-4 space-y-2 text-[13.5px] leading-relaxed text-text";

export default function StayInfo({ detail, lowSeason }: { detail: StayDetail; lowSeason?: { from: number; to: number } }) {
  const sections = [
    { title: "이용 안내", items: [`체크인 ${detail.checkIn} / 체크아웃 ${detail.checkOut}`, ...detail.notes] },
    { title: "취소·환불 규정", items: detail.refund },
  ];

  return (
    <>
      <div className="mt-10">
        <h2 className={heading}>객실·요금 (1박)</h2>
        <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-white">
          {detail.rooms.map((room) => (
            <li key={`${room.name}-${room.guests}`} className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-[13.5px] text-text">
                {room.name} <span className="text-text-soft">· {room.guests}</span>
              </span>
              <span className="flex flex-shrink-0 flex-col items-end">
                <span className="text-[14.5px] font-semibold text-forest">{formatPrice(room.price)}</span>
                <span className="text-[11.5px] text-text-soft">{formatPriceUsd(Math.round(room.price / KRW_PER_USD))}</span>
                {lowSeason && room.lowPrice ? (
                  <span className="mt-0.5 text-[12px] font-medium text-forest">
                    {lowSeason.from}~{lowSeason.to}월 {formatPrice(room.lowPrice)} ({formatPriceUsd(Math.round(room.lowPrice / KRW_PER_USD))})
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13.5px] text-text">포함: {detail.included.join(", ")}</p>
        <p className="mt-1 text-[13.5px] text-text-soft">불포함: {detail.excluded.join(", ")}</p>
      </div>
      {sections.map((section) => (
        <div key={section.title} className="mt-10">
          <h2 className={heading}>{section.title}</h2>
          <ul className={list}>
            {section.items.map((item) => (
              <li key={item}>· {item}</li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
