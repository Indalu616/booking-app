import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as bookingService from '../services/bookingService';
import * as paymentService from '../services/paymentService';
import * as notificationService from '../services/notificationService';
import { formatCurrency, formatDate, formatDateTime } from '../utils/helpers';
import Card from '../components/Card';
import Button from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings'); // bookings, payments, notifications

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    const userBookings = bookingService.getUserBookings();
    const userPayments = paymentService.getUserPayments();
    const userNotifications = notificationService.getUserNotifications();

    setBookings(userBookings);
    setPayments(userPayments);
    setNotifications(userNotifications);
    setLoading(false);
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await bookingService.cancelBooking(bookingId);
      loadData();
    } catch (error) {
      alert('Failed to cancel booking: ' + error.message);
    }
  };

  const handleMarkNotificationRead = (notificationId) => {
    notificationService.markNotificationAsRead(notificationId);
    loadData();
  };

  const handleMarkAllRead = () => {
    notificationService.markAllNotificationsAsRead();
    loadData();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600">Manage your bookings, payments, and notifications</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('bookings')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'bookings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Bookings ({bookings.length})
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'payments'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Payments ({payments.length})
            </button>
            <button
              onClick={() => setActiveTab('notifications')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'notifications'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                  {unreadCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div>
            {bookings.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h3>
                <p className="text-gray-600 mb-4">Start exploring and book your next adventure!</p>
                <Button onClick={() => navigate('/search')}>Search Travel Options</Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {bookings.map((booking) => (
                  <Card key={booking.id} className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {booking.itemType === 'flight'
                              ? `${booking.itemData.origin} → ${booking.itemData.destination}`
                              : booking.itemType === 'hotel'
                              ? booking.itemData.name
                              : booking.itemData.title}
                          </h3>
                          <StatusBadge status={booking.status} />
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>Booking ID: <span className="font-mono">{booking.id}</span></div>
                          <div>Created: {formatDateTime(booking.createdAt)}</div>
                          {booking.itemType === 'flight' && (
                            <>
                              <div>Departure: {formatDate(booking.itemData.departureDate)}</div>
                              <div>Return: {formatDate(booking.itemData.returnDate)}</div>
                            </>
                          )}
                          {booking.itemType === 'hotel' && (
                            <>
                              <div>Check-in: {formatDate(booking.itemData.checkIn)}</div>
                              <div>Check-out: {formatDate(booking.itemData.checkOut)}</div>
                            </>
                          )}
                          {booking.itemType === 'package' && (
                            <>
                              <div>Start: {formatDate(booking.itemData.startDate)}</div>
                              <div>End: {formatDate(booking.itemData.endDate)}</div>
                            </>
                          )}
                        </div>
                        <div className="mt-3">
                          <span className="text-2xl font-bold text-blue-600">
                            {formatCurrency(booking.totalAmount, booking.currency)}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        {booking.status === 'pending' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate('/payment', { state: { booking } })}
                          >
                            Complete Payment
                          </Button>
                        )}
                        {booking.status !== 'cancelled' && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleCancelBooking(booking.id)}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div>
            {payments.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v7a3 3 0 003 3z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No payments yet</h3>
                <p className="text-gray-600">Payment history will appear here</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {payments.map((payment) => (
                  <Card key={payment.id} className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Payment for Booking {payment.bookingId}
                          </h3>
                          <StatusBadge status={payment.status} />
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>Transaction ID: <span className="font-mono">{payment.transactionId}</span></div>
                          <div>Method: <span className="capitalize">{payment.method}</span></div>
                          <div>Date: {formatDateTime(payment.createdAt)}</div>
                          {payment.failureReason && (
                            <div className="text-red-600">Reason: {payment.failureReason}</div>
                          )}
                        </div>
                        <div className="mt-3">
                          <span className="text-2xl font-bold text-gray-900">
                            {formatCurrency(payment.amount, payment.currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div>
            {notifications.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No notifications</h3>
                <p className="text-gray-600">You're all caught up!</p>
              </Card>
            ) : (
              <>
                {unreadCount > 0 && (
                  <div className="mb-4 flex justify-end">
                    <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
                      Mark all as read
                    </Button>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-4">
                  {notifications.map((notification) => (
                    <Card
                      key={notification.id}
                      className={`p-4 cursor-pointer transition-all ${
                        !notification.read ? 'bg-blue-50 border-blue-200' : ''
                      }`}
                      onClick={() => handleMarkNotificationRead(notification.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-gray-900">{notification.title}</h4>
                            {!notification.read && (
                              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">{notification.message}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-gray-500 capitalize">{notification.type}</span>
                            <span className="text-xs text-gray-400">•</span>
                            <span className="text-xs text-gray-500">{formatDateTime(notification.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
