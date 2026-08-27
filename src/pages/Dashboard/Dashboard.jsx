import React from 'react';
import { Link } from 'react-router-dom';
import { useWeb3 } from '../../context/Web3Context';
import { villas } from '../../villas';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import './Dashboard.css';

/**
 * Hybrid Dashboard — Property Overview + Web3 Portfolio side-by-side.
 * Same parchment surface, Outfit type system, unified card system.
 * Web3 column uses gold accent edges only — no dark crypto chrome.
 */
const Dashboard = () => {
  const {
    wallet,
    balance,
    platformBalance,
    portfolioValue,
    properties,
    paymentHistory,
    calcRewards,
  } = useWeb3();

  const ownedProperties = properties.filter((p) => p.sharesOwned > 0);
  const stakedCount = ownedProperties.filter((p) => p.isStaked).length;
  const totalRewards = ownedProperties.reduce((s, p) => s + calcRewards(p), 0);
  const featuredVillas = villas.slice(0, 3);
  const recentPayments = paymentHistory.slice(0, 4);

  return (
    <div className="hybrid-dashboard">
      <header className="hybrid-dashboard__header">
        <div>
          <span className="label-eyebrow">Premium Hybrid Portfolio</span>
          <h1>Your Estate</h1>
          <p className="hybrid-dashboard__lede">
            Physical stays and on-chain ownership — one transparent view.
          </p>
        </div>
        <div className="hybrid-dashboard__header-actions">
          <Button as={Link} to="/contact" variant="primary">
            Schedule a Viewing
          </Button>
          {wallet ? (
            <p className="wallet-addr data-technical">
              <span className="addr-dot" aria-hidden="true" />
              {wallet.slice(0, 10)}…{wallet.slice(-6)}
            </p>
          ) : (
            <p className="connect-hint">Use Connect Wallet in the navigation to unlock your digital deeds.</p>
          )}
        </div>
      </header>

      <div className="hybrid-columns">
        {/* ── Property Overview (Standard) ── */}
        <section className="hybrid-column" aria-labelledby="property-overview-title">
          <div className="hybrid-column__head">
            <div>
              <span className="label-eyebrow">Standard</span>
              <h2 id="property-overview-title">Property Overview</h2>
            </div>
            <Link to="/villas" className="section-link">
              View all villas →
            </Link>
          </div>

          <div className="property-overview-grid">
            {featuredVillas.map((villa) => (
              <Card key={villa.id} variant="property" className="md-card--flush property-mini-card">
                <Link to={`/villa/${villa.id}`} className="property-mini-card__link">
                  <img src={villa.image} alt={villa.name} />
                  <div className="md-card__body">
                    <h3>{villa.name}</h3>
                    <p className="property-mini-card__meta">
                      {villa.location} · {villa.category}
                    </p>
                    <div className="property-mini-card__footer">
                      <span className="data-technical">${villa.dailyRent}/night</span>
                      <span className="property-mini-card__rating">★ {villa.rating}</span>
                    </div>
                  </div>
                </Link>
              </Card>
            ))}
          </div>

          <Card variant="property" className="overview-cta-card">
            <h3>Plan your next stay</h3>
            <p>Browse curated estates and schedule a private viewing with our concierge team.</p>
            <Button as={Link} to="/contact" variant="primary">
              Schedule a Viewing
            </Button>
          </Card>
        </section>

        {/* ── Web3 Portfolio ── */}
        <section className="hybrid-column hybrid-column--web3" aria-labelledby="web3-portfolio-title">
          <div className="hybrid-column__head">
            <div>
              <span className="label-eyebrow label-eyebrow--web3">Digital Ownership</span>
              <h2 id="web3-portfolio-title">Web3 Portfolio</h2>
            </div>
            <Link to="/market" className="section-link section-link--gold">
              Digital deeds →
            </Link>
          </div>

          <div className="web3-stats">
            <Card variant="deed" className="web3-stat web3-stat--featured">
              <span className="label-eyebrow">Portfolio Value</span>
              <div className="web3-stat__value data-technical">
                {portfolioValue.toFixed(4)} ETH
              </div>
              <div className="web3-stat__sub">
                ≈ ${(portfolioValue * 3200).toLocaleString('en-US', { maximumFractionDigits: 0 })} USD
              </div>
            </Card>
            <Card variant="deed" className="web3-stat">
              <span className="label-eyebrow">ETH Balance</span>
              <div className="web3-stat__value data-technical">{balance.toFixed(4)}</div>
            </Card>
            <Card variant="deed" className="web3-stat">
              <span className="label-eyebrow">PROP Tokens</span>
              <div className="web3-stat__value data-technical">{platformBalance.toFixed(2)}</div>
            </Card>
            <Card variant="deed" className="web3-stat">
              <span className="label-eyebrow">Pending Yield</span>
              <div className="web3-stat__value data-technical web3-stat__value--gold">
                {totalRewards.toFixed(4)}
              </div>
            </Card>
          </div>

          <Card variant="deed" className="holdings-panel">
            <div className="section-header">
              <h3>Digital Deeds</h3>
              <span className="data-technical holdings-count">
                {ownedProperties.length} held · {stakedCount} staked
              </span>
            </div>

            {ownedProperties.length === 0 ? (
              <div className="empty-holdings">
                <h4>No digital deeds yet</h4>
                <p>Acquire fractional ownership NFTs — the same estates you can visit in person.</p>
                <Button as={Link} to="/market" variant="web3">
                  Explore Digital Deeds
                </Button>
              </div>
            ) : (
              <ul className="holdings-list">
                {ownedProperties.map((p) => {
                  const value = (p.sharesOwned * p.sharePrice).toFixed(4);
                  const rewards = calcRewards(p);
                  return (
                    <li key={p.id} className="holding-item">
                      <img src={p.image} alt={p.name} />
                      <div className="holding-item__info">
                        <strong>{p.name}</strong>
                        <span>{p.location}</span>
                      </div>
                      <div className="holding-item__shares">
                        <strong className="data-technical">{p.sharesOwned} shares</strong>
                        <span className="data-technical">{value} ETH</span>
                      </div>
                      {p.isStaked && (
                        <div className="holding-staked">
                          <span className="staking-indicator" />
                          Yielding
                          {rewards > 0 && (
                            <span className="reward-tiny data-technical">
                              +{rewards.toFixed(3)} PROP
                            </span>
                          )}
                        </div>
                      )}
                      <div className="holding-apy">
                        <strong className="data-technical">{p.apy}%</strong>
                        <span>APY</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card variant="deed" className="payments-panel">
            <div className="section-header">
              <h3>Recent On-Chain Payments</h3>
              <Link to="/rent" className="section-link section-link--gold">
                Pay rent →
              </Link>
            </div>
            {recentPayments.length === 0 ? (
              <p className="no-payments">No payment history yet</p>
            ) : (
              <ul className="payments-mini">
                {recentPayments.map((p) => (
                  <li key={p.id} className="payment-mini">
                    <div className="payment-mini__check" aria-hidden="true">✓</div>
                    <div className="payment-mini__info">
                      <strong>{p.propertyName}</strong>
                      <span>
                        {new Date(p.timestamp).toLocaleDateString()} · {p.months} mo
                      </span>
                    </div>
                    <strong className="payment-mini__amount data-technical">
                      −{p.amount.toFixed(4)} ETH
                    </strong>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>
      </div>

      <section className="quick-links">
        <h2>Continue Exploring</h2>
        <div className="quick-links-grid">
          {[
            { to: '/market', title: 'Digital Deeds', desc: 'Fractional ownership of luxury estates', web3: true },
            { to: '/staking', title: 'Yield Staking', desc: 'Earn PROP from held deeds', web3: true },
            { to: '/rent', title: 'Rent Payments', desc: 'Settle stays on-chain with clarity', web3: true },
            { to: '/dex', title: 'Share Exchange', desc: 'Trade property shares privately', web3: true },
          ].map((link) => (
            <Card
              key={link.to}
              as={Link}
              to={link.to}
              variant={link.web3 ? 'deed' : 'property'}
              className="quick-link"
            >
              <strong>{link.title}</strong>
              <p>{link.desc}</p>
              <span className="quick-link__arrow">→</span>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
