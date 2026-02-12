import React from 'react';

const StatusBadge = ({ status, className = '' }) => {
  const statusConfig = {
    pending: {
      label: 'Pending',
      className: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    },
    confirmed: {
      label: 'Confirmed',
      className: 'bg-green-100 text-green-800 border-green-300',
    },
    cancelled: {
      label: 'Cancelled',
      className: 'bg-red-100 text-red-800 border-red-300',
    },
    success: {
      label: 'Success',
      className: 'bg-green-100 text-green-800 border-green-300',
    },
    failed: {
      label: 'Failed',
      className: 'bg-red-100 text-red-800 border-red-300',
    },
  };

  const config = statusConfig[status] || {
    label: status,
    className: 'bg-gray-100 text-gray-800 border-gray-300',
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${config.className} ${className}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
