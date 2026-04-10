import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Verify webhook secret
    const url = new URL(req.url);
    const webhookSecret = url.searchParams.get("webhookSecret");

    if (webhookSecret !== process.env.ABACATEPAY_WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { event, data } = body;

    if (event === "checkout.completed" || event === "billing.paid") {
      const customerEmail = data?.customer?.email;

      if (customerEmail) {
        // Update user subscription to Pro
        const user = await prisma.user.findUnique({
          where: { email: customerEmail },
          include: { profile: true },
        });

        if (user && user.profile) {
          await prisma.profile.update({
            where: { id: user.profile.id },
            data: { subscriptionTier: "pro" },
          });
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ ok: true }); // Always return 200 to avoid retries
  }
}
