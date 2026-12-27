import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Check,
  X as XIcon,
  BedDouble,
  UtensilsCrossed,
  MapPin,
  Route,
  MessageCircleQuestion,
  Info,
  MessagesSquare,
} from "lucide-react";
import {
  getItineraryItems,
  getItineraryGuide,
  getItineraryOptions,
  getItineraryTitle,
  getStopPhoto,
  getMovePhoto,
} from "@/lib/itinerary-details";
import { keepNights } from "@/lib/format";
import Container from "@/components/ui/Container";
import CoverImage from "@/components/ui/CoverImage";
import DetailHeading from "@/components/ui/DetailHeading";
import { buildPhotos } from "@/lib/photos";
import PhotoGallery from "@/components/ui/PhotoGallery";
import BookingProcess from "@/components/ui/BookingProcess";
import TravelNotices from "@/components/ui/TravelNotices";
import WishlistButton from "@/components/ui/WishlistButton";
import ShareButton from "@/components/ui/ShareButton";
import Badge from "@/components/ui/Badge";
import GuestPriceCalculator from "@/components/ui/GuestPriceCalculator";
import StatTiles from "@/components/ui/StatTiles";
import GolfWorryQA, { golfWorryQAs } from "@/components/ui/GolfWorryQA";
import { getProductBySlug, getProductSlugs } from "@/lib/data/products";
import { getReviewsForProduct } from "@/lib/data/reviews";
import { getImage } from "@/data/images";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema, productSchema } from "@/lib/seo/schema";
import ReviewSection from "@/components/reviews/ReviewSection";
import { Product } from "@/types";

// Maps a Product's Korean `type` label to the reviews table's category code
// (see CATEGORY_MAP / TYPE_MAP conventions in lib/data/reviews.ts and lib/data/products.ts).
const PRODUCT_TYPE_TO_REVIEW_CATEGORY: Record<
  Product["type"],
  "GOLF" | "POOL_VILLA" | "FREE_TRAVEL" | "PACKAGE_TOUR"
> = {
  자유여행: "FREE_TRAVEL",
  패키지여행: "PACKAGE_TOUR",
  풀빌라: "POOL_VILLA",
  골프: "GOLF",
};

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const image = getImage(product.image);
  return {
    title: product.title,
    description: product.description,
    openGraph: {
      title: product.title,
      description: product.description,
      images: [image ?? "/images/vangvieng-hero.jpg"],
      locale: "ko_KR",
      type: "website",
    },
  };
}

