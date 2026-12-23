import type { Villa } from "@/types";
import photos from "@/data/stay-photos.json";

export type StayDetail = {
  priceNote: string;
  mapQuery: string;
  checkIn: string;
  checkOut: string;
  /** lowPrice applies during the stay's low season (see LOW_SEASONS). */
  rooms: { name: string; guests: string; price: number; lowPrice?: number }[];
  included: string[];
  excluded: string[];
  notes: string[];
  refund: string[];
};

/** Low-season months (inclusive) and the headline price for them; other months use the normal price. */
export const LOW_SEASONS: Record<string, { from: number; to: number; price: number; priceUsd: number }> = {
  "vientiane-poolvilla-9room": { from: 3, to: 9, price: 96600, priceUsd: 70 },
  "vientiane-poolvilla-4room": { from: 4, to: 9, price: 345000, priceUsd: 250 },
  "muongthanh-luxury-vientiane": { from: 4, to: 9, price: 69000, priceUsd: 50 },
  "yooeun-hotel-vientiane": { from: 4, to: 9, price: 69000, priceUsd: 50 },
};

/** The stay with the price that applies on the given date (Laos time, UTC+7). */
export function withSeasonPrice(villa: Villa, now: number = Date.now()): Villa {
  const low = LOW_SEASONS[villa.slug];
  const month = new Date(now + 7 * 60 * 60 * 1000).getUTCMonth() + 1;
  return low && month >= low.from && month <= low.to ? { ...villa, price: low.price, priceUsd: low.priceUsd } : villa;
}

const STANDARD_REFUND = [
  "이용일 42일 전까지 취소: 상품가의 80% 환불",
  "35일 전까지: 60% 환불",
  "28일 전까지: 40% 환불",
  "21일 전부터 당일: 환불 불가",
];

const AMARI_REFUND = ["이용일 11일 전까지 취소: 전액 환불", "10일 전부터 당일: 환불 불가"];

const HOTEL_NOTES = ["예약이 확정되면 바우처를 보내드립니다.", "요금은 날짜와 잔여 객실에 따라 달라질 수 있습니다."];

function hotel(checkIn: string, mapQuery: string, rooms: StayDetail["rooms"]): StayDetail {
  return {
    priceNote: "객실 1박 · 조식 포함",
    mapQuery,
    checkIn,
    checkOut: "12:00",
    rooms,
    included: ["조식"],
    excluded: ["개인 팁"],
    notes: HOTEL_NOTES,
    refund: STANDARD_REFUND,
  };
}

export const STAY_DETAILS: Record<string, StayDetail> = {
  "mangrove-hotel-vientiane": {
    ...hotel("14:00", "Mangrove Hotel Vientiane", [
      { name: "킹 침대 객실", guests: "1~2인", price: 82800 },
      { name: "트윈 침대 객실", guests: "2인", price: 82800 },
    ]),
    refund: ["예약 확정 때 날짜별 취소·환불 규정을 안내해 드립니다."],
  },
  "amari-vientiane": { ...hotel("15:00", "Amari Vientiane", [
    { name: "디럭스 킹", guests: "1인", price: 124200 },
    { name: "디럭스 킹", guests: "2인", price: 131200 },
    { name: "디럭스 트윈", guests: "2인", price: 131100 },
  ]), refund: AMARI_REFUND },
  "muongthanh-luxury-vientiane": hotel("14:00", "Muong Thanh Luxury Vientiane Hotel", [
    { name: "스탠다드", guests: "2인", price: 85600, lowPrice: 69000 },
    { name: "스탠다드 트윈", guests: "2인", price: 85600, lowPrice: 69000 },
  ]),
  "yooeun-hotel-vientiane": hotel("15:00", "Yooeun Hotel Vientiane", [
    { name: "스탠다드", guests: "1인", price: 82800, lowPrice: 69000 },
    { name: "스탠다드", guests: "2인", price: 89800, lowPrice: 76000 },
    { name: "스탠다드 트윈", guests: "2인", price: 89700, lowPrice: 75900 },
  ]),
  "vientiane-poolvilla-4room": {
    priceNote: "한 동 1박 · 최소 2박",
    mapQuery: "Long Vien Golf Club Vientiane",
    checkIn: "14:00",
    checkOut: "12:00",
    rooms: [{ name: "풀빌라 한 동 단독", guests: "최대 8명", price: 483000, lowPrice: 345000 }],
    included: ["세탁 서비스", "생수"],
    excluded: ["조식 (사전 신청)", "개인 팁", "미니바 (현장 정산)"],
    notes: [
      "최소 2박부터 예약됩니다.",
      "3박 이상: 첫날 저녁 비행기로 도착하시면 할인, 그 외에는 레이트 체크아웃",
      "예약 인원 외 출입은 안 되며, 실내는 금연입니다.",
    ],
    refund: ["이용일 8주 전까지: 전액 환불", "6주 전까지: 50% 환불", "5주 전까지: 40% 환불", "이용일 30일 이내: 환불 불가"],
  },
  "vientiane-poolvilla-9room": {
    priceNote: "객실 1개 1박 (1~2인)",
    mapQuery: "Long Vien Golf Club Vientiane",
    checkIn: "14:00",
    checkOut: "12:00",
    rooms: [{ name: "객실 (더블 침대, 총 9실)", guests: "1~2인 · 2인 추가 요금 없음", price: 124200, lowPrice: 96600 }],
    included: ["세탁 서비스", "생수", "매일 청소"],
    excluded: ["조식", "개인 팁", "미니바 (현장 정산)"],
    notes: [
      "야외 바비큐는 전날 요청해 주세요.",
      "3박 이상이고 마지막 날 다음 예약이 없으면 레이트 체크아웃이 가능합니다.",
      "예약 인원 외 출입은 안 되며, 실내는 금연입니다.",
    ],
    refund: ["예약 확정 때 날짜별 취소·환불 규정을 안내해 드립니다.", "한 동을 통째로 잡아 두는 곳이라 날짜를 확정한 뒤 예약해 주세요."],
  },
};

