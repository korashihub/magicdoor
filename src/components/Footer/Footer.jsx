import React from 'react'
import { Link, useLocation } from "react-router-dom"

const Footer = () => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <footer className={isHomePage ? "homePage_footer otherPage_footer" : "otherPage_footer"}>
      <div className="container">
        <h4>⬡ MagicDoor</h4>
        <p>The future of real estate investing. Own, trade, and earn from fractional property NFTs on the blockchain.</p>
        <ul>
          <li><Link to={'/'}>Home</Link></li>
          <li><Link to={'/villas'}>Villas</Link></li>
          <li><Link to={'/market'}>NFT Market</Link></li>
          <li><Link to={'/staking'}>Staking</Link></li>
          <li><Link to={'/dex'}>DEX</Link></li>
          <li><Link to={'/termsandconditions'}>Terms</Link></li>
          <li><Link to={'/contact'}>Contact</Link></li>
        </ul>
      </div>
      <div className="container">
        <h4>Connect</h4>
        <p>support@magicdoor.io</p>
        <p>Discord · Twitter · Telegram</p>
        <p style={{marginTop: '16px', fontSize: '12px', opacity: 0.4}}>© 2025 MagicDoor. All rights reserved.<br />Not financial advice. DYOR.</p>
      </div>
    </footer>
  )
}

export default Footer
