"use client";

import { Button } from '@/components/ui/button';
import { MapPin } from 'lucide-react';
import Image from 'next/image';
import {
  useConnectWallet,
  useSignTransaction,
  useSignAndExecuteTransaction,
  useSuiClient,
  useCurrentAccount,
  useWallets,
} from "@mysten/dapp-kit";
import { isEnokiWallet, AuthProvider } from "@mysten/enoki";
import { type EnokiWallet } from "@mysten/enoki";
import { Transaction } from "@mysten/sui/transactions";
import { toBase64 } from "@mysten/sui/utils";
import { toast } from "sonner";

const page = () => {
	  const currentAccount = useCurrentAccount();
	  const { mutate: connect } = useConnectWallet();
	  const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();
	    const { mutateAsync: signTransaction } = useSignTransaction();
  const client = useSuiClient();
  const wallets = useWallets().filter(isEnokiWallet);

  const walletsByProvider = wallets.reduce(
    (map, wallet) => map.set(wallet.provider, wallet),
    new Map<AuthProvider, EnokiWallet>()
  );
  const googleWallet = walletsByProvider.get("google");
    const shortAddress = (address: string) =>
    `${address.slice(0, 6)}...${address.slice(-4)}`;
const handleMint = async () => {
	try{
		if(!currentAccount) return;
		console.log("ready to claim for", currentAccount.address)

		const tx = new Transaction();
		const address = currentAccount.address;

		tx.moveCall({
			target: `${process.env.NEXT_PUBLIC_PACKAGE_ID}::abyss::mint_abyss`,
			arguments:[
				tx.object(process.env.NEXT_PUBLIC_TREASURE_CAP!),
				tx.pure.u64(5e6),
				tx.pure.address(address),			
			]
		})

		tx.setSender(address);

		const txBytes = await tx.build({ client, onlyTransactionKind: true })

		const sponsorRes = await fetch("/api/enoki/sponsor", {
		  method: "POST",
		  headers: { "Content-Type": "application/json" },
		  body: JSON.stringify({
			txBytes: toBase64(txBytes),
			sender: address,
			network: "testnet",
		  }),
		});

		const { bytes, digest } = await sponsorRes.json();

		const { signature } = await signTransaction({
			transaction: bytes
		})
		const execRes = await fetch("/api/enoki/execute", {
		  method: "POST",
		  headers: { "Content-Type": "application/json" },
		  body: JSON.stringify({
			digest,
			signature,
		  }),
		});

		const { result } = await execRes.json();
		const { digest: resDigest } = result
	toast.success(
				`Transaction sent to ${shortAddress(currentAccount.address)}`,
				{
				  description: `You've successfully claimed 5 Abyss.`,
				}
			  )
	} catch(error){
		console.error(error)
		toast.error("Transaction failed", {
            description:
              "There was an error processing your claim. Please try again.",
          });
	}
};
  return (
    <>
      <div className="col-span-1 space-y-3 sticky top-24 h-[calc(100vh-7rem)]">
        <Image
          src={"/fallback.png"}
          alt="Airdrop"
          width={400}
          height={400}
          className="rounded-md shadow"
        />
        <div>
          <p className="text-gray-400 text-sm border-b-2 py-2">Hosted by</p>
          <div className="flex items-center gap-2 mt-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-0.5">
              <div className="w-full h-full rounded-full overflow-hidden bg-white"></div>
            </div>
            <span className="text-white text-sm font-medium">KAYODE DADA</span>
          </div>
        </div>
      </div>
      <div className="col-span-2 space-y-6 pl-6">
        <h1 className="text-5xl font-semibold text-giest">AquaDrop Genesis</h1>
        <div className="space-y-3">
          <div className="flex gap-3 items-center">
            <div className="border w-12 h-12 rounded-sm overflow-hidden text-center">
              <div className="w-full text-center font-semibold text-sm bg-white/10">
                DEC
              </div>
              <p>22</p>
            </div>
            <div>
              <p className="font-semibold">Claim Period</p>
              <p>Live until 31 December</p>
            </div>
          </div>
          <div className="flex gap-3 items-center">
            <div className="border w-12 h-12 rounded-sm overflow-hidden flex items-center justify-center">
              <MapPin />
            </div>
            <div>
              <p className="font-semibold">Sui Testnet</p>
              <p>Gasless NFT claim</p>
            </div>
          </div>
        </div>
        <div className="w-full bg-white/5 rounded-md overflow-hidden border">
          <div className="px-3 py-1 bg-white/10 rounded-t-sm">
            <p className="text-sm text-white">Registration</p>
          </div>
          <div className="px-3 py-2 border-b h-40">
            <p className="text-white">
              Claim your exclusive AquaDrop Genesis NFT. This is your first
              gasless claim on the Sui network. Sign in with Google to get
              started and receive your unique digital collectible instantly.
            </p>
          </div>
          <div className="flex">
            <Button className="w-full rounded-none rounded-bl-md">
              Connect Wallet
            </Button>
{!currentAccount ? (
            // 🔐 Not signed in
            googleWallet ? (
              <button
                onClick={() => connect({ wallet: googleWallet })}
                className="w-full bg-white text-black hover:bg-gray-100 font-medium h-10 sm:h-11 rounded-md"
              >
                Sign in with Google
              </button>
            ) : (
              <p className="text-sm text-gray-400 text-center">
                Google login unavailable
              </p>
            )
          ) : (
            // ✅ Signed in
            <div className="space-y-2">
              {/* Connected address */}
              <div className="text-xs text-gray-400 text-center">
                Connected as{" "}
                <span className="text-white font-mono">
                  {shortAddress(currentAccount.address)}
                </span>
              </div>

              {/* Claim button */}
              <Button
                className="w-full bg-white text-black hover:bg-gray-100 font-medium h-10 sm:h-11"
                onClick={handleMint}
              >
               Claim!!
              </Button>
            </div>
          )}
          </div>
        </div>
      </div>
    </>
  );
}

export default page