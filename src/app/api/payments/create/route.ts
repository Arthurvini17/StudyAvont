import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth";
import { createProBilling } from "@/lib/abacatepay";

const PRO_PRICE_CENTS = 2990; // R$ 29,90

export async function POST() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    if (user.profile?.subscriptionTier === "pro") {
      return NextResponse.json(
        { error: "Você já é Pro!" },
        { status: 400 }
      );
    }

    const billing = await createProBilling({
      userEmail: user.email,
      userName: user.profile?.fullName || user.email,
      priceInCents: PRO_PRICE_CENTS,
    });

    return NextResponse.json({
      checkoutUrl: (billing as { data?: { url?: string }; url?: string }).data?.url || (billing as { url?: string }).url || "",
    });
  } catch (error) {
    console.error("Create payment error:", error);
    return NextResponse.json(
      { error: "Erro ao criar pagamento" },
      { status: 500 }
    );
  }
}
