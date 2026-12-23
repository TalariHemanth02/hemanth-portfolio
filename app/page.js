"use client";

import dynamic from "next/dynamic";

const CreativePortfolio = dynamic(
  () => import("@/components/creative/CreativePortfolio"),
  { ssr: false }
);

export default function Page() {
  return <CreativePortfolio />;
}