export default async function TravelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const reviews = await getReviewsForProduct("product", product.slug);

  const cityCount = product.destination.split("·").length;
  // Count only meals we actually provide (not "불포함", not airline meals).
  const providedMeals =
    product.itinerary?.flatMap((day) =>
      (day.meals ?? []).filter((m) => !/불포함|기내식/.test(m))
    ) ?? [];
  const totalMeals = providedMeals.length;
  const breakfastOnly = totalMeals > 0 && providedMeals.every((m) => m.startsWith("조식"));
  // Only all-inclusive (VVIP) products promise meals; the others leave meals to the guest.
  const isAllInclusive = product.slug.includes("vvip");

  const productStats: { value: string; label: string }[] = [
    { value: product.duration, label: "일정" },
    { value: `${product.included?.length ?? 0}가지`, label: "포함사항" },
    ...(isAllInclusive && totalMeals > 0 ? [{ value: `${totalMeals}회`, label: breakfastOnly ? "조식 포함" : "식사 포함" }] : []),
    { value: `${cityCount}개`, label: "방문 도시" },
    ...(product.minParticipants ? [{ value: `${product.minParticipants}명`, label: "최소 인원" }] : []),
  ];

  const worryQAs = product.type === "골프" ? golfWorryQAs(product.slug.includes("vvip")) : [];

  return (
    <div className="pb-24 md:pb-16">
      {worryQAs.length ? <JsonLd data={faqSchema(worryQAs.map(({ q, a }) => ({ q, a })))} /> : null}
      <JsonLd
        data={breadcrumbSchema([
          { name: "홈", path: "/" },
          { name: "여행상품", path: "/travel" },
          { name: product.title, path: `/travel/${product.slug}` },
        ])}
      />
      <JsonLd
        data={productSchema({
          name: product.title,
          description: product.description,
          image: getImage(product.image),
          price: product.price,
          path: `/travel/${product.slug}`,
        })}
      />
      <Container className="grid grid-cols-1 gap-10 pt-24 md:grid-cols-[1fr_340px] md:pt-28">
        <div>
          <PhotoGallery
            variant="mosaic"
            photos={buildPhotos(product.image, product.gallery, product.title)}
          />
          <DetailHeading
            className="md:hidden"
            eyebrow={`${product.category} · ${product.destination}`}
            title={keepNights(product.title)}
            actions={
              <>
                <ShareButton title={product.title} />
                <WishlistButton type="travel" slug={product.slug} />
              </>
            }
          />

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {product.badge ? <Badge tone="forest">{product.badge}</Badge> : null}
            {product.tags.map((tag) => (
              <Badge key={tag} tone="gold">
                {tag}
              </Badge>
            ))}
          </div>

          <div className="mt-5">
            <StatTiles stats={productStats} />
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-text md:text-base">
            {keepNights(product.description)}
          </p>

          {product.overviewPoints?.length ? (
            <div className="mt-8 rounded-xl border border-border bg-ivory p-5 md:p-6">
              <h2 className="text-[16px] font-semibold text-forest md:text-[17px]">
                이 여행 한눈에
              </h2>
              <ul className="mt-3.5 space-y-2.5">
                {product.overviewPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-text">
                    <Check size={16} strokeWidth={2} className="mt-1 flex-shrink-0 text-forest" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {product.routeSummary?.length ? (
            <div className="mt-10">
              <h2 className="text-[18px] font-semibold text-forest md:text-[20px]">
                이렇게 흘러갑니다
              </h2>
              <p className="mt-1.5 text-[13px] text-text-soft">
                기본 흐름입니다. 시간별 자세한 일정은 아래 일정표에 있습니다.
              </p>
              <ol className="mt-5 flex flex-col gap-5 border-l border-border pl-5">
                {product.routeSummary.map((item) => (
                  <li key={item.day} className="relative">
                    <span className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold" />
                    <p className="text-[12px] font-medium tracking-wide text-gold">{item.day}</p>
                    <p className="mt-0.5 text-[14.5px] font-semibold text-text">{item.title}</p>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-text-soft">{item.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {product.destinationHighlights?.length ? (
            <div className="mt-10">
              <h2 className="text-[18px] font-semibold text-forest md:text-[20px]">
                이 여행이 들르는 도시
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {product.destinationHighlights.map((h) => (
                  <div
                    key={h.city}
                    className="overflow-hidden rounded-xl border border-border bg-white"
                  >
                    {h.image ? (
                      <div className="relative aspect-[16/9] w-full">
                        <CoverImage
                          src={getImage(h.image)}
                          alt={h.imageCaption ?? h.city}
                          sizes="(min-width: 768px) 50vw, 100vw"
                        />
                        {h.imageCaption ? (
                          <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-4 pb-2.5 pt-8 text-[12px] text-white">
                            {h.imageCaption}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                    <div className="p-5">
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-gold">
                        <MapPin size={13} strokeWidth={2} />
                        {h.city}
                      </p>
                      <p className="mt-1.5 text-[14.5px] font-semibold text-text">{h.title}</p>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-text-soft">
                        {h.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {product.itinerary ? (
            <div className="mt-10">
              <h2 className="text-[18px] font-semibold text-forest md:text-[20px]">
                일정
              </h2>
              
              <div className="mt-5 flex flex-col divide-y divide-border border-t border-b border-border">
                {product.itinerary.map((day) => {
                  const items = getItineraryItems(product.slug, day.day);
                  const dayTitle = getItineraryTitle(product.slug, day.day) ?? day.title;
                  return (
                  <div key={day.day} className="flex gap-5 py-5">
                    <span className="font-display flex-shrink-0 text-[15px] font-semibold text-gold">
                      Day {day.day}
                    </span>
                    {day.image ? (
                      <div className="relative hidden aspect-[16/9] w-32 flex-shrink-0 self-start overflow-hidden rounded-lg sm:block">
                        <CoverImage src={getImage(day.image)} alt={day.imageCaption ?? day.title} sizes="112px" />
                      </div>
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <p className="text-[14.5px] font-semibold text-text">
                        {dayTitle}
                      </p>
                      {items ? (
                        <ul className="mt-3 flex flex-col gap-3">
                          {items.map((item, i) => {
                            const isStop = item.kind === "stop";
                            const isMove = item.kind === "move";
                            const title = item.kind === "stop" ? item.name : item.kind === "move" ? item.route : item.text;
                            const body =
                              item.kind === "stop"
                                ? item.text
                                : item.kind === "move"
                                  ? [
                                      item.mode || item.time
                                        ? `교통수단 : ${[item.mode, item.time].filter(Boolean).join(", ")}`
                                        : "",
                                      item.sub ?? "",
                                    ]
                                      .filter(Boolean)
                                      .join(" · ")
                                  : item.sub;
                            return (
                              <li key={i} className="flex gap-2.5">
                                {isStop ? (
                                  <MapPin size={15} strokeWidth={1.75} className="mt-0.5 flex-shrink-0 text-gold" />
                                ) : isMove ? (
                                  <Route size={15} strokeWidth={1.75} className="mt-0.5 flex-shrink-0 text-forest/70" />
                                ) : (
                                  <span className="mt-[7px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-border" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className={`text-[14px] ${isStop ? "font-semibold text-text" : "font-medium text-text"}`}>
                                    {title}
                                  </p>
                                  {body ? (
                                    <p className="mt-0.5 text-[13px] leading-relaxed text-text-soft">{body}</p>
                                  ) : null}
                                  {(() => {
                                    const photo = isStop
                                      ? getStopPhoto(title)
                                      : isMove
                                        ? getMovePhoto(item.kind === "move" ? item.mode : undefined)
                                        : undefined;
                                    const src = photo ? getImage(photo.key) : undefined;
                                    return photo && src ? (
                                      <figure className="mt-2.5">
                                        <div className="relative aspect-[16/9] w-full max-w-sm overflow-hidden rounded-lg">
                                          <CoverImage
                                            src={src}
                                            alt={photo.caption}
                                            sizes="(min-width: 768px) 384px, 90vw"
                                          />
                                        </div>
                                        <figcaption className="mt-1.5 text-[12px] text-text-soft">
                                          {photo.caption}
                                        </figcaption>
                                      </figure>
                                    ) : null;
                                  })()}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="mt-1 text-[13.5px] leading-relaxed text-text-soft">
                          {day.description}
                        </p>
                      )}
                      {day.hotel || day.meals?.length ? (
                        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5">
                          {day.hotel ? (
                            <span className="inline-flex items-center gap-1.5 text-[12.5px] text-text-soft">
                              <BedDouble size={14} strokeWidth={1.5} className="text-forest/70" />
                              {day.hotel}
                            </span>
                          ) : null}
                          {day.meals?.length ? (
                            <span className="inline-flex items-center gap-1.5 text-[12.5px] text-text-soft">
                              <UtensilsCrossed
                                size={14}
                                strokeWidth={1.5}
                                className="text-forest/70"
                              />
                              {day.meals.join(" · ")}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  );
                })}
              </div>
              {getItineraryGuide(product.slug) ? (
                <ul className="mt-4 flex flex-col gap-1.5 rounded-xl bg-surface-soft p-4 text-[13px] leading-relaxed text-text-soft">
                  {getItineraryGuide(product.slug)!.map((g) => (
                    <li key={g}>· {g}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          {product.stayNote ? (
            <div className="mt-10 rounded-xl border border-border bg-white p-5 md:p-6">
              <h2 className="flex items-center gap-2 text-[16px] font-semibold text-forest md:text-[17px]">
                <BedDouble size={18} strokeWidth={1.75} />
                숙소는 이렇게 정해요
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-text-soft">{product.stayNote}</p>
            </div>
          ) : null}

          {product.customizationQA?.length ? (
            <div className="mt-10">
              <h2 className="text-[18px] font-semibold text-forest md:text-[20px]">
                이렇게 바꾸셔도 됩니다
              </h2>
              <div className="mt-5 flex flex-col gap-4">
                {product.customizationQA.map((qa) => (
                  <div
                    key={qa.question}
                    className="rounded-xl border border-border bg-ivory p-5"
                  >
                    <p className="flex items-start gap-2 text-[14px] font-semibold text-text">
                      <MessageCircleQuestion
                        size={17}
                        strokeWidth={2}
                        className="mt-0.5 flex-shrink-0 text-forest"
                      />
                      &ldquo;{qa.question}&rdquo;
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-text-soft">
                      {qa.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {(product.included || product.excluded) && (
            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2">
              {product.included ? (
                <div>
                  <h3 className="text-[15px] font-semibold text-forest">
                    포함사항
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {product.included.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[13.5px] text-text"
                      >
                        <Check
                          size={15}
                          strokeWidth={2}
                          className="mt-0.5 flex-shrink-0 text-forest"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {product.excluded ? (
                <div>
                  <h3 className="text-[15px] font-semibold text-forest">
                    불포함사항
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {product.excluded.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[13.5px] text-text-soft"
                      >
                        <XIcon
                          size={15}
                          strokeWidth={2}
                          className="mt-0.5 flex-shrink-0 text-text-soft/60"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}

          {getItineraryOptions(product.slug) ? (
            <div className="mt-8">
              <h3 className="text-[15px] font-semibold text-forest">선택사항</h3>
              <ul className="mt-3 space-y-2.5">
                {getItineraryOptions(product.slug)!.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13.5px] text-text">
                    <Check size={15} strokeWidth={2} className="mt-0.5 flex-shrink-0 text-gold" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {product.optionalTours?.length ? (
            <div className="mt-8">
              <h3 className="text-[15px] font-semibold text-forest">선택관광</h3>
              <ul className="mt-3 space-y-2.5">
                {product.optionalTours.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13.5px] text-text">
                    <Check size={15} strokeWidth={2} className="mt-0.5 flex-shrink-0 text-gold" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {product.beforeYouBook?.length ? (
            <div className="mt-10 rounded-xl bg-surface-soft p-5 md:p-6">
              <h2 className="flex items-center gap-2 text-[16px] font-semibold text-forest md:text-[17px]">
                <Info size={18} strokeWidth={1.75} />
                예약 전에 알아두실 것
              </h2>
              <ul className="mt-3.5 space-y-2.5">
                {product.beforeYouBook.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[13.5px] leading-relaxed text-text-soft">
                    <span className="mt-[9px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gold" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {worryQAs.length ? <GolfWorryQA items={worryQAs} /> : null}

          <TravelNotices type={product.type === "골프" ? "golf" : "travel"} />

          {product.consultNote ? (
            <div className="mt-10 flex items-start gap-3 rounded-xl border border-forest/20 bg-forest/5 p-5">
              <MessagesSquare size={20} strokeWidth={1.75} className="mt-0.5 flex-shrink-0 text-forest" />
              <p className="text-[14px] leading-relaxed text-text">{product.consultNote}</p>
            </div>
          ) : null}

          <div className="mt-10">
            <BookingProcess />
          </div>

          <div className="mt-10 border-t border-border pt-6">
            <p className="text-[12px] font-medium text-text-soft">함께 보면 좋아요</p>
            <div className="mt-2.5 flex flex-col gap-2">
              {product.type === "골프" ? (
                <Link
                  href="/golf"
                  className="text-[13px] font-medium text-forest underline underline-offset-2"
                >
                  골프장 전체보기 →
                </Link>
              ) : (
                <Link
                  href="/tours"
                  className="text-[13px] font-medium text-forest underline underline-offset-2"
                >
                  투어·액티비티 둘러보기 →
                </Link>
              )}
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
            productType="product"
            productSlug={product.slug}
            productName={product.title}
            initialReviews={reviews}
            categoryCode={PRODUCT_TYPE_TO_REVIEW_CATEGORY[product.type]}
            destination={product.destination}
          />
        </div>

        <aside className="hidden h-fit rounded-xl border border-border bg-white p-6 md:sticky md:top-28 md:block">
          <DetailHeading
            compact
            eyebrow={`${product.category} · ${product.destination}`}
            title={keepNights(product.title)}
            chips={[product.duration, ...(product.included ?? []).slice(0, 3)]}
            actions={
              <>
                <ShareButton title={product.title} />
                <WishlistButton type="travel" slug={product.slug} />
              </>
            }
          />
          <GuestPriceCalculator
            itemName={product.title}
            topLabel={product.duration}
            unitLabel="1인기준"
            price={product.price}
            originalPrice={product.originalPrice}
            priceUsd={product.priceUsd}
            originalPriceUsd={product.originalPriceUsd}
          />
        </aside>
      </Container>

      <div className="fixed inset-x-0 bottom-16 z-40 border-t border-border bg-white/95 p-4 backdrop-blur-sm md:hidden">
        <div className="flex items-center justify-between gap-4">
          <GuestPriceCalculator
            compact
            itemName={product.title}
            topLabel={product.duration}
            unitLabel="1인기준"
            price={product.price}
            originalPrice={product.originalPrice}
            priceUsd={product.priceUsd}
            originalPriceUsd={product.originalPriceUsd}
          />
        </div>
      </div>
    </div>
  );
}
