import React, { useState } from 'react';
import { useWeb3 } from '../../context/Web3Context';
import './RentPayment.css';

const RentPayment = () => {
  const { properties, wallet, balance, payRent, paymentHistory } = useWeb3();
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [months, setMonths] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [subPlan, setSubPlan] = useState(null);

  const handlePayRent = async () => {
    if (!selectedProperty) return;
    setProcessing(true);
    await payRent(selectedProperty.id, months);
    setProcessing(false);
  };

  const total = selectedProperty ? (selectedProperty.rentPerMonth * months).toFixed(4) : '0';

  const formatDate = (ts) => new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const formatTime = (ts) => new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const subPlans = [
    { id: 'basic', name: 'Basic', price: 0.005, features: ['1 property listing', 'Basic analytics', 'Email support'], color: '#6366f1' },
    { id: 'pro', name: 'Pro', price: 0.015, features: ['10 property listings', 'Advanced analytics', 'Priority support', 'DEX trading', 'Staking rewards'], color: '#8b5cf6', popular: true },
    { id: 'enterprise', name: 'Enterprise', price: 0.045, features: ['Unlimited listings', 'Full analytics suite', 'Dedicated support', 'Custom smart contracts', 'API access', 'White-label options'], color: '#a78bfa' },
  ];

  return (
    <div className="rent-page">
      <div className="rent-header">
        <span className="rent-label">CRYPTO PAYMENTS</span>
        <h1>Rent & Subscriptions</h1>
        <p>Pay rent and platform subscriptions directly from your wallet. Fully on-chain, no intermediaries.</p>
      </div>

      <div className="rent-layout">
        {/* Left: Rent Payment */}
        <div className="rent-main">
          <div className="rent-section-title">
            <span className="section-icon">🏠</span>
            Monthly Rent Payment
          </div>
          <div className="property-selector">
            <label>Select Property</label>
            <div className="property-options">
              {properties.map(p => (
                <div
                  key={p.id}
                  className={`property-option ${selectedProperty?.id === p.id ? 'selected' : ''}`}
                  onClick={() => setSelectedProperty(p)}
                >
                  <img src={p.image} alt={p.name} />
                  <div className="property-option__info">
                    <strong>{p.name}</strong>
                    <span>{p.location}</span>
                    <span className="property-rent">{p.rentPerMonth} ETH/mo</span>
                  </div>
                  {selectedProperty?.id === p.id && <span className="selected-check">✓</span>}
                </div>
              ))}
            </div>
          </div>

          {selectedProperty && (
            <div className="payment-panel">
              <div className="payment-property-preview">
                <img src={selectedProperty.image} alt={selectedProperty.name} />
                <div>
                  <h3>{selectedProperty.name}</h3>
                  <p>{selectedProperty.location}</p>
                </div>
              </div>

              <div className="months-selector">
                <label>Payment Period</label>
                <div className="months-grid">
                  {[1, 3, 6, 12].map(m => (
                    <button
                      key={m}
                      className={`month-btn ${months === m ? 'active' : ''}`}
                      onClick={() => setMonths(m)}
                    >
                      {m} {m === 1 ? 'Month' : 'Months'}
                      {m === 12 && <span className="discount-tag">Best Value</span>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="payment-breakdown">
                <div className="breakdown-row">
                  <span>Monthly Rent</span><span>{selectedProperty.rentPerMonth} ETH</span>
                </div>
                <div className="breakdown-row">
                  <span>Months</span><span>× {months}</span>
                </div>
                {months >= 6 && (
                  <div className="breakdown-row discount">
                    <span>Long-term Discount</span>
                    <span>-{months >= 12 ? '10' : '5'}%</span>
                  </div>
                )}
                <div className="breakdown-row total">
                  <span>Total</span>
                  <strong>{total} ETH</strong>
                </div>
              </div>

              {wallet && (
                <div className="balance-check">
                  <span>Your balance: {balance.toFixed(4)} ETH</span>
                  {parseFloat(total) > balance && (
                    <span className="insufficient">Insufficient funds</span>
                  )}
                </div>
              )}

              <button
                className="pay-btn"
                onClick={handlePayRent}
                disabled={!wallet || processing || parseFloat(total) > balance}
              >
                {processing ? (
                  <><span className="btn-spinner" /> Processing…</>
                ) : !wallet ? (
                  'Connect Wallet to Pay'
                ) : (
                  `Pay ${total} ETH`
                )}
              </button>
            </div>
          )}

          {/* Payment History */}
          <div className="payment-history">
            <div className="rent-section-title">
              <span className="section-icon">📋</span>
              Payment History
            </div>
            {paymentHistory.length === 0 ? (
              <div className="history-empty">No payments yet</div>
            ) : (
              <div className="history-list">
                {paymentHistory.map(payment => (
                  <div key={payment.id} className="history-item">
                    <div className="history-item__left">
                      <div className="history-status">✓</div>
                      <div>
                        <strong>{payment.propertyName}</strong>
                        <span>{payment.months} month{payment.months > 1 ? 's' : ''} • {formatDate(payment.timestamp)} {formatTime(payment.timestamp)}</span>
                        <span className="tx-hash">{payment.txHash.slice(0, 18)}…</span>
                      </div>
                    </div>
                    <div className="history-item__amount">
                      <strong>-{payment.amount.toFixed(4)} ETH</strong>
                      <span className="confirmed">Confirmed</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Subscription Plans */}
        <div className="rent-sidebar">
          <div className="rent-section-title">
            <span className="section-icon">⬟</span>
            Platform Subscriptions
          </div>
          <div className="sub-plans">
            {subPlans.map(plan => (
              <div
                key={plan.id}
                className={`sub-plan ${subPlan === plan.id ? 'selected' : ''} ${plan.popular ? 'popular' : ''}`}
                onClick={() => setSubPlan(plan.id === subPlan ? null : plan.id)}
              >
                {plan.popular && <div className="popular-badge">Most Popular</div>}
                <div className="sub-plan__header" style={{ '--plan-color': plan.color }}>
                  <h4>{plan.name}</h4>
                  <div className="sub-price">
                    <strong>{plan.price}</strong>
                    <span>ETH/mo</span>
                  </div>
                </div>
                <ul className="sub-features">
                  {plan.features.map(f => (
                    <li key={f}><span className="feat-check" style={{ color: plan.color }}>✓</span>{f}</li>
                  ))}
                </ul>
                <button
                  className="sub-btn"
                  style={{ '--plan-color': plan.color }}
                  onClick={e => { e.stopPropagation(); }}
                  disabled={!wallet}
                >
                  {subPlan === plan.id ? 'Current Plan' : 'Subscribe'}
                </button>
              </div>
            ))}
          </div>

          <div className="payment-methods">
            <div className="rent-section-title">
              <span className="section-icon">💳</span>
              Accepted Tokens
            </div>
            <div className="tokens-list">
              {[
                { symbol: 'ETH', name: 'Ethereum', color: '#627EEA' },
                { symbol: 'USDC', name: 'USD Coin', color: '#2775CA' },
                { symbol: 'USDT', name: 'Tether', color: '#26A17B' },
                { symbol: 'MATIC', name: 'Polygon', color: '#8247E5' },
              ].map(token => (
                <div key={token.symbol} className="token-item">
                  <div className="token-dot" style={{ background: token.color }} />
                  <span className="token-symbol">{token.symbol}</span>
                  <span className="token-name">{token.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RentPayment;
