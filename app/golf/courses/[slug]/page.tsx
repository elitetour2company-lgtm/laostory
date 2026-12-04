import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { COURSE_GUIDE_LINKS, GOLF_GUIDE_LINKS } from "@/lib/golf-guide-links";
import { golfCourseFaq } from "@/lib/golf-faq";
import { MapPin, Check, X as XIcon } from "lucide-react";
import Container from "@/components/ui/Container";
import DetailHeading from "@/components/ui/DetailHeading";
import { buildPhotos } from "@/lib/photos";
import PhotoGallery from "@/components/ui/PhotoGallery";
import BookingProcess from "@/components/ui/BookingProcess";
import TravelNotices from "@/components/ui/TravelNotices";
import WishlistButton from "@/components/ui/WishlistButton";
import ShareButton from "@/components/ui/ShareButton";
import LocationMap from "@/components/ui/LocationMap";
import GolfPriceCalculator from "@/components/golf/GolfPriceCalculator";
import { getGolfCourseBySlug, getGolfCourseSlugs } from "@/lib/data/golf";
import { getReviewsForProduct } from "@/lib/data/reviews";
import { getImage } from "@/data/images";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbSchema, productSchema, faqSchema } from "@/lib/seo/schema";
import { currentGolfPrice } from "@/lib/golf-season";
import { metaDescription } from "@/lib/seo/meta";
import ReviewSection from "@/components/reviews/ReviewSection";

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getGolfCourseSlugs();
  return slugs.map((slug) => ({ slug }));
}

const SEARCH_TITLES: Record<string, string> = {
  "longbien-cc": "라오스 비엔티안 롱비엔CC 골프장 예약 | 18홀 그린피·캐디·카트 포함 요금",
  "lakeview-cc": "라오스 비엔티안 레이크뷰CC 골프장 예약 | 18홀 그린피·캐디·카트 포함 요금",
  "booyoung-cc": "라오스 비엔티안 부영CC 골프장 예약 | 18홀 그린피·캐디·카트 포함 요금",
  "mekong-cc": "라오스 비엔티안 메콩CC 골프장 예약 | 18홀 그린피·캐디·카트 포함 요금",
  "lao-cc": "라오스 비엔티안 라오CC 골프장 예약 | 18홀 그린피·캐디 포함 요금",
  "asia-club-vangvieng": "라오스 방비엥 아시아클럽 골프장 예약 | 요금·코스 정보",
  "luang-prabang-golf-club": "라오스 루앙프라방 골프클럽 예약 | 18홀 요금·코스 정보",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getGolfCourseBySlug(slug);
  if (!course) return {};
  const image = getImage(course.image);
  return {
    title: SEARCH_TITLES[course.slug] ?? course.name,
    description: metaDescription(course.description),
    openGraph: {
      title: SEARCH_TITLES[course.slug] ?? course.name,
      description: metaDescription(course.description),
      images: [image ?? "/images/vangvieng-hero.jpg"],
      locale: "ko_KR",
      type: "website",
    },
  };
}

