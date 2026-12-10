import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { applyCvuCredit } from "@/lib/payments/cvu";

/**
 * Webhook genérico de acreditaciones en CVU.
 * Body: { creditId: string, cvu: string, amount: number (centavos) }
 * Header: x-webhook-secret = CVU_WEBHOOK_SECRET
 * Un proveedor real con otro formato se adapta acá antes de llamar a applyCvuCredit.
 */
export async function POST(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const secret = process.env.CVU_WEBHOOK_SECRET || "";
  const got = req.headers.get("x-webhook-secret") || "";
  if (!secret || got.length !== secret.length || !timingSafeEqual(Buffer.from(got), Buffer.from(secret)))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body.creditId !== "string" || typeof body.cvu !== "string" || !Number.isInteger(body.amount) || body.amount <= 0)
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const r = await applyCvuCredit(provider, { creditId: body.creditId, cvu: body.cvu, amount: body.amount, raw: body });
  return NextResponse.json(r);
}
