import Link from "next/link";
import { HelpCircle } from "lucide-react";

export type WorryQA = { q: string; a: string; link?: { href: string; label: string } };

/**
 * Common worries golf customers raise before booking, answered the way LaoStory actually runs trips.
 * Facts here come from the owner (massage ~7 USD/hour, schedule adjustable on site, driver handles moves).
 * VVIP includes meals/massage/tips, so its answers differ.
 */
export function golfWorryQAs(isVvip: boolean): WorryQA[] {
  return [
    isVvip
      ? {
          q: "마사지는 어떻게 받나요?",
          a: "VVIP 상품은 마사지가 포함되어 있습니다. 받고 싶은 날과 시간을 말씀해 주시면 예약하고 기사님이 모셔다드립니다.",
          link: { href: "/guide/vientiane-massage-after-golf-guide-2027", label: "비엔티안 마사지 가이드" },
        }
      : {
          q: "마사지 값을 비싸게 받지 않나요?",
          a: "마사지는 숍 가격 그대로 현지에서 직접 내시면 됩니다. 비엔티안은 1시간 1인 7달러 정도입니다. 받고 싶은 날 말씀해 주시면 예약하고 기사님이 모셔다드립니다.",
          link: { href: "/guide/vientiane-massage-after-golf-guide-2027", label: "비엔티안 마사지 가격·추천 숍 보기" },
        },
    isVvip
      ? {
          q: "정해진 식당에서만 먹나요?",
          a: "VVIP 상품은 식사가 포함되어 있고, 드시고 싶은 메뉴가 있으면 말씀해 주세요. 한식, 현지식 중 원하시는 곳으로 맞춰 드립니다.",
        }
      : {
          q: "패키지 식당에서만 먹어야 하나요?",
          a: "아닙니다. 식사는 포함되어 있지 않아 드시고 싶은 곳에서 자유롭게 드시면 됩니다. 원하시는 메뉴를 말씀해 주시면 맛집을 알려 드리고 기사님이 모셔다드립니다.",
        },
    isVvip
      ? {
          q: "한국인 가이드가 함께하나요?",
          a: "네. VVIP 상품은 한국인 전담 가이드가 포함되어 일정 내내 함께합니다. 이동은 전용 차량과 기사님이 맡습니다.",
        }
      : {
          q: "가이드 없이 다녀도 괜찮을까요?",
          a: "전용 차량 기사님이 공항 미팅부터 호텔 체크인, 골프장, 식당, 마사지 이동까지 함께합니다. 한국인 가이드가 필요하시면 상담 때 말씀해 주세요.",
        },
    {
      q: "현지에서 말이 안 통하면 어떡하죠?",
      a: "예약부터 여행 중 문의까지 모두 한국어 카카오톡으로 상담합니다. 여행 중 문제가 생겨도 라오스 현지에서 바로 도와드립니다.",
    },
    {
      q: "현지에서 일정을 바꿀 수 있나요?",
      a: "네. 일정은 현지에서 스케줄 조정이 가능합니다. 오늘은 쉬고 싶다, 관광을 하나 더 넣고 싶다 하시면 맞춰 드립니다. 다만 골프장은 미리 부킹하기 때문에 라운딩 날짜는 출발 전에 확정합니다.",
    },
    {
      q: "현장에서 따로 내는 돈은 뭐가 있나요?",
      a: isVvip
        ? "VVIP 상품은 캐디팁과 식사, 마사지까지 포함되어 현지에서 따로 내실 돈이 거의 없습니다. 개인 쇼핑과 음료 정도만 준비하시면 됩니다."
        : "캐디팁(18홀 15달러, 롱비엔CC 16달러 정도)과 식사, 마사지처럼 원하실 때 쓰시는 비용입니다. 인원이 홀수이면 골프장별로 카트 추가요금이 있을 수 있습니다.",
      link: { href: "/guide/laos-golf-trip-cost-breakdown-guide-2026", label: "라오스 골프 비용 항목별 정리" },
    },
  ];
}

export default function GolfWorryQA({ items }: { items: WorryQA[] }) {
  return (
    <div className="mt-10">
      <h2 className="flex items-center gap-2 text-[16px] font-semibold text-forest md:text-[17px]">
        <HelpCircle size={18} strokeWidth={1.75} />
        라오스 골프, 이런 게 걱정되셨나요?
      </h2>
      <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-white">
        {items.map((item) => (
          <div key={item.q} className="p-5">
            <p className="text-[14px] font-semibold text-text">Q. {item.q}</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-text-soft">{item.a}</p>
            {item.link ? (
              <Link
                href={item.link.href}
                className="mt-2 inline-block text-[13px] font-medium text-forest underline underline-offset-2"
              >
                {item.link.label} →
              </Link>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
