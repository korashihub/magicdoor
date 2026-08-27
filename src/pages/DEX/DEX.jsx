import React, { useState, useEffect, useRef } from 'react';
import { useWeb3 } from '../../context/Web3Context';
import './DEX.css';

// Generate simulated price history
const generatePriceHistory = (basePrice, count = 48) => {
  const history = [];
  let price = basePrice;
  for (let i = count; i >= 0; i--) {
    price = price * (1 + (Math.random() - 0.49) * 0.04);
    const time = new Date(Date.now() - i * 30 * 60 * 1000);
    history.push({ time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), price: parseFloat(price.toFixed(4)) });
  }
  return history;
};

const MiniChart = ({ data, color }) => {
  const svgRef = useRef(null);
  const width = 280, height = 80;
  if (!data || data.length < 2) return null;
  const prices = data.map(d => d.price);
  const min = Math.min(...prices), max = Math.max(...prices);
  const range = max - min || 1;
  const pts = prices.map((p, i) => {
    const x = (i / (prices.length - 1)) * width;
    const y = height - ((p - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');
  const areaPath = `M0,${height} L${pts.split(' ').map((p, i) => (i === 0 ? `${p}` : p)).join(' L')} L${width},${height} Z`;

  return (
    <svg ref={svgRef} width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`grad-${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#grad-${color.slice(1)})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
};

const DEX = () => {
  const { properties, wallet, balance, buyShares, addToast } = useWeb3();
  const [fromToken, setFromToken] = useState('ETH');
  const [toToken, setToToken] = useState(null);
  const [fromAmount, setFromAmount] = useState('');
  const [slippage, setSlippage] = useState(0.5);
  const [activePool, setActivePool] = useState(null);
  const [priceData, setPriceData] = useState({});
  const [swapping, setSwapping] = useState(false);

  useEffect(() => {
    const data = {};
    properties.forEach(p => {
      data[p.id] = generatePriceHistory(p.sharePrice);
    });
    setPriceData(data);
  }, []);

  const toAmount = toToken && fromAmount
    ? (parseFloat(fromAmount) / toToken.sharePrice * (1 - slippage / 100)).toFixed(4)
    : '';

  const handleSwap = async () => {
    if (!wallet || !toToken || !fromAmount) return;
    setSwapping(true);
    const shares = Math.floor(parseFloat(fromAmount) / toToken.sharePrice);
    await buyShares(toToken.id, Math.max(1, shares));
    setSwapping(false);
    setFromAmount('');
  };

  const poolStats = properties.map(p => ({
    ...p,
    tvl: p.poolLiquidity,
    volume24h: parseFloat((p.poolLiquidity * 0.08 * (0.7 + Math.random() * 0.6)).toFixed(2)),
    fees24h: parseFloat((p.poolLiquidity * 0.08 * 0.003).toFixed(4)),
    priceHistory: priceData[p.id] || [],
  }));

  return (
    <div className="dex-page">
      <div className="dex-header">
        <span className="dex-label">DECENTRALIZED EXCHANGE</span>
        <h1>Property Share DEX</h1>
        <p>Trade property NFT shares directly against ETH. Powered by automated market makers with deep liquidity pools.</p>
      </div>

      <div className="dex-layout">
        {/* Trading interface */}
        <div className="dex-trade-panel">
          <div className="trade-header">
            <h2>Swap</h2>
            <div className="slippage-setting">
              <span>Slippage</span>
              {[0.1, 0.5, 1.0].map(s => (
                <button
                  key={s}
                  className={`slip-btn ${slippage === s ? 'active' : ''}`}
                  onClick={() => setSlippage(s)}
                >
                  {s}%
                </button>
              ))}
            </div>
          </div>

          {/* From */}
          <div className="swap-box">
            <div className="swap-box__label">From</div>
            <div className="swap-box__row">
              <input
                type="number"
                placeholder="0.0"
                value={fromAmount}
                onChange={e => setFromAmount(e.target.value)}
                className="swap-input"
              />
              <div className="token-badge eth-badge">
                <span className="eth-hex">⬡</span>
                ETH
              </div>
            </div>
            {wallet && (
              <div className="swap-box__balance">
                Balance: {balance.toFixed(4)} ETH
                <button onClick={() => setFromAmount(balance.toFixed(4))}>MAX</button>
              </div>
            )}
          </div>

          {/* Arrow */}
          <div className="swap-arrow">
            <div className="swap-arrow__circle">↓</div>
          </div>

          {/* To */}
          <div className="swap-box swap-box--to">
            <div className="swap-box__label">To (estimated)</div>
            <div className="swap-box__row">
              <input
                type="number"
                placeholder="0.0"
                value={toAmount}
                readOnly
                className="swap-input"
              />
              <div className="token-select-wrapper">
                <select
                  className="token-select"
                  value={toToken?.id || ''}
                  onChange={e => setToToken(properties.find(p => p.id === parseInt(e.target.value)) || null)}
                >
                  <option value="">Select Share</option>
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sharePrice} ETH)</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {toToken && fromAmount && (
            <div className="swap-details">
              <div className="swap-detail-row"><span>Rate</span><span>1 {toToken.name.split(' ')[0]} = {toToken.sharePrice} ETH</span></div>
              <div className="swap-detail-row"><span>Price Impact</span><span className="low-impact">&lt;0.1%</span></div>
              <div className="swap-detail-row"><span>Min Received</span><span>{(parseFloat(toAmount || 0) * 0.99).toFixed(4)} shares</span></div>
              <div className="swap-detail-row"><span>LP Fee</span><span>{(parseFloat(fromAmount || 0) * 0.003).toFixed(5)} ETH</span></div>
            </div>
          )}

          <button
            className="swap-btn"
            onClick={handleSwap}
            disabled={!wallet || !toToken || !fromAmount || swapping}
          >
            {swapping ? (
              <><span className="swap-spinner" /> Swapping…</>
            ) : !wallet ? (
              'Connect Wallet'
            ) : !toToken ? (
              'Select a Token'
            ) : !fromAmount ? (
              'Enter an Amount'
            ) : (
              'Swap →'
            )}
          </button>
        </div>

        {/* Liquidity Pools */}
        <div className="dex-pools">
          <h2>Liquidity Pools</h2>
          <div className="pools-list">
            {poolStats.map(pool => {
              const lastPrice = pool.priceHistory[pool.priceHistory.length - 1]?.price || pool.sharePrice;
              const firstPrice = pool.priceHistory[0]?.price || pool.sharePrice;
              const change = ((lastPrice - firstPrice) / firstPrice * 100).toFixed(2);
              const isPos = parseFloat(change) >= 0;

              return (
                <div
                  key={pool.id}
                  className={`pool-card ${activePool === pool.id ? 'expanded' : ''}`}
                  onClick={() => setActivePool(activePool === pool.id ? null : pool.id)}
                >
                  <div className="pool-card__header">
                    <div className="pool-pair">
                      <img src={pool.image} alt={pool.name} />
                      <div>
                        <strong>{pool.name.split(' ').slice(-1)}/ETH</strong>
                        <span>{pool.location}</span>
                      </div>
                    </div>
                    <div className="pool-metrics">
                      <div className="pool-metric">
                        <span>TVL</span>
                        <strong>{pool.tvl.toFixed(1)} ETH</strong>
                      </div>
                      <div className="pool-metric">
                        <span>24h Vol</span>
                        <strong>{pool.volume24h.toFixed(2)} ETH</strong>
                      </div>
                      <div className="pool-metric">
                        <span>Price</span>
                        <strong className={isPos ? 'pos' : 'neg'}>{isPos ? '▲' : '▼'} {Math.abs(change)}%</strong>
                      </div>
                    </div>
                    <div className="pool-chevron">{activePool === pool.id ? '▲' : '▼'}</div>
                  </div>

                  {activePool === pool.id && (
                    <div className="pool-expanded">
                      <div className="pool-chart-area">
                        <div className="chart-title">
                          <span>{pool.name} — 24h Price (ETH)</span>
                          <span className={`chart-price ${isPos ? 'pos' : 'neg'}`}>
                            {lastPrice.toFixed(4)} ETH {isPos ? '+' : ''}{change}%
                          </span>
                        </div>
                        <MiniChart
                          data={pool.priceHistory}
                          color={isPos ? '#22c55e' : '#ef4444'}
                        />
                      </div>
                      <div className="pool-extended-stats">
                        <div className="ext-stat"><span>24h Fees</span><strong>{pool.fees24h} ETH</strong></div>
                        <div className="ext-stat"><span>APY</span><strong className="apy-g">{pool.apy}%</strong></div>
                        <div className="ext-stat"><span>Share Price</span><strong>{pool.sharePrice} ETH</strong></div>
                        <div className="ext-stat"><span>Total Shares</span><strong>{pool.totalShares.toLocaleString()}</strong></div>
                      </div>
                      <button
                        className="add-liquidity-btn"
                        onClick={e => { e.stopPropagation(); setToToken(pool); }}
                      >
                        Trade This Pair →
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DEX;
