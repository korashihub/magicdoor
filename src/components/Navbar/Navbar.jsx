import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { RxHamburgerMenu, RxCross2 } from "react-icons/rx";
import WalletButton from "../Web3/WalletButton";
import "./Navbar.css";

const web3Links = [
  { path: "/dashboard", label: "My Estate" },
  { path: "/market", label: "NFT Market" },
  { path: "/staking", label: "Staking" },
  { path: "/rent", label: "Rent" },
  { path: "/dex", label: "DEX" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isWeb3Page = web3Links.some(l => location.pathname.startsWith(l.path));

  return (
    <>
      <nav className={`nav ${open ? "show" : ""} ${isWeb3Page ? "nav--hybrid" : ""}`}>
        <div className="nav__left">
          <div className="logo" onClick={() => { navigate("/"); setOpen(false); }}>
            <span className="logo-icon">⬡</span>
            <span className="logo-text">MAGICDOOR</span>
          </div>
        </div>

        <ul className="nav__links">
          <li><Link to="/aboutus" onClick={() => setOpen(false)}>About</Link></li>
          <li><Link to="/villas" onClick={() => setOpen(false)}>Villas</Link></li>
          {web3Links.map(l => (
            <li key={l.path}>
              <Link
                to={l.path}
                className={`web3-link ${location.pathname === l.path ? "active" : ""}`}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li><Link to="/contact" onClick={() => setOpen(false)}>Contact</Link></li>
        </ul>

        <div className="nav__right">
          <WalletButton />
          <button className="hamburger" onClick={() => setOpen(o => !o)} aria-label="Menu">
            {open ? <RxCross2 /> : <RxHamburgerMenu />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div className="mobile-drawer">
          <div className="mobile-drawer__section">
            <span className="mobile-section-label">Navigation</span>
            {[{ path: "/", label: "Home" }, { path: "/aboutus", label: "About Us" }, { path: "/villas", label: "Villas" }].map(l => (
              <Link key={l.path} to={l.path} className="mobile-link" onClick={() => setOpen(false)}>{l.label}</Link>
            ))}
          </div>
          <div className="mobile-drawer__section">
            <span className="mobile-section-label">Web3</span>
            {web3Links.map(l => (
              <Link key={l.path} to={l.path} className={`mobile-link web3 ${location.pathname === l.path ? "active" : ""}`} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            <Link to="/contact" className="mobile-link" onClick={() => setOpen(false)}>Contact</Link>
          </div>
          <div className="mobile-drawer__wallet">
            <WalletButton />
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
