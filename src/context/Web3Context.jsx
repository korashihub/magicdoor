import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const Web3Context = createContext(null);

// Simulated contract data (in production these would be real ethers.js calls)
const MOCK_PROPERTIES = [
  {
    id: 1,
    name: "Villa Luna",
    location: "Santorini, Greece",
    totalShares: 1000,
    sharePrice: 0.45,
    sharesOwned: 0,
    apy: 12.4,
    image: "/villa1.jpg",
    valuation: 450,
    category: "Mountains",
    isStaked: false,
    stakedSince: null,
    rewards: 0,
    rentPerMonth: 0.08,
    poolLiquidity: 142.5,
    priceChange24h: 2.3,
  },
  {
    id: 2,
    name: "Villa Tosco",
    location: "Tuscany, Italy",
    totalShares: 2000,
    sharePrice: 0.30,
    sharesOwned: 0,
    apy: 9.8,
    image: "/villa2.jpg",
    valuation: 600,
    category: "Mountains",
    isStaked: false,
    stakedSince: null,
    rewards: 0,
    rentPerMonth: 0.06,
    poolLiquidity: 89.2,
    priceChange24h: -0.8,
  },
  {
    id: 3,
    name: "Aphrodite",
    location: "Mykonos, Greece",
    totalShares: 500,
    sharePrice: 1.00,
    sharesOwned: 0,
    apy: 18.2,
    image: "/villa3.jpg",
    valuation: 500,
    category: "Seaside",
    isStaked: false,
    stakedSince: null,
    rewards: 0,
    rentPerMonth: 0.12,
    poolLiquidity: 210.0,
    priceChange24h: 5.1,
  },
  {
    id: 4,
    name: "Villa Makarska",
    location: "Split, Croatia",
    totalShares: 3000,
    sharePrice: 0.25,
    sharesOwned: 0,
    apy: 7.5,
    image: "/villa4.jpg",
    valuation: 750,
    category: "Mountains",
    isStaked: false,
    stakedSince: null,
    rewards: 0,
    rentPerMonth: 0.04,
    poolLiquidity: 55.8,
    priceChange24h: 1.2,
  },
  {
    id: 5,
    name: "White Lady",
    location: "Amalfi, Italy",
    totalShares: 1500,
    sharePrice: 1.00,
    sharesOwned: 0,
    apy: 22.1,
    image: "/villa8.jpg",
    valuation: 1500,
    category: "Seaside",
    isStaked: false,
    stakedSince: null,
    rewards: 0,
    rentPerMonth: 0.18,
    poolLiquidity: 342.1,
    priceChange24h: 3.7,
  },
];

const SUPPORTED_NETWORKS = {
  1: { name: "Ethereum Mainnet", symbol: "ETH", color: "#627EEA" },
  137: { name: "Polygon", symbol: "MATIC", color: "#8247E5" },
  42161: { name: "Arbitrum One", symbol: "ETH", color: "#28A0F0" },
  10: { name: "Optimism", symbol: "ETH", color: "#FF0420" },
};

const weiHexToEth = (weiHex) => {
  const wei = BigInt(weiHex);
  const whole = wei / 1000000000000000000n;
  const fraction = wei % 1000000000000000000n;
  const fractionStr = fraction.toString().padStart(18, '0').slice(0, 6);
  return parseFloat(`${whole.toString()}.${fractionStr}`);
};

const getEthereumProvider = () => {
  if (typeof window === 'undefined') return null;
  return window.ethereum || null;
};

