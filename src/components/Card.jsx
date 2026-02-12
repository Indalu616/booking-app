import React from 'react';

const Card = ({ children, className = '', hover = false, onClick, variant = 'default', ...props }) => {
  const variants = {
    default: 'bg-white border border-gray-200/50',
    elevated: 'bg-white border border-gray-200/50 shadow-lg',
    glass: 'glass border border-white/20',
    gradient: 'bg-gradient-to-br from-white to-gray-50 border border-gray-200/50',
  };

  return (
    <div
      className={`
        rounded-2xl overflow-hidden
        ${variants[variant]}
        ${hover ? 'hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${!hover && !onClick ? 'shadow-md' : 'shadow-lg'}
        transition-all duration-300
        ${className}
      `}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
