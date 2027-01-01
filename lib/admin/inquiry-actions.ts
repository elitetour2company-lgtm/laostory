"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/admin/get-session";
import { adminRpc } from "@/lib/supabase/admin-rpc";

/** Server actions can be POSTed to from any route, so the /admin proxy check is not enough. */
async function assertAdmin() {
  if (!(await getAdminSession())) throw new Error("Unauthorized");
}

export async function updateInquiryStatus(id: string, status: string) {
  await assertAdmin();
  await adminRpc("admin_update_inquiry_status", { p_id: id, p_status: status });
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
}

export async function deleteInquiryAction(id: string) {
  await assertAdmin();
  await adminRpc("admin_delete_inquiry", { p_id: id });
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
}