export const Web3Provider = ({ children }) => {
  const [wallet, setWallet] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [balance, setBalance] = useState(0);
  const [connecting, setConnecting] = useState(false);
  const [txToasts, setTxToasts] = useState([]);
  const [properties, setProperties] = useState(MOCK_PROPERTIES);
  const [platformBalance, setPlatformBalance] = useState(0); // PROP tokens (app mock)
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [portfolioValue, setPortfolioValue] = useState(0);

  // Compute portfolio value
  useEffect(() => {
    const total = properties.reduce((sum, p) => sum + p.sharesOwned * p.sharePrice, 0);
    setPortfolioValue(total);
  }, [properties]);

  const addToast = useCallback((toast) => {
    const id = Date.now();
    setTxToasts(prev => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setTxToasts(prev => prev.filter(t => t.id !== id));
    }, 6000);
  }, []);

  const fetchBalance = useCallback(async (address) => {
    const provider = getEthereumProvider();
    if (!provider || !address) return 0;
    const balanceHex = await provider.request({
      method: 'eth_getBalance',
      params: [address, 'latest'],
    });
    const eth = weiHexToEth(balanceHex);
    setBalance(eth);
    return eth;
  }, []);

  const syncWalletState = useCallback(async (address) => {
    const provider = getEthereumProvider();
    if (!provider || !address) return;
    const chainHex = await provider.request({ method: 'eth_chainId' });
    const chain = parseInt(chainHex, 16);
    setWallet(address);
    setChainId(chain);
    await fetchBalance(address);
  }, [fetchBalance]);

  const connectWallet = useCallback(async () => {
    const provider = getEthereumProvider();
    if (!provider) {
      window.alert('Please connect your wallet.');
      return;
    }

    setConnecting(true);
    try {
      const accounts = await provider.request({ method: 'eth_requestAccounts' });
      if (!accounts?.length) {
        throw new Error('No account selected');
      }
      const address = accounts[0];
      await syncWalletState(address);
      addToast({
        type: 'success',
        title: 'Wallet Connected',
        message: `${address.slice(0, 6)}...${address.slice(-4)}`,
      });
    } catch (e) {
      if (e?.code === 4001) {
        addToast({ type: 'error', title: 'Connection Rejected', message: 'Please approve the connection in your wallet.' });
      } else {
        addToast({ type: 'error', title: 'Connection Failed', message: e.message || 'Unable to connect wallet' });
      }
    } finally {
      setConnecting(false);
    }
  }, [addToast, syncWalletState]);

  const disconnectWallet = useCallback(() => {
    setWallet(null);
    setChainId(null);
    setBalance(0);
    addToast({ type: 'info', title: 'Wallet Disconnected', message: 'Come back anytime' });
  }, [addToast]);

  const switchNetwork = useCallback(async (targetChainId) => {
    const provider = getEthereumProvider();
    if (!provider) {
      window.alert('Please connect your wallet.');
      return;
    }
    const chainHex = `0x${targetChainId.toString(16)}`;
    try {
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainHex }],
      });
      setChainId(targetChainId);
      if (wallet) await fetchBalance(wallet);
      addToast({ type: 'success', title: 'Network Switched', message: SUPPORTED_NETWORKS[targetChainId]?.name });
    } catch (e) {
      addToast({
        type: 'error',
        title: 'Network Switch Failed',
        message: e.message || 'Could not switch network in your wallet',
      });
    }
  }, [addToast, fetchBalance, wallet]);

  // Keep UI in sync with MetaMask account / network / balance changes
  useEffect(() => {
    const provider = getEthereumProvider();
    if (!provider) return undefined;

    const onAccountsChanged = async (accounts) => {
      if (!accounts?.length) {
        setWallet(null);
        setChainId(null);
        setBalance(0);
        return;
      }
      await syncWalletState(accounts[0]);
    };

    const onChainChanged = async (chainHex) => {
      setChainId(parseInt(chainHex, 16));
      if (wallet) await fetchBalance(wallet);
    };

    provider.on?.('accountsChanged', onAccountsChanged);
    provider.on?.('chainChanged', onChainChanged);

    return () => {
      provider.removeListener?.('accountsChanged', onAccountsChanged);
      provider.removeListener?.('chainChanged', onChainChanged);
    };
  }, [fetchBalance, syncWalletState, wallet]);

  // Refresh on-chain balance while connected
  useEffect(() => {
    if (!wallet) return undefined;
    const interval = setInterval(() => {
      fetchBalance(wallet).catch(() => {});
    }, 15000);
    return () => clearInterval(interval);
  }, [wallet, fetchBalance]);

  const buyShares = useCallback(async (propertyId, amount) => {
    if (!wallet) { addToast({ type: 'error', title: 'Connect Wallet', message: 'Please connect your wallet first' }); return false; }
    addToast({ type: 'pending', title: 'Transaction Pending', message: `Buying ${amount} shares…` });
    await new Promise(r => setTimeout(r, 2000));
    const property = properties.find(p => p.id === propertyId);
    if (!property) return false;
    const cost = amount * property.sharePrice;
    if (balance < cost) {
      addToast({ type: 'error', title: 'Insufficient Funds', message: 'Not enough ETH in your wallet' });
      return false;
    }
    setProperties(prev => prev.map(p =>
      p.id === propertyId ? { ...p, sharesOwned: p.sharesOwned + amount } : p
    ));
    await fetchBalance(wallet);
    addToast({ type: 'success', title: 'Shares Purchased!', message: `${amount} NFT shares acquired` });
    return true;
  }, [wallet, balance, properties, addToast, fetchBalance]);

  const sellShares = useCallback(async (propertyId, amount) => {
    if (!wallet) { addToast({ type: 'error', title: 'Connect Wallet', message: 'Please connect your wallet first' }); return false; }
    addToast({ type: 'pending', title: 'Transaction Pending', message: `Selling ${amount} shares…` });
    await new Promise(r => setTimeout(r, 2000));
    setProperties(prev => prev.map(p => {
      if (p.id !== propertyId) return p;
      if (p.sharesOwned < amount) { addToast({ type: 'error', title: 'Insufficient Shares', message: 'You don\'t own that many' }); return p; }
      return { ...p, sharesOwned: p.sharesOwned - amount };
    }));
    await fetchBalance(wallet);
    addToast({ type: 'success', title: 'Shares Sold!', message: `${amount} shares sold successfully` });
    return true;
  }, [wallet, addToast, fetchBalance]);

  const stakeShares = useCallback(async (propertyId) => {
    if (!wallet) { addToast({ type: 'error', title: 'Connect Wallet', message: 'Please connect your wallet first' }); return false; }
    addToast({ type: 'pending', title: 'Staking…', message: 'Locking shares in staking contract' });
    await new Promise(r => setTimeout(r, 2000));
    setProperties(prev => prev.map(p =>
      p.id === propertyId && p.sharesOwned > 0
        ? { ...p, isStaked: true, stakedSince: Date.now(), rewards: 0 }
        : p
    ));
    addToast({ type: 'success', title: 'Staked!', message: 'Earning yield now' });
    return true;
  }, [wallet, addToast]);

  const unstakeShares = useCallback(async (propertyId) => {
    if (!wallet) return false;
    addToast({ type: 'pending', title: 'Unstaking…', message: 'Withdrawing from staking contract' });
    await new Promise(r => setTimeout(r, 2000));
    setProperties(prev => prev.map(p =>
      p.id === propertyId ? { ...p, isStaked: false, stakedSince: null } : p
    ));
    addToast({ type: 'success', title: 'Unstaked!', message: 'Shares returned to your wallet' });
    return true;
  }, [wallet, addToast]);

  const claimRewards = useCallback(async (propertyId) => {
    if (!wallet) return false;
    addToast({ type: 'pending', title: 'Claiming Rewards…', message: 'Processing reward payout' });
    await new Promise(r => setTimeout(r, 2000));
    setProperties(prev => prev.map(p => {
      if (p.id !== propertyId) return p;
      const reward = p.rewards || calcRewards(p);
      setPlatformBalance(b => parseFloat((b + reward).toFixed(2)));
      return { ...p, rewards: 0, stakedSince: Date.now() };
    }));
    addToast({ type: 'success', title: 'Rewards Claimed!', message: 'PROP tokens sent to your wallet' });
    return true;
  }, [wallet, addToast]);

  const payRent = useCallback(async (propertyId, months = 1) => {
    if (!wallet) { addToast({ type: 'error', title: 'Connect Wallet', message: 'Please connect your wallet first' }); return false; }
    const property = properties.find(p => p.id === propertyId);
    if (!property) return false;
    const amount = property.rentPerMonth * months;
    if (balance < amount) {
      addToast({ type: 'error', title: 'Insufficient Funds', message: 'Not enough ETH in your wallet' });
      return false;
    }
    addToast({ type: 'pending', title: 'Processing Payment…', message: `Sending ${amount.toFixed(3)} ETH` });
    await new Promise(r => setTimeout(r, 2000));
    const payment = {
      id: Date.now(),
      propertyId,
      propertyName: property.name,
      amount,
      months,
      timestamp: Date.now(),
      txHash: '0x' + Math.random().toString(16).slice(2, 66),
    };
    setPaymentHistory(prev => [payment, ...prev]);
    await fetchBalance(wallet);
    addToast({ type: 'success', title: 'Rent Paid!', message: `${months} month(s) for ${property.name}` });
    return true;
  }, [wallet, properties, balance, addToast, fetchBalance]);

  const calcRewards = (property) => {
    if (!property.isStaked || !property.stakedSince) return 0;
    const secondsStaked = (Date.now() - property.stakedSince) / 1000;
    const annualRate = property.apy / 100;
    const valueStaked = property.sharesOwned * property.sharePrice;
    return parseFloat((valueStaked * annualRate * (secondsStaked / 31536000) * 1000).toFixed(2)); // in PROP tokens
  };

  // Simulate reward accumulation
  useEffect(() => {
    const interval = setInterval(() => {
      setProperties(prev => prev.map(p =>
        p.isStaked ? { ...p, rewards: calcRewards(p) } : p
      ));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Web3Context.Provider value={{
      wallet, chainId, balance, connecting, txToasts,
      properties, platformBalance, paymentHistory, portfolioValue,
      supportedNetworks: SUPPORTED_NETWORKS,
      connectWallet, disconnectWallet, switchNetwork,
      buyShares, sellShares, stakeShares, unstakeShares, claimRewards, payRent,
      calcRewards, fetchBalance,
    }}>
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => {
  const ctx = useContext(Web3Context);
  if (!ctx) throw new Error('useWeb3 must be used within Web3Provider');
  return ctx;
};