export default async function GolfCourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getGolfCourseBySlug(slug);
  if (!course) notFound();

  const reviews = await getReviewsForProduct("golf_course", course.slug);
  const faqItems = golfCourseFaq(course);

  return (
    <div className="pb-24 md:pb-16">
      <JsonLd
        data={breadcrumbSchema([
          { name: "홈", path: "/" },
          { name: "골프", path: "/golf" },
          { name: course.name, path: `/golf/courses/${course.slug}` },
        ])}
      />
      <JsonLd
        data={productSchema({
          name: course.name,
          description: course.description,
          image: getImage(course.image),
          price: currentGolfPrice(course).price,
          path: `/golf/courses/${course.slug}`,
        })}
      />
      {faqItems.length > 0 ? <JsonLd data={faqSchema(faqItems)} /> : null}
      <Container className="grid grid-cols-1 gap-10 pt-24 md:grid-cols-[1fr_340px] md:pt-28">
        <div>
          <PhotoGallery
            variant="mosaic"
            photos={buildPhotos(course.image, course.gallery, course.name)}
          />
          <DetailHeading
            className="md:hidden"
            eyebrow={
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} strokeWidth={2} />
                {course.location}
              </span>
            }
            title={course.name}
            actions={
              <>
                <ShareButton title={course.name} />
                <WishlistButton type="golf" slug={course.slug} />
              </>
            }
          />

          <div className="mt-6 grid grid-cols-2 gap-3 border-b border-border pb-8 sm:grid-cols-4">
            <div className="rounded-lg bg-ivory p-4">
              <p className="text-[20px] font-semibold text-forest">{course.holes}</p>
              <p className="mt-0.5 text-[12px] text-text-soft">홀 수</p>
            </div>
            <div className="rounded-lg bg-ivory p-4">
              <p className="text-[20px] font-semibold text-forest">
                Par {course.par}
                {course.yardage ? (
                  <span className="text-[13px] font-normal text-text-soft">
                    {" "}
                    · {course.yardage.toLocaleString()}yd
                  </span>
                ) : null}
              </p>
              <p className="mt-0.5 text-[12px] text-text-soft">코스 규모</p>
            </div>
            <div className="rounded-lg bg-ivory p-4">
              <p className="text-[20px] font-semibold text-forest">{course.difficulty}</p>
              <p className="mt-0.5 text-[12px] text-text-soft">난이도</p>
            </div>
            {course.locationNote ? (
              <div className="rounded-lg bg-ivory p-4">
                <p className="text-[14px] font-semibold leading-snug text-forest">
                  {course.locationNote}
                </p>
                <p className="mt-0.5 text-[12px] text-text-soft">위치</p>
              </div>
            ) : null}
          </div>

          <LocationMap query={`${course.name} 골프장, ${course.location}, 라오스`} />

          <p className="mt-6 text-[15px] leading-relaxed text-text md:text-base">
            {course.description}
          </p>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div>
              <h3 className="text-[15px] font-semibold text-forest">포함사항</h3>
              <ul className="mt-3 space-y-2.5">
                <li className="flex items-center gap-2 text-[13.5px] text-text">
                  {course.includesCart ? (
                    <Check size={15} strokeWidth={2} className="flex-shrink-0 text-forest" />
                  ) : (
                    <XIcon size={15} strokeWidth={2} className="flex-shrink-0 text-text-soft/60" />
                  )}
                  카트
                </li>
                <li className="flex items-center gap-2 text-[13.5px] text-text">
                  {course.includesCaddie ? (
                    <Check size={15} strokeWidth={2} className="flex-shrink-0 text-forest" />
                  ) : (
                    <XIcon size={15} strokeWidth={2} className="flex-shrink-0 text-text-soft/60" />
                  )}
                  캐디
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-forest">부대시설</h3>
              <ul className="mt-3 space-y-2.5">
                {course.facilities.map((facility) => (
                  <li
                    key={facility}
                    className="flex items-center gap-2 text-[13.5px] text-text"
                  >
                    <Check size={15} strokeWidth={2} className="flex-shrink-0 text-forest" />
                    {facility}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {(course.extraFees && course.extraFees.length > 0) || course.oddHeadcountCartFeeUsd ? (
            <div className="mt-8 rounded-lg bg-ivory p-5">
              <h3 className="text-[15px] font-semibold text-forest">불포함 · 현장 지불 비용</h3>
              <ul className="mt-3 space-y-2">
                {(course.extraFees ?? []).map((fee) => (
                  <li key={fee.label} className="flex gap-3 text-[13.5px] text-text">
                    <span className="w-24 flex-shrink-0 text-text-soft">{fee.label}</span>
                    <span>{fee.value}</span>
                  </li>
                ))}
                {course.oddHeadcountCartFeeUsd ? (
                  <li className="flex gap-3 text-[13.5px] text-text">
                    <span className="w-24 flex-shrink-0 text-text-soft">홀수 인원 카트</span>
                    <span>
                      조가 홀수 인원이면 카트 1대 추가 {course.oddHeadcountCartFeeUsd}달러
                      {course.oddHeadcountCartFeeWeekendUsd &&
                      course.oddHeadcountCartFeeWeekendUsd !== course.oddHeadcountCartFeeUsd
                        ? ` (주말 ${course.oddHeadcountCartFeeWeekendUsd}달러)`
                        : ""}
                    </span>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}

          {faqItems.length > 0 ? (
            <div className="mt-10">
              <h2 className="text-[18px] font-semibold text-forest">
                {course.name} 자주 묻는 질문
              </h2>
              <div className="mt-4 space-y-3">
                {faqItems.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-xl border border-border bg-white px-5 py-4"
                  >
                    <summary className="cursor-pointer list-none text-[14.5px] font-semibold leading-snug text-text">
                      <span className="mr-2 text-gold">Q.</span>
                      {item.q}
                    </summary>
                    <p className="mt-3 text-[14px] leading-relaxed text-text-soft">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ) : null}

          <TravelNotices type="golf" />

          <div className="mt-10">
            <BookingProcess />
          </div>

          <div className="mt-10 border-t border-border pt-6">
            <p className="text-[12px] font-medium text-text-soft">함께 보면 좋아요</p>
            <div className="mt-2.5 flex flex-col gap-2">
              {[COURSE_GUIDE_LINKS[course.slug], ...GOLF_GUIDE_LINKS].filter(Boolean).map((g) => (
                <Link
                  key={g.href}
                  href={g.href}
                  className="text-[13px] font-medium text-forest underline underline-offset-2"
                >
                  {g.label} →
                </Link>
              ))}
              <Link
                href="/golf"
                className="text-[13px] font-medium text-forest underline underline-offset-2"
              >
                골프 패키지 전체보기 →
              </Link>
              <Link
                href="/transport"
                className="text-[13px] font-medium text-forest underline underline-offset-2"
              >
                차량·픽업 예약하기 →
              </Link>
              <Link
                href="/guide/faq"
                className="text-[13px] font-medium text-forest underline underline-offset-2"
              >
                자주 묻는 질문 보기 →
              </Link>
            </div>
          </div>

          <ReviewSection
            productType="golf_course"
            productSlug={course.slug}
            productName={course.name}
            initialReviews={reviews}
            categoryCode="GOLF"
            destination={course.location}
          />
        </div>

        <aside className="hidden h-fit rounded-xl border border-border bg-white p-6 md:sticky md:top-28 md:block">
          <DetailHeading
            compact
            eyebrow={
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={13} strokeWidth={2} />
                {course.location}
              </span>
            }
            title={course.name}
            chips={[
              `${course.holes}홀`,
              `난이도 ${course.difficulty}`,
              course.includesCart ? "카트 포함" : "카트 없음",
              course.includesCaddie ? "캐디 포함" : "캐디 별도",
            ]}
            actions={
              <>
                <ShareButton title={course.name} />
                <WishlistButton type="golf" slug={course.slug} />
              </>
            }
          />
          <GolfPriceCalculator
            itemName={course.name}
            slug={course.slug}
            price={course.price}
            priceUsd={course.priceUsd}
            weekendPrice={course.weekendPrice}
            weekendPriceUsd={course.weekendPriceUsd}
            peakSeasonLabel={course.peakSeasonLabel}
            peakSeasonPrice={course.peakSeasonPrice}
            peakSeasonPriceUsd={course.peakSeasonPriceUsd}
            peakSeasonWeekendPrice={course.peakSeasonWeekendPrice}
            peakSeasonWeekendPriceUsd={course.peakSeasonWeekendPriceUsd}
            midSeasonLabel={course.midSeasonLabel}
            midSeasonPrice={course.midSeasonPrice}
            midSeasonPriceUsd={course.midSeasonPriceUsd}
            midSeasonWeekendPrice={course.midSeasonWeekendPrice}
            midSeasonWeekendPriceUsd={course.midSeasonWeekendPriceUsd}
            specialRates={course.specialRates}
            oddHeadcountCartFee={course.oddHeadcountCartFee}
            oddHeadcountCartFeeUsd={course.oddHeadcountCartFeeUsd}
            oddHeadcountCartFeeWeekend={course.oddHeadcountCartFeeWeekend}
            oddHeadcountCartFeeWeekendUsd={course.oddHeadcountCartFeeWeekendUsd}
          />
        </aside>
      </Container>

      <div className="fixed inset-x-0 bottom-16 z-40 border-t border-border bg-white/95 p-4 backdrop-blur-sm md:hidden">
        <div className="flex items-center justify-between gap-4">
          <GolfPriceCalculator
            compact
            itemName={course.name}
            slug={course.slug}
            price={course.price}
            priceUsd={course.priceUsd}
            weekendPrice={course.weekendPrice}
            weekendPriceUsd={course.weekendPriceUsd}
            peakSeasonLabel={course.peakSeasonLabel}
            peakSeasonPrice={course.peakSeasonPrice}
            peakSeasonPriceUsd={course.peakSeasonPriceUsd}
            peakSeasonWeekendPrice={course.peakSeasonWeekendPrice}
            peakSeasonWeekendPriceUsd={course.peakSeasonWeekendPriceUsd}
            midSeasonLabel={course.midSeasonLabel}
            midSeasonPrice={course.midSeasonPrice}
            midSeasonPriceUsd={course.midSeasonPriceUsd}
            midSeasonWeekendPrice={course.midSeasonWeekendPrice}
            midSeasonWeekendPriceUsd={course.midSeasonWeekendPriceUsd}
            specialRates={course.specialRates}
            oddHeadcountCartFee={course.oddHeadcountCartFee}
            oddHeadcountCartFeeUsd={course.oddHeadcountCartFeeUsd}
            oddHeadcountCartFeeWeekend={course.oddHeadcountCartFeeWeekend}
            oddHeadcountCartFeeWeekendUsd={course.oddHeadcountCartFeeWeekendUsd}
          />
        </div>
      </div>
    </div>
  );
}
