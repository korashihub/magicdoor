import React from 'react';
import { useWeb3 } from '../../context/Web3Context';
import './TxToast.css';

const icons = {
  success: '✓',
  error: '✕',
  pending: '⟳',
  info: 'ℹ',
};

const TxToast = () => {
  const { txToasts } = useWeb3();
  return (
    <div className="toast-container">
      {txToasts.map(toast => (
        <div key={toast.id} className={`toast toast--${toast.type}`}>
          <div className={`toast__icon toast__icon--${toast.type}`}>
            <span className={toast.type === 'pending' ? 'spin' : ''}>{icons[toast.type]}</span>
          </div>
          <div className="toast__content">
            <div className="toast__title">{toast.title}</div>
            <div className="toast__message">{toast.message}</div>
          </div>
          <div className="toast__bar" />
        </div>
      ))}
    </div>
  );
};

export default TxToast;
