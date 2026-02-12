/**
 * Booking service
 * Handles booking creation, retrieval, and cancellation
 */

import { storage, STORAGE_KEYS } from '../utils/localStorage';
import { generateBookingId, delay } from '../utils/helpers';

/**
 * Get all bookings
 */
const getBookings = () => {
  return storage.get(STORAGE_KEYS.BOOKINGS) || [];
};

/**
 * Save bookings
 */
const saveBookings = (bookings) => {
  storage.set(STORAGE_KEYS.BOOKINGS, bookings);
};

/**
 * Create a new booking
 */
export const createBooking = async (bookingData) => {
  await delay(1000); // Simulate network delay

  const bookings = getBookings();
  const user = storage.get(STORAGE_KEYS.USER);

  if (!user) {
    throw new Error('User must be authenticated to create a booking');
  }

  const booking = {
    id: generateBookingId(),
    userId: user.id,
    itemId: bookingData.itemId,
    itemType: bookingData.itemType,
    itemData: bookingData.itemData,
    status: 'pending',
    createdAt: new Date().toISOString(),
    totalAmount: bookingData.totalAmount,
    currency: bookingData.currency || 'USD',
    paymentId: null,
  };

  bookings.push(booking);
  saveBookings(bookings);

  return booking;
};

/**
 * Get bookings for current user
 */
export const getUserBookings = () => {
  const bookings = getBookings();
  const user = storage.get(STORAGE_KEYS.USER);

  if (!user) {
    return [];
  }

  return bookings.filter(b => b.userId === user.id);
};

/**
 * Get booking by ID
 */
export const getBookingById = (bookingId) => {
  const bookings = getBookings();
  const user = storage.get(STORAGE_KEYS.USER);

  if (!user) {
    return null;
  }

  const booking = bookings.find(b => b.id === bookingId && b.userId === user.id);
  return booking || null;
};

/**
 * Update booking status
 */
export const updateBookingStatus = (bookingId, status) => {
  const bookings = getBookings();
  const user = storage.get(STORAGE_KEYS.USER);

  if (!user) {
    throw new Error('User must be authenticated');
  }

  const bookingIndex = bookings.findIndex(b => b.id === bookingId && b.userId === user.id);
  
  if (bookingIndex === -1) {
    throw new Error('Booking not found');
  }

  bookings[bookingIndex].status = status;
  bookings[bookingIndex].updatedAt = new Date().toISOString();
  
  saveBookings(bookings);
  
  return bookings[bookingIndex];
};

/**
 * Cancel a booking
 */
export const cancelBooking = async (bookingId) => {
  await delay(800);
  return updateBookingStatus(bookingId, 'cancelled');
};

/**
 * Confirm a booking (after payment)
 */
export const confirmBooking = (bookingId, paymentId) => {
  const bookings = getBookings();
  const user = storage.get(STORAGE_KEYS.USER);

  if (!user) {
    throw new Error('User must be authenticated');
  }

  const bookingIndex = bookings.findIndex(b => b.id === bookingId && b.userId === user.id);
  
  if (bookingIndex === -1) {
    throw new Error('Booking not found');
  }

  bookings[bookingIndex].status = 'confirmed';
  bookings[bookingIndex].paymentId = paymentId;
  bookings[bookingIndex].confirmedAt = new Date().toISOString();
  bookings[bookingIndex].updatedAt = new Date().toISOString();
  
  saveBookings(bookings);
  
  return bookings[bookingIndex];
};
