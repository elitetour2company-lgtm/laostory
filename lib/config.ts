export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "라오스토리";
export const SITE_NAME_EN = process.env.NEXT_PUBLIC_SITE_NAME_EN ?? "LAOSTORY";
export const SITE_DESCRIPTION =
  "라오스 현지 전문 여행사. 자유여행, 풀빌라, 골프, 투어, 차량까지 한국인 맞춤 라오스 여행을 준비합니다.";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://laostorytour.com";

export const CONTACT = {
  kakaoId: process.env.NEXT_PUBLIC_KAKAO_ID ?? "laostorytour",
  // 카카오톡 "친구 추가 > QR코드" 화면을 캡처해 public/images 에 넣은 뒤 경로를 적는다 (예: "/images/kakao-qr.png").
  kakaoQr: process.env.NEXT_PUBLIC_KAKAO_QR ?? "/images/kakao-qr.png",
  // 위 QR코드가 가리키는 친구 추가 주소. 휴대폰에서는 누르면 카카오톡 친구 추가 화면이 열린다.
  kakaoQrLink: process.env.NEXT_PUBLIC_KAKAO_QR_LINK ?? "https://qr.kakao.com/talk/c8oorc_DyshUYfobwgohFzArXYI-",
  blogUrl: process.env.NEXT_PUBLIC_BLOG_URL ?? "https://blog.naver.com/laostorytour",
  telegramUrl: process.env.NEXT_PUBLIC_TELEGRAM_URL ?? "#",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "https://www.instagram.com/laostorytour_laos",
  threadsUrl: process.env.NEXT_PUBLIC_THREADS_URL ?? "https://www.threads.com/@laostorytour_laos",
  facebookUrl: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "#",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "010-5434-8281",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "laostorytour@naver.com",
};

export const BUSINESS = {
  name: "LAOS GOLF GOOD TOUR SOLE CO., LTD.",
  representative: "Bang Thipphachom Anoulack",
  registrationNumber: "01B-0010428",
  tourismLicense: "13/26 ອທ.ນວ",
  address: "Ban Haynamngern, Xaythany District, Vientiane Capital, Laos",
};
