import React, { useState, useEffect } from 'react';
import { useWeb3 } from '../../context/Web3Context';
import './Staking.css';

const Staking = () => {
  const { properties, wallet, stakeShares, unstakeShares, claimRewards, calcRewards } = useWeb3();
  const [tick, setTick] = useState(0);

  // Refresh rewards display every 3s
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 3000);
    return () => clearInterval(interval);
  }, []);

  const ownedProperties = properties.filter(p => p.sharesOwned > 0);
  const stakedProperties = ownedProperties.filter(p => p.isStaked);
  const totalStakedValue = stakedProperties.reduce((s, p) => s + p.sharesOwned * p.sharePrice, 0);
  const totalRewards = stakedProperties.reduce((s, p) => s + (calcRewards(p) || 0), 0);
  const avgApy = stakedProperties.length > 0
    ? (stakedProperties.reduce((s, p) => s + p.apy, 0) / stakedProperties.length).toFixed(1)
    : '0.0';

  const formatDuration = (since) => {
    if (!since) return '—';
    const secs = Math.floor((Date.now() - since) / 1000);
    if (secs < 60) return `${secs}s`;
    if (secs < 3600) return `${Math.floor(secs/60)}m ${secs%60}s`;
    return `${Math.floor(secs/3600)}h ${Math.floor((secs%3600)/60)}m`;
  };

  return (
    <div className="staking-page">
      <div className="staking-header">
        <span className="staking-label">YIELD FARMING</span>
        <h1>Staking Dashboard</h1>
        <p>Lock your property NFT shares to earn PROP token rewards. Withdraw anytime with no lock-up period.</p>
      </div>

      {/* Summary stats */}
      <div className="staking-stats">
        <div className="staking-stat">
          <div className="staking-stat__icon">⬡</div>
          <div>
            <span>Total Staked Value</span>
            <strong>{totalStakedValue.toFixed(4)} ETH</strong>
          </div>
        </div>
        <div className="staking-stat">
          <div className="staking-stat__icon reward-icon">◈</div>
          <div>
            <span>Pending Rewards</span>
            <strong className="reward-value">{totalRewards.toFixed(4)} PROP</strong>
          </div>
        </div>
        <div className="staking-stat">
          <div className="staking-stat__icon apy-icon">%</div>
          <div>
            <span>Average APY</span>
            <strong className="apy-value">{avgApy}%</strong>
          </div>
        </div>
        <div className="staking-stat">
          <div className="staking-stat__icon">⬟</div>
          <div>
            <span>Active Stakes</span>
            <strong>{stakedProperties.length} Properties</strong>
          </div>
        </div>
      </div>

      {/* Staking positions */}
      <div className="staking-section">
        <h2>Your Positions</h2>
        {ownedProperties.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⬡</div>
            <h3>No property shares yet</h3>
            <p>Buy NFT shares in the marketplace to start earning yield.</p>
          </div>
        ) : (
          <div className="staking-cards">
            {ownedProperties.map(property => (
              <StakingCard
                key={property.id}
                property={property}
                wallet={wallet}
                onStake={stakeShares}
                onUnstake={unstakeShares}
                onClaim={claimRewards}
                calcRewards={calcRewards}
                formatDuration={formatDuration}
                tick={tick}
              />
            ))}
          </div>
        )}
      </div>

      {/* How it works */}
      <div className="how-it-works">
        <h2>How Staking Works</h2>
        <div className="steps">
          {[
            { step: '01', title: 'Buy NFT Shares', desc: 'Purchase fractional property shares from the NFT marketplace' },
            { step: '02', title: 'Stake Your NFTs', desc: 'Lock shares in our non-custodial smart contract to start earning' },
            { step: '03', title: 'Earn PROP Tokens', desc: 'Accumulate PROP tokens daily based on your stake size and property APY' },
            { step: '04', title: 'Claim Anytime', desc: 'Withdraw rewards and unstake your NFTs at any time with no penalties' },
          ].map(item => (
            <div className="step" key={item.step}>
              <div className="step__num">{item.step}</div>
              <h4>{item.title}</h4>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const StakingCard = ({ property, wallet, onStake, onUnstake, onClaim, calcRewards, formatDuration, tick }) => {
  const rewards = calcRewards(property);
  const valueStaked = (property.sharesOwned * property.sharePrice).toFixed(4);
  const dailyEarnings = ((property.sharesOwned * property.sharePrice * property.apy / 100) / 365 * 1000).toFixed(2);

  return (
    <div className={`staking-card ${property.isStaked ? 'staking-card--active' : ''}`}>
      <div className="staking-card__img">
        <img src={property.image} alt={property.name} />
        {property.isStaked && (
          <div className="staking-pulse">
            <span className="pulse-ring" />
            <span className="pulse-dot" />
          </div>
        )}
      </div>
      <div className="staking-card__content">
        <div className="staking-card__top">
          <div>
            <h3>{property.name}</h3>
            <p className="staking-card__location">{property.location}</p>
          </div>
          <div className={`stake-status ${property.isStaked ? 'staked' : 'unstaked'}`}>
            {property.isStaked ? '● STAKING' : '○ IDLE'}
          </div>
        </div>

        <div className="staking-info-grid">
          <div className="sinfo"><span>Shares Owned</span><strong>{property.sharesOwned}</strong></div>
          <div className="sinfo"><span>Value Staked</span><strong>{valueStaked} ETH</strong></div>
          <div className="sinfo"><span>APY</span><strong className="apy-text">{property.apy}%</strong></div>
          <div className="sinfo"><span>Daily Est.</span><strong className="earn-text">+{dailyEarnings} PROP</strong></div>
          {property.isStaked && (
            <>
              <div className="sinfo"><span>Duration</span><strong>{formatDuration(property.stakedSince)}</strong></div>
              <div className="sinfo reward-highlight"><span>Pending Rewards</span><strong>{rewards.toFixed(4)} PROP</strong></div>
            </>
          )}
        </div>

        <div className="staking-actions">
          {!property.isStaked ? (
            <button className="stake-btn" onClick={() => onStake(property.id)} disabled={!wallet}>
              {wallet ? 'Stake Shares' : 'Connect Wallet'}
            </button>
          ) : (
            <>
              <button className="claim-btn" onClick={() => onClaim(property.id)} disabled={rewards < 0.001}>
                Claim {rewards.toFixed(4)} PROP
              </button>
              <button className="unstake-btn" onClick={() => onUnstake(property.id)}>
                Unstake
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Staking;
