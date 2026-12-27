import Link from "next/link";
import KakaoContactButton from "@/components/layout/KakaoContactButton";

/** Mid-article prompt that opens the consultation form with the needed details laid out. */
export default function GuideQuoteBox({ title }: { title: string }) {
  const golf = title.includes("골프");
  const params = new URLSearchParams({
    quote: golf ? "golf" : "travel",
    from: title.split(/[,|]/)[0].trim(),
  });

  return (
    <aside className="rounded-xl border border-gold/50 bg-ivory p-5 md:p-6">
      <p className="text-[16.5px] font-semibold leading-snug text-forest">
        {golf ? "내 일정이면 골프 비용이 얼마일까요?" : "내 일정에 맞는 라오스 여행이 궁금하세요?"}
      </p>
      <p className="mt-1.5 text-[14px] leading-relaxed text-text-soft">
        날짜와 인원만 알려 주시면 일정과 견적을 보내드려요. 회원가입은 필요 없어요.
      </p>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <Link
          href={`/consultation?${params.toString()}`}
          className="inline-flex items-center justify-center rounded-sm bg-forest px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-forest-light"
        >
          무료 견적 받기
        </Link>
        <KakaoContactButton className="inline-flex items-center justify-center rounded-sm border border-forest/25 px-6 py-3 text-[15px] font-medium text-forest transition-colors hover:bg-forest/5">
          카카오톡으로 묻기
        </KakaoContactButton>
      </div>
    </aside>
  );
}
