import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { Web3Provider } from './context/Web3Context';

import Home from './components/Home/Home';
import AboutUs from './components/AboutUs/AboutUs';
import Contact from './components/Contact/Contact';
import Villas from './components/Villa/Villas';
import SingleVilla from './components/Villa/SingleVilla';
import TermsAndConditions from './components/TermsAndConditions/TermsAndConditions';

import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import TxToast from './components/Web3/TxToast';

import Dashboard from './pages/Dashboard/Dashboard';
import NFTMarket from './pages/NFTMarket/NFTMarket';
import Staking from './pages/Staking/Staking';
import RentPayment from './pages/RentPayment/RentPayment';
import DEX from './pages/DEX/DEX';

import './components/ui/Button.css';
import './components/ui/Card.css';
import './App.css'

const App = () => {
  return (
    <ThemeProvider>
      <Web3Provider>
        <Router>
          <Navbar />
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/aboutus' element={<AboutUs />} />
            <Route path='/contact' element={<Contact />} />
            <Route path='/termsandconditions' element={<TermsAndConditions />} />
            <Route path='/villas' element={<Villas />} />
            <Route path='/villa/:id' element={<SingleVilla />} />

            <Route path='/dashboard' element={<Dashboard />} />
            <Route path='/market' element={<NFTMarket />} />
            <Route path='/staking' element={<Staking />} />
            <Route path='/rent' element={<RentPayment />} />
            <Route path='/dex' element={<DEX />} />
          </Routes>
          <Footer />
          <TxToast />
        </Router>
      </Web3Provider>
    </ThemeProvider>
  )
}

export default App
