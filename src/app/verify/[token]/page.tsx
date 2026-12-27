import React from "react";
import { VerifyPublicClient } from "@/components/verify/VerifyPublicClient";

export default async function PublicVerifyPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <VerifyPublicClient token={decodeURIComponent(token)} />;
}
