import { EnokiClient } from "@mysten/enoki";

export const enoki = new EnokiClient({
  appId: process.env.NEXT_ENOKI_PUBLIC_KEY!,
  network: "testnet",
});
