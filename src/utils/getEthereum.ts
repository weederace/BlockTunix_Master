export function getEthereumProvider(): any | null {
  try {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      const eth = (window as any).ethereum;

      if (eth.providers && Array.isArray(eth.providers)) {
        const metamask = eth.providers.find((p: any) => p.isMetaMask);
        if (metamask) return metamask;
      }

      return eth;
    }
  } catch (err) {
    console.error("Error accessing ethereum provider:", err);
  }
  return null;
}
