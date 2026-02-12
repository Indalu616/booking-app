import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import * as bookingService from '../services/bookingService';
import * as notificationService from '../services/notificationService';
import { formatCurrency, formatDate, daysBetween } from '../utils/helpers';
import Card from '../components/Card';
import Button from '../components/Button';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';

const Booking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [item, setItem] = useState(location.state?.item);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/booking', message: 'Please login to create a booking' } });
      return;
    }

    if (!item) {
      navigate('/search');
      return;
    }
  }, [isAuthenticated, item, navigate]);

  const calculateTotal = () => {
    if (!item) return 0;
    
    if (item.type === 'hotel') {
      const nights = daysBetween(item.checkIn, item.checkOut);
      return item.pricePerNight * nights * (item.rooms || 1);
    }
    
    return item.price;
  };

  const handleCreateBooking = async () => {
    setError('');
    setLoading(true);

    try {
      const totalAmount = calculateTotal();
      const newBooking = await bookingService.createBooking({
        itemId: item.id,
        itemType: item.type,
        itemData: item,
        totalAmount,
        currency: 'USD',
      });

      // Send notifications
      await notificationService.sendBookingNotification(newBooking);

      setBooking(newBooking);
      navigate('/payment', { state: { booking: newBooking } });
    } catch (err) {
      setError(err.message || 'Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!item) {
    return null;
  }

  const total = calculateTotal();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Booking Summary</h1>

        {error && (
          <Alert type="error" message={error} onClose={() => setError('')} className="mb-6" />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Booking Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Booking Details</h2>

              <div className="space-y-4">
                {item.type === 'flight' && (
                  <>
                    <div>
                      <div className="text-sm text-gray-600">Route</div>
                      <div className="text-lg font-semibold">
                        {item.origin} → {item.destination}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">Departure</div>
                        <div className="font-medium">{formatDate(item.departureDate)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Return</div>
                        <div className="font-medium">{formatDate(item.returnDate)}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">Airline</div>
                        <div className="font-medium">{item.airline}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Class</div>
                        <div className="font-medium">{item.class}</div>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Duration</div>
                      <div className="font-medium">{item.duration}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Stops</div>
                      <div className="font-medium">{item.stops}</div>
                    </div>
                  </>
                )}

                {item.type === 'hotel' && (
                  <>
                    <div>
                      <div className="text-sm text-gray-600">Hotel</div>
                      <div className="text-lg font-semibold">{item.name}</div>
                      <div className="text-sm text-gray-600">{item.location}, {item.country}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">Check-in</div>
                        <div className="font-medium">{formatDate(item.checkIn)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Check-out</div>
                        <div className="font-medium">{formatDate(item.checkOut)}</div>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Nights</div>
                      <div className="font-medium">
                        {daysBetween(item.checkIn, item.checkOut)} nights
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">Rooms</div>
                        <div className="font-medium">{item.rooms || 1}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Guests</div>
                        <div className="font-medium">{item.guests || 1}</div>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Amenities</div>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {item.amenities?.map((amenity, idx) => (
                          <span key={idx} className="bg-gray-100 px-2 py-1 rounded text-xs">
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {item.type === 'package' && (
                  <>
                    <div>
                      <div className="text-sm text-gray-600">Package</div>
                      <div className="text-lg font-semibold">{item.title}</div>
                      <div className="text-sm text-gray-600">{item.location}, {item.country}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-600">Start Date</div>
                        <div className="font-medium">{formatDate(item.startDate)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">End Date</div>
                        <div className="font-medium">{formatDate(item.endDate)}</div>
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Duration</div>
                      <div className="font-medium">{item.duration}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Includes</div>
                      <ul className="list-disc list-inside mt-1">
                        {item.includes?.map((inc, idx) => (
                          <li key={idx} className="text-sm">{inc}</li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </div>
            </Card>
          </div>

          {/* Price Summary */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-20">
              <h2 className="text-xl font-semibold mb-4">Price Summary</h2>

              <div className="space-y-3 mb-4">
                {item.type === 'hotel' ? (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        {item.pricePerNight} × {daysBetween(item.checkIn, item.checkOut)} nights
                      </span>
                      <span className="font-medium">
                        {formatCurrency(item.pricePerNight * daysBetween(item.checkIn, item.checkOut))}
                      </span>
                    </div>
                    {item.rooms > 1 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">× {item.rooms} rooms</span>
                        <span className="font-medium">
                          {formatCurrency(total)}
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Base Price</span>
                    <span className="font-medium">{formatCurrency(item.price)}</span>
                  </div>
                )}

                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold">Total</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                className="w-full"
                onClick={handleCreateBooking}
                loading={loading}
                disabled={loading}
              >
                Continue to Payment
              </Button>

              <p className="text-xs text-gray-500 mt-4 text-center">
                By continuing, you agree to our terms and conditions
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;
