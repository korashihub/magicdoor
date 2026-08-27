import React from 'react';
import './Button.css';

/**
 * Unified CTA — Standard (forest) and Web3 (gold) share identical geometry.
 * Only the accent color differs.
 */
const Button = ({
  children,
  variant = 'primary',
  as: Component = 'button',
  className = '',
  type = 'button',
  ...props
}) => {
  const classes = ['md-btn', `md-btn--${variant}`, className].filter(Boolean).join(' ');
  return (
    <Component className={classes} type={Component === 'button' ? type : undefined} {...props}>
      {children}
    </Component>
  );
};

export default Button;
