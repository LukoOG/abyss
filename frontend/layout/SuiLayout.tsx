"use client";

import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SuiClientProvider, WalletProvider, useSuiClientContext, createNetworkConfig } from '@mysten/dapp-kit';
import { getFullnodeUrl } from '@mysten/sui/client';
import { isEnokiNetwork, registerEnokiWallets } from '@mysten/enoki';

const queryClient = new QueryClient()
const { networkConfig } = createNetworkConfig({
	testnet: { url: getFullnodeUrl('testnet') },
	mainnet: { url: getFullnodeUrl('mainnet') },
});

export default function SuiLayoutProvider (
    { children} : { children: React.ReactNode}
) {
    return(
    <QueryClientProvider client={queryClient}>
        <SuiClientProvider networks={networkConfig} defaultNetwork='testnet'>
			<RegisterEnokiWallets />
            <WalletProvider autoConnect={true}>
                {children}
            </WalletProvider>
        </SuiClientProvider>
    </QueryClientProvider> 
    )
}

function RegisterEnokiWallets() {
	const { client, network } = useSuiClientContext();
	useEffect(() => {
		if (!isEnokiNetwork(network)) return;
		//console.log(process.env.NEXT_ENOKI_PUBLIC_KEY)
		const { unregister } = registerEnokiWallets({
			apiKey: "enoki_public_148f813114d558114e0b64ca5510b3e4",
			providers: {
				google: {
					clientId: process.env.NEXT_GOOGLE_CLIENT_ID!,
				}
			},
			client,
			network,
		});
		return unregister;
	}, [client, network]);
	return null;
}