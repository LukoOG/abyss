import { EnokiClient } from "@mysten/enoki"
import { Transaction } from "@mysten/sui/transactions";
import { getFullnodeUrl, SuiClient } from '@mysten/sui/client';

const genesis_image = ""

const enoki_secret = process.env.ENOKI_PRIVATE_KEY!

const enoki_base_url = "https://api.enoki.mystenlabs.com/v1";

const enoki = new EnokiClient({
  apiKey: process.env.ENOKI_PRIVATE_KEY!,
  network: "testnet", // or devnet
});

const suiClient = new SuiClient({ url: getFullnodeUrl("testnet") })

const mintGenesisNft = (address: string, jwt:string, publicKey: string) => {
	const tx = new Transaction()
	
	tx.moveCall({
		target:``,
		arguments:[
			tx.pure.string("Dropzero Genesis"),
			tx.pure.string(genesis_image),
			tx.pure.string("Your first gasless NFT claim"),
			tx.pure.address(adress),			
		]
	});
	
	const txBytes = await tx.build({
		client: suiClient,
		onlyKindTransaction: true,
	});
	
	const sponsored = await enokiClient.createSponsoredTransaction({
		network: "testnet",
		transactionKindBytes: toB64(txBytes),
		sender: getSender(enoki_secret),
		allowedMoveCallTargets:[],
		allowedAddresses:[], //the recipient	
	});

	const signer = getSigner(enoki_secret);
	
	const { signature } = await signer.signTransaction(fromB64(sponsored.bytes));
	
	await enokiClient.executeSponsoredTransaction({
		digest: sponsored.digest,
		signature,
	});
};