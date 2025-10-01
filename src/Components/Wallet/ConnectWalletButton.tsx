import { useState, useEffect } from "react";
import { Button } from "@mui/material";
import { ethers } from "ethers";
import genericErc20Abi from "../../Contract/erc20.abi.json";
import axios from "axios";

import { useWeb3Modal } from "../../Hooks/useWeb3Modal";
import { getEthereumProvider } from "../../utils/getEthereum";

export default function ConnectWalletButton(): JSX.Element {
  interface OpenseaAsset {
    image_url: string;
    name: string;
  }

  const tokenContractAddress = "0xeb8f08a975Ab53E34D8a0330E0D34de942C95926"; // USDC testnet
  const [balanceEth, setBalanceEth] = useState<string>("");
  const [balanceUsdc, setBalanceUsdc] = useState<string>("");
  const [openseaAssets, setOpenseaAssets] = useState<OpenseaAsset[]>([]);

  const {
    connect,
    disconnect,
    isConnecting,
    isWalletConnected,
    address,
    error,
  } = useWeb3Modal();

  useEffect(() => {
    const fetchWalletData = async () => {
      if (!address) return;

      const eth = getEthereumProvider();
      if (!eth) {
        console.error("No Ethereum provider found. Please install MetaMask.");
        return;
      }

      try {
        const provider = new ethers.providers.Web3Provider(eth);

        // موجودی ETH
        const ethBalance = await provider.getBalance(address);
        setBalanceEth(ethers.utils.formatEther(ethBalance));

        // موجودی USDC
        const contract = new ethers.Contract(tokenContractAddress, genericErc20Abi, provider);
        const usdcBalance = await contract.balanceOf(address);
        setBalanceUsdc(ethers.utils.formatUnits(usdcBalance, 6)); // USDC معمولا ۶ رقم اعشار داره

        // دارایی‌های Opensea (فقط Testnet API کار میکنه)
        const { data } = await axios.get(
          `https://testnets-api.opensea.io/api/v1/assets?owner=${address}&order_direction=desc&offset=0&limit=20&include_orders=false`
        );
        setOpenseaAssets(data.assets || []);
      } catch (err) {
        console.error("Error fetching wallet data:", err);
      }
    };

    fetchWalletData();
  }, [address]);

  if (isConnecting) {
    return (
      <Button variant="contained" color="primary" disabled>
        Connecting...
      </Button>
    );
  }

  if (isWalletConnected && address) {
    return (
      <>
        <p>Connected as {address}</p>
        <p>{balanceEth} ETH</p>
        <p>{balanceUsdc} USDC</p>

        {openseaAssets.length > 0 ? (
          openseaAssets.map((asset, index) => (
            <div key={index}>
              {asset.image_url && <img src={asset.image_url} alt={asset.name} width="200px" />}
              <p>{asset.name}</p>
            </div>
          ))
        ) : (
          <p>No assets found on OpenSea</p>
        )}

        <Button
          variant="contained"
          color="primary"
          onClick={() => disconnect(new Error("User clicked disconnect"))}
        >
          Disconnect
        </Button>
      </>
    );
  }

  return (
    <Button variant="contained" color="primary" onClick={connect}>
      Connect Wallet
    </Button>
  );
}
