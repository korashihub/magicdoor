import React, { useState } from 'react';
import { useWeb3 } from '../../context/Web3Context';
import './NFTMarket.css';

const NFTMarket = () => {
  const { properties, wallet, buyShares, sellShares } = useWeb3();
  const [selected, setSelected] = useState(null);
  const [buyAmount, setBuyAmount] = useState(1);
  const [sellAmount, setSellAmount] = useState(1);
  const [tab, setTab] = useState('buy');
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? properties : properties.filter(p => p.category.toLowerCase() === filter);

  const openModal = (property) => {
    setSelected(property);
    setBuyAmount(1);
    setSellAmount(1);
    setTab('buy');
  };

  const handleBuy = async () => {
    if (!selected) return;
    await buyShares(selected.id, parseInt(buyAmount));
    setSelected(null);
  };

  const handleSell = async () => {
    if (!selected) return;
    await sellShares(selected.id, parseInt(sellAmount));
    setSelected(null);
  };

  return (
    <div className="nft-page">
      <div className="nft-header">
        <div className="nft-header__text">
          <span className="nft-label">ERC-1155 FRACTIONAL NFTs</span>
          <h1>Property NFT Market</h1>
          <p>Own fractional shares of luxury real estate. Each share is an on-chain NFT tradeable 24/7.</p>
        </div>
        <div className="nft-filters">
          {['all', 'mountains', 'seaside'].map(f => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="nft-grid">
        {filtered.map(property => (
          <PropertyCard key={property.id} property={property} onOpen={openModal} />
        ))}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            <div className="modal-img">
              <img src={selected.image} alt={selected.name} />
              <div className="modal-img__overlay">
                <span className="nft-badge">#{selected.id.toString().padStart(4, '0')} NFT</span>
              </div>
            </div>
            <div className="modal-body">
              <h2>{selected.name}</h2>
              <p className="modal-location">📍 {selected.location}</p>
              <div className="modal-stats">
                <div className="stat"><span>Valuation</span><strong>{selected.valuation} ETH</strong></div>
                <div className="stat"><span>Share Price</span><strong>{selected.sharePrice} ETH</strong></div>
                <div className="stat"><span>Total Shares</span><strong>{selected.totalShares.toLocaleString()}</strong></div>
                <div className="stat"><span>You Own</span><strong className="owned">{selected.sharesOwned}</strong></div>
              </div>

              <div className="modal-tabs">
                <button className={tab === 'buy' ? 'active' : ''} onClick={() => setTab('buy')}>Buy Shares</button>
                <button className={tab === 'sell' ? 'active' : ''} onClick={() => setTab('sell')}>Sell Shares</button>
              </div>

              {tab === 'buy' && (
                <div className="trade-panel">
                  <label>Amount of shares</label>
                  <div className="amount-row">
                    <button onClick={() => setBuyAmount(Math.max(1, buyAmount - 1))}>−</button>
                    <input type="number" min="1" value={buyAmount} onChange={e => setBuyAmount(Math.max(1, parseInt(e.target.value) || 1))} />
                    <button onClick={() => setBuyAmount(buyAmount + 1)}>+</button>
                  </div>
                  <div className="cost-row">
                    <span>Total Cost</span>
                    <strong>{(buyAmount * selected.sharePrice).toFixed(4)} ETH</strong>
                  </div>
                  <button className="trade-btn buy-btn" onClick={handleBuy} disabled={!wallet}>
                    {wallet ? `Buy ${buyAmount} Share${buyAmount > 1 ? 's' : ''}` : 'Connect Wallet to Buy'}
                  </button>
                </div>
              )}
              {tab === 'sell' && (
                <div className="trade-panel">
                  <label>Shares to sell (owned: {selected.sharesOwned})</label>
                  <div className="amount-row">
                    <button onClick={() => setSellAmount(Math.max(1, sellAmount - 1))}>−</button>
                    <input type="number" min="1" max={selected.sharesOwned} value={sellAmount} onChange={e => setSellAmount(Math.min(selected.sharesOwned, Math.max(1, parseInt(e.target.value) || 1)))} />
                    <button onClick={() => setSellAmount(Math.min(selected.sharesOwned, sellAmount + 1))}>+</button>
                  </div>
                  <div className="cost-row">
                    <span>You Receive</span>
                    <strong>{(sellAmount * selected.sharePrice * 0.995).toFixed(4)} ETH</strong>
                  </div>
                  <div className="fee-note">0.5% platform fee applied</div>
                  <button className="trade-btn sell-btn" onClick={handleSell} disabled={!wallet || selected.sharesOwned === 0}>
                    {selected.sharesOwned === 0 ? 'No shares to sell' : `Sell ${sellAmount} Share${sellAmount > 1 ? 's' : ''}`}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PropertyCard = ({ property, onOpen }) => {
  const owned = property.sharesOwned > 0;
  const pct = ((property.totalShares - property.sharesOwned) / property.totalShares * 100).toFixed(0);
  const isPositive = property.priceChange24h >= 0;

  return (
    <div className={`nft-card ${owned ? 'nft-card--owned' : ''}`} onClick={() => onOpen(property)}>
      <div className="nft-card__img">
        <img src={property.image} alt={property.name} />
        <div className="nft-card__overlay">
          <span className="nft-id">#{property.id.toString().padStart(4, '0')}</span>
          {owned && <span className="owned-badge">OWNED</span>}
        </div>
        <div className={`price-change ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '▲' : '▼'} {Math.abs(property.priceChange24h)}%
        </div>
      </div>
      <div className="nft-card__body">
        <div className="nft-card__top">
          <h3>{property.name}</h3>
          <span className="nft-card__location">{property.location}</span>
        </div>
        <div className="nft-card__price-row">
          <div className="price-block">
            <span>Share Price</span>
            <strong>{property.sharePrice} ETH</strong>
          </div>
          <div className="price-block">
            <span>APY</span>
            <strong className="apy">{property.apy}%</strong>
          </div>
          <div className="price-block">
            <span>Valuation</span>
            <strong>{property.valuation} ETH</strong>
          </div>
        </div>
        <div className="availability-bar">
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${pct}%` }} />
          </div>
          <span>{pct}% available</span>
        </div>
        {owned && (
          <div className="owned-info">
            You own <strong>{property.sharesOwned}</strong> shares ({(property.sharesOwned * property.sharePrice).toFixed(4)} ETH value)
          </div>
        )}
        <button className="card-cta">
          {owned ? 'Manage Position →' : 'Buy Shares →'}
        </button>
      </div>
    </div>
  );
};

export default NFTMarket;
