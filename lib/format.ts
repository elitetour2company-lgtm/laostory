export function formatPrice(price: number): string {
  return `₩${price.toLocaleString("ko-KR")}~`;
}

// Admin lists: a 0 price means "price on request" on the public site, so show the same words.
export function formatAdminPrice(price: number): string {
  return price > 0 ? formatPrice(price) : "가격 문의";
}

export function formatPriceUsd(price: number): string {
  return `$${price.toLocaleString("en-US")}~`;
}

/** Keep "3박 5일" on one line. */
export function keepNights(text: string): string {
  return text.replace(/(\d+박) (?=\d+일)/g, "$1\u00a0");
}

export function formatDate(value: string): string {
  const date = new Date(value);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
}
