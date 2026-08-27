import React from 'react';
import './Card.css';

/**
 * Unified Card System
 * Property cards and Digital Deed cards share radius, shadow, and padding.
 * Web3/deed cards get a 2px gold left border — the only visual differentiator.
 */
const Card = ({
  children,
  variant = 'property',
  className = '',
  as: Component = 'div',
  ...props
}) => {
  const classes = [
    'md-card',
    variant === 'deed' ? 'md-card--deed' : 'md-card--property',
    className,
  ].filter(Boolean).join(' ');

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
};

export default Card;
