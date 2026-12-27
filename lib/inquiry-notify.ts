"use server";

import { getCloudflareContext } from "@opennextjs/cloudflare";

type InquiryNotice = {
  name: string;
  phone: string;
  message: string;
  travelDate: string;
  guests: string;
  region: string;
  style: string;
  budget: string;
};

type EmailBinding = {
  send(mail: { to: string; from: string; subject: string; text: string }): Promise<unknown>;
};

const line = (value: unknown, max = 100) =>
  String(value ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max) || "-";

/**
 * Emails the owner about an inquiry that was already saved.
 * The recipient lives in the INQUIRY_NOTIFY_TO secret because this repo is public.
 * Never throws: a mail failure must not look like a failed inquiry.
 */
export async function notifyInquiry(inquiry: InquiryNotice): Promise<void> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const { EMAIL, INQUIRY_NOTIFY_TO } = env as unknown as {
      EMAIL?: EmailBinding;
      INQUIRY_NOTIFY_TO?: string;
    };
    if (!EMAIL || !INQUIRY_NOTIFY_TO) return;

    await EMAIL.send({
      to: INQUIRY_NOTIFY_TO,
      from: "notice@laostorytour.com",
      subject: `[라오스토리 문의] ${line(inquiry.name, 30)}님`,
      text: [
        `이름: ${line(inquiry.name)}`,
        `연락처: ${line(inquiry.phone)}`,
        `여행일: ${line(inquiry.travelDate)}`,
        `인원: ${line(inquiry.guests)}`,
        `지역: ${line(inquiry.region)}`,
        `스타일: ${line(inquiry.style)}`,
        `예산: ${line(inquiry.budget)}`,
        "",
        "문의 내용:",
        String(inquiry.message ?? "").slice(0, 5000),
        "",
        "관리자 페이지: https://laostorytour.com/admin/inquiries",
      ].join("\n"),
    });
  } catch (error) {
    console.error("inquiry email failed", error instanceof Error ? error.message : "unknown");
  }
}
