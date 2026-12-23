export interface EconomicsInputs {
  monthlyActiveUsers: number;
  conversionRatePct: number; // % of MAU who unlock a $1-$5 Share Card
  avgDonationUsd: number;
  sponsorMatchRatePct: number; // % of verified shares triggering $1 match
  avgAnalysesPerUser: number;
  usePaidStorageTier: boolean;
}

export interface EconomicsReport {
  monthlyDonationsCount: number;
  grossDonationRevenueUsd: number;
  sponsorMatchUsd: number;
  totalImpactUsd: number;
  shelterDeliveredUsd: number;
  platformFeeRevenueUsd: number;
  gatewayFeeUsd: number;
  pawBoostHostingCostUsd: number;
  pawBoostInferenceCostUsd: number;
  pawBoostTotalCostUsd: number;
  costPer1000MauUsd: number;
  platformNetMarginUsd: number;
  // Comparison against a typical LLM-chained + cloud-GPU web app
  typicalLlmAppCostUsd: number;
  typicalLlmCostPer1000Usd: number;
  savingsVsLlmPct: number;
}

/**
 * Computes transparent monthly operating costs & shelter net impact.
 * Reflects browser-side JSON + lazy TF.js inference hosted on Vercel/Netlify/GH Pages free tier.
 */
export function calculateUnitEconomics(input: EconomicsInputs): EconomicsReport {
  const mau = Math.max(100, input.monthlyActiveUsers);
  const donationsCount = Math.round(mau * (input.conversionRatePct / 100));
  const grossDonationRevenueUsd = donationsCount * input.avgDonationUsd;
  const sponsorMatchesCount = Math.round(mau * (input.sponsorMatchRatePct / 100));
  const sponsorMatchUsd = sponsorMatchesCount * 1.0; // $1 simulated match per verified share
  const totalImpactUsd = grossDonationRevenueUsd + sponsorMatchUsd;

  const gatewayFeeUsd = grossDonationRevenueUsd * 0.03; // ~3% stripe/fpx estimate on cards
  const platformFeeRevenueUsd = grossDonationRevenueUsd * 0.05;
  const shelterDeliveredUsd = grossDonationRevenueUsd * 0.92 + sponsorMatchUsd;

  // Browser-side PawBoost AI infrastructure cost:
  // Static site hosting: $0 up to ~100GB bandwidth (~50k MAU on Netlify/CF Pages/GH Pages/Vercel hobby)
  const overageHosting = mau > 50_000 ? ((mau - 50_000) / 10_000) * 1.5 : 0;
  const optionalDomainProrated = 1.0; // ~$12/yr domain amortized monthly
  const optionalDb = input.usePaidStorageTier && mau > 10_000 ? 25.0 : 0.0;
  const pawBoostHostingCostUsd = optionalDomainProrated + overageHosting + optionalDb;

  // Pure JSON + browser MobileNetV2 = $0 server GPU/LLM token cost!
  // Tiny CDN bandwidth estimate for JSON models (<6 KB) + cached MobileNetV2 (~2 MB first visit).
  const pawBoostInferenceCostUsd = mau > 100_000 ? ((mau - 100_000) / 10_000) * 0.4 : 0;
  const pawBoostTotalCostUsd = pawBoostHostingCostUsd + pawBoostInferenceCostUsd;
  const costPer1000MauUsd = (pawBoostTotalCostUsd / mau) * 1000;

  // Benchmark: Vision-LLM + GPT-4o-class chained story API ($0.012/analysis) + small backend VM ($18/mo)
  const totalAnalyses = mau * input.avgAnalysesPerUser;
  const typicalLlmAppCostUsd = 18.0 + totalAnalyses * 0.012;
  const typicalLlmCostPer1000Usd = (typicalLlmAppCostUsd / mau) * 1000;

  const platformNetMarginUsd = platformFeeRevenueUsd - pawBoostTotalCostUsd;
  const savingsVsLlmPct = Math.max(
    0,
    Math.min(99.9, ((typicalLlmAppCostUsd - pawBoostTotalCostUsd) / Math.max(typicalLlmAppCostUsd, 1)) * 100),
  );

  return {
    monthlyDonationsCount: donationsCount,
    grossDonationRevenueUsd,
    sponsorMatchUsd,
    totalImpactUsd,
    shelterDeliveredUsd,
    platformFeeRevenueUsd,
    gatewayFeeUsd,
    pawBoostHostingCostUsd,
    pawBoostInferenceCostUsd,
    pawBoostTotalCostUsd,
    costPer1000MauUsd,
    platformNetMarginUsd,
    typicalLlmAppCostUsd,
    typicalLlmCostPer1000Usd,
    savingsVsLlmPct,
  };
}
