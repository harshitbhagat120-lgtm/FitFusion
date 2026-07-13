import React from 'react';

/**
 * Reusable Card component with glassmorphism layout and border accent
 * @param {object} props - component props
 * @param {string} props.title - Card header title
 * @param {string} props.categoryClass - accent category class (e.g. card-underweight, card-normal)
 * @param {React.ReactNode} props.children - child elements
 * @param {string} [props.className] - optional additional class names
 */
export default function Card({ title, categoryClass = '', children, className = '' }) {
  return (
    <div className={`glass-card ${categoryClass} ${className}`}>
      {title && <h3 className="card-title">{title}</h3>}
      {children}
    </div>
  );
}