type StayInput = Omit<Villa, "image" | "gallery" | "location">;

function stay(photoKey: keyof typeof photos, input: StayInput): Villa {
  const [image, ...gallery] = photos[photoKey];
  return { ...input, location: "비엔티안", image, gallery };
}

// Listings shipped with the code; published rows in the villas table are shown after these.
export const STAYS: Villa[] = [
  stay("mangrove", {
    slug: "mangrove-hotel-vientiane", name: "맹그로브 호텔 비엔티안 (5성급)", maxGuests: 2, bedrooms: 1, bathrooms: 1, hasPrivatePool: false, price: 82800, priceUsd: 60,
    description: "왓따이 공항에서 차로 약 18분 거리의 5성급 호텔입니다. 수영장과 헬스장, 레스토랑이 있고 양식·중식 조식이 포함됩니다.",
    facilities: ["조식 포함", "수영장", "헬스장", "레스토랑", "무료 와이파이", "주차"], nearby: ["왓따이 공항 약 18분"],
  }),
  stay("amari", {
    slug: "amari-vientiane", name: "아마리 비엔티안 (5성급)", maxGuests: 2, bedrooms: 1, bathrooms: 1, hasPrivatePool: false, price: 124200, priceUsd: 90,
    description: "메콩강 가까이에 있는 5성급 호텔입니다. 야외 수영장과 레스토랑이 있고 조식이 포함됩니다.",
    facilities: ["조식 포함", "야외 수영장", "레스토랑", "킹·트윈 객실"], nearby: ["메콩강"],
  }),
  stay("muongthanh", {
    slug: "muongthanh-luxury-vientiane", name: "무엉탄 럭셔리 비엔티안 (5성급)", maxGuests: 2, bedrooms: 1, bathrooms: 1, hasPrivatePool: false, price: 85600, priceUsd: 62,
    description: "시내 전망이 좋은 319객실 규모의 5성급 호텔입니다. 수영장과 스파, 피트니스를 갖췄고 조식이 포함됩니다.",
    facilities: ["조식 포함", "수영장", "스파·사우나", "피트니스", "레스토랑"], nearby: ["탓루앙 사원", "파투사이", "왓따이 공항 약 15분"],
  }),
  stay("yuwan", {
    slug: "yooeun-hotel-vientiane", name: "유은 호텔 비엔티안", maxGuests: 2, bedrooms: 1, bathrooms: 1, hasPrivatePool: false, price: 82800, priceUsd: 60,
    description: "탓루앙 호수 경제특구에 있는 237객실의 준5성급 신축 호텔입니다. 야외 수영장이 있고 조식이 포함됩니다.",
    facilities: ["조식 포함", "야외 수영장", "레스토랑", "편의점"], nearby: ["탓루앙 호수", "왓따이 공항 약 20분"],
  }),
  stay("villa4", {
    slug: "vientiane-poolvilla-4room", name: "비엔티안 풀빌라 4룸 (2층 독채)", maxGuests: 8, bedrooms: 4, bathrooms: 4, hasPrivatePool: true, price: 483000, priceUsd: 350,
    description: "2026년에 문을 연 2층 독채 풀빌라입니다. 객실 4개 모두 화장실이 딸려 있고 마당의 수영장까지 우리 일행만 씁니다. 롱비엔 골프장까지 차로 약 10분입니다.",
    facilities: ["프라이빗 수영장", "객실 4개·화장실 4개", "주방·식탁", "노래방 기계", "세탁 서비스", "생수 무료"], nearby: ["롱비엔 골프장 차로 약 10분"],
  }),
  stay("villa9", {
    slug: "vientiane-poolvilla-9room", name: "비엔티안 풀빌라 9룸 (20m 수영장)", maxGuests: 18, bedrooms: 9, bathrooms: 0, hasPrivatePool: true, price: 124200, priceUsd: 90,
    description: "롱비엔 골프장 안에 있는 객실 9개의 독채 풀빌라입니다. 20m 수영장과 거실 노래방, 야외 바비큐 공간이 있어 골프 모임에 잘 맞습니다.",
    facilities: ["20m 수영장", "객실 9개·더블 침대", "노래방 기계", "야외 바비큐", "세탁 서비스", "매일 청소·상주 직원"], nearby: ["롱비엔 골프장 안", "시내 차로 약 20분"],
  }),
];
