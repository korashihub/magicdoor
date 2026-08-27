import React, { useState, useEffect, useRef } from 'react';
import { useWeb3 } from '../../context/Web3Context';
import './WalletButton.css';

/**
 * Connect Wallet — identical geometry to "Schedule a Viewing",
 * Digital Gold fill instead of forest green.
 */
const WalletButton = () => {
  const {
    wallet,
    chainId,
    balance,
    connecting,
    connectWallet,
    disconnectWallet,
    switchNetwork,
    supportedNetworks,
  } = useWeb3();
  const [showNetworks, setShowNetworks] = useState(false);
  const networkRef = useRef(null);

  const hasBrowserWallet = () =>
    typeof window !== 'undefined' && Boolean(window.ethereum);

  const handleConnect = () => {
    if (!hasBrowserWallet()) {
      window.alert('Please connect your wallet.');
      return;
    }
    connectWallet('metamask');
  };

  useEffect(() => {
    if (!showNetworks) return undefined;
    const onPointerDown = (e) => {
      if (networkRef.current && !networkRef.current.contains(e.target)) {
        setShowNetworks(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [showNetworks]);

  if (!wallet) {
    return (
      <div className="wallet-connect-wrap">
        <button
          className="md-btn md-btn--web3 btn-connect"
          onClick={handleConnect}
          disabled={connecting}
          type="button"
        >
          {connecting ? <span className="connect-spinner" aria-hidden="true" /> : null}
          {connecting ? 'Connecting…' : 'Connect Wallet'}
        </button>
      </div>
    );
  }

  const network = supportedNetworks[chainId];
  const short = `${wallet.slice(0, 6)}…${wallet.slice(-4)}`;

  return (
    <div className="wallet-info-wrap">
      <div
        className="network-badge"
        ref={networkRef}
        onClick={() => setShowNetworks((n) => !n)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setShowNetworks((n) => !n);
          }
        }}
      >
        <span className="network-dot" style={{ background: network?.color || 'var(--color-gold)' }} />
        {network?.name?.split(' ')[0] || 'Unknown'}
        <span className="chevron">▾</span>
        {showNetworks && (
          <div className="network-menu" role="menu">
            {Object.entries(supportedNetworks).map(([id, net]) => (
              <button
                key={id}
                type="button"
                role="menuitem"
                className={`network-option ${parseInt(id, 10) === chainId ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  switchNetwork(parseInt(id, 10));
                  setShowNetworks(false);
                }}
              >
                <span className="network-dot" style={{ background: net.color }} />
                {net.name}
                {parseInt(id, 10) === chainId && <span className="check">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="wallet-address-badge" aria-label="Connected wallet">
        <span className="balance data-technical">
          {Number(balance).toFixed(4)} {network?.symbol || 'ETH'}
        </span>
        <span className="address data-technical">{short}</span>
      </div>
      <button
        type="button"
        className="md-btn md-btn--ghost btn-unconnect"
        onClick={() => disconnectWallet()}
      >
        Disconnect
      </button>
    </div>
  );
};

export default WalletButton;
