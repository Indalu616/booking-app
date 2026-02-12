/**
 * Notification service
 * Handles notification creation and management
 */

import { storage, STORAGE_KEYS } from '../utils/localStorage';
import { generateId, delay } from '../utils/helpers';

/**
 * Get all notifications
 */
const getNotifications = () => {
  return storage.get(STORAGE_KEYS.NOTIFICATIONS) || [];
};

/**
 * Save notifications
 */
const saveNotifications = (notifications) => {
  storage.set(STORAGE_KEYS.NOTIFICATIONS, notifications);
};

/**
 * Create a notification
 */
export const createNotification = (notificationData) => {
  const notifications = getNotifications();
  const user = storage.get(STORAGE_KEYS.USER);

  if (!user) {
    return;
  }

  const notification = {
    id: generateId(),
    userId: user.id,
    type: notificationData.type, // 'email', 'sms', 'in-app'
    category: notificationData.category, // 'booking', 'payment', 'system'
    title: notificationData.title,
    message: notificationData.message,
    read: false,
    createdAt: new Date().toISOString(),
    metadata: notificationData.metadata || {},
  };

  notifications.push(notification);
  saveNotifications(notifications);

  return notification;
};

/**
 * Get notifications for current user
 */
export const getUserNotifications = () => {
  const notifications = getNotifications();
  const user = storage.get(STORAGE_KEYS.USER);

  if (!user) {
    return [];
  }

  return notifications
    .filter(n => n.userId === user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = (notificationId) => {
  const notifications = getNotifications();
  const notification = notifications.find(n => n.id === notificationId);

  if (notification) {
    notification.read = true;
    notification.readAt = new Date().toISOString();
    saveNotifications(notifications);
  }
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = () => {
  const notifications = getNotifications();
  const user = storage.get(STORAGE_KEYS.USER);

  if (!user) {
    return;
  }

  notifications.forEach(n => {
    if (n.userId === user.id && !n.read) {
      n.read = true;
      n.readAt = new Date().toISOString();
    }
  });

  saveNotifications(notifications);
};

/**
 * Get unread notification count
 */
export const getUnreadCount = () => {
  const notifications = getUserNotifications();
  return notifications.filter(n => !n.read).length;
};

/**
 * Send booking notification
 */
export const sendBookingNotification = async (booking) => {
  await delay(500);
  
  createNotification({
    type: 'in-app',
    category: 'booking',
    title: 'Booking Created',
    message: `Your booking ${booking.id} has been created successfully.`,
    metadata: { bookingId: booking.id },
  });

  // Simulate email notification
  createNotification({
    type: 'email',
    category: 'booking',
    title: 'Booking Confirmation Email',
    message: `We've sent a confirmation email for booking ${booking.id}.`,
    metadata: { bookingId: booking.id },
  });
};

/**
 * Send payment notification
 */
export const sendPaymentNotification = async (payment) => {
  await delay(500);
  
  if (payment.status === 'success') {
    createNotification({
      type: 'in-app',
      category: 'payment',
      title: 'Payment Successful',
      message: `Your payment of ${payment.currency} ${payment.amount} was processed successfully.`,
      metadata: { paymentId: payment.id, bookingId: payment.bookingId },
    });

    createNotification({
      type: 'email',
      category: 'payment',
      title: 'Payment Receipt',
      message: `Payment receipt has been sent to your email for transaction ${payment.transactionId}.`,
      metadata: { paymentId: payment.id },
    });
  } else {
    createNotification({
      type: 'in-app',
      category: 'payment',
      title: 'Payment Failed',
      message: `Payment failed: ${payment.failureReason}. Please try again.`,
      metadata: { paymentId: payment.id, bookingId: payment.bookingId },
    });
  }
};
