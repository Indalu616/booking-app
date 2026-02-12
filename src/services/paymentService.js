/**
 * Payment service
 * Handles payment processing simulation
 */

import { storage, STORAGE_KEYS } from '../utils/localStorage';
import { generateId, delay } from '../utils/helpers';

/**
 * Get all payments
 */
const getPayments = () => {
  return storage.get(STORAGE_KEYS.PAYMENTS) || [];
};

/**
 * Save payments
 */
const savePayments = (payments) => {
  storage.set(STORAGE_KEYS.PAYMENTS, payments);
};

/**
 * Process payment
 * Simulates payment processing with random success/failure
 */
export const processPayment = async (paymentData) => {
  await delay(2000); // Simulate payment processing delay

  const payments = getPayments();
  const user = storage.get(STORAGE_KEYS.USER);

  if (!user) {
    throw new Error('User must be authenticated');
  }

  // Check for duplicate payment (idempotency)
  const existingPayment = payments.find(
    p => p.bookingId === paymentData.bookingId && p.status === 'success'
  );

  if (existingPayment) {
    throw new Error('Payment already processed for this booking');
  }

  // Simulate payment success/failure (90% success rate)
  const isSuccess = Math.random() > 0.1;

  const payment = {
    id: generateId(),
    userId: user.id,
    bookingId: paymentData.bookingId,
    amount: paymentData.amount,
    currency: paymentData.currency || 'USD',
    method: paymentData.method,
    status: isSuccess ? 'success' : 'failed',
    transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    failureReason: isSuccess ? null : getRandomFailureReason(),
  };

  payments.push(payment);
  savePayments(payments);

  return payment;
};

/**
 * Get random failure reason
 */
const getRandomFailureReason = () => {
  const reasons = [
    'Insufficient funds',
    'Card declined',
    'Invalid card details',
    'Network error',
    'Payment gateway timeout',
  ];
  return reasons[Math.floor(Math.random() * reasons.length)];
};

/**
 * Get payments for current user
 */
export const getUserPayments = () => {
  const payments = getPayments();
  const user = storage.get(STORAGE_KEYS.USER);

  if (!user) {
    return [];
  }

  return payments.filter(p => p.userId === user.id);
};

/**
 * Get payment by ID
 */
export const getPaymentById = (paymentId) => {
  const payments = getPayments();
  return payments.find(p => p.id === paymentId) || null;
};
