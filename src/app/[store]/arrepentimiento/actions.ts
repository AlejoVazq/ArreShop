"use server";
import { requestWithdrawal } from "@/lib/withdrawals";

export type WithdrawalState = { error?: string; code?: string } | null;

export async function withdrawalAction(slug: string, _: WithdrawalState, fd: FormData): Promise<WithdrawalState> {
  return requestWithdrawal(slug, Object.fromEntries(["name", "email", "phone", "orderNumber", "reason"].map((k) => [k, String(fd.get(k) ?? "")])));
}
