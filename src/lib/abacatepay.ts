import AbacatePay from "abacatepay-nodejs-sdk";

const ABACATEPAY_TOKEN = process.env.ABACATEPAY_TOKEN || "";

export const abacate = AbacatePay(ABACATEPAY_TOKEN);

export interface CreateBillingParams {
  userEmail: string;
  userName: string;
  priceInCents: number;
}

export async function createProBilling(params: CreateBillingParams) {
  const { userEmail, userName, priceInCents } = params;

  const billing = await abacate.billing.create({
    frequency: "ONE_TIME",
    methods: ["PIX"],
    products: [
      {
        externalId: "smartapprove-pro",
        name: "SmartApprove Pro",
        quantity: 1,
        price: priceInCents,
      },
    ],
    returnUrl: `${process.env.NEXT_PUBLIC_APP_URL}/settings`,
    completionUrl: `${process.env.NEXT_PUBLIC_APP_URL}/settings?upgraded=true`,
    customer: {
      name: userName,
      email: userEmail,
    },
  });

  return billing;
}
