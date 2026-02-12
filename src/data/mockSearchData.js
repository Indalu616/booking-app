/**
 * Mock search data for flights, hotels, and travel packages
 */

const cities = [
  { code: 'NYC', name: 'New York', country: 'USA' },
  { code: 'LAX', name: 'Los Angeles', country: 'USA' },
  { code: 'LON', name: 'London', country: 'UK' },
  { code: 'PAR', name: 'Paris', country: 'France' },
  { code: 'TOK', name: 'Tokyo', country: 'Japan' },
  { code: 'SYD', name: 'Sydney', country: 'Australia' },
  { code: 'ROM', name: 'Rome', country: 'Italy' },
  { code: 'BKK', name: 'Bangkok', country: 'Thailand' },
  { code: 'DXB', name: 'Dubai', country: 'UAE' },
  { code: 'SIN', name: 'Singapore', country: 'Singapore' },
];

const airlines = ['American Airlines', 'Delta', 'United', 'British Airways', 'Emirates', 'Qatar Airways', 'Lufthansa', 'Air France'];
const hotelChains = ['Marriott', 'Hilton', 'Hyatt', 'InterContinental', 'Four Seasons', 'Ritz-Carlton', 'Westin', 'Sheraton'];

const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];
const getRandomPrice = (min, max) => Math.floor(Math.random() * (max - min) + min);

// Generate flights
const generateFlights = () => {
  const flights = [];
  for (let i = 0; i < 50; i++) {
    const origin = getRandomItem(cities);
    let destination = getRandomItem(cities);
    while (destination.code === origin.code) {
      destination = getRandomItem(cities);
    }
    
    const departureDate = new Date();
    departureDate.setDate(departureDate.getDate() + Math.floor(Math.random() * 30) + 1);
    const returnDate = new Date(departureDate);
    returnDate.setDate(returnDate.getDate() + Math.floor(Math.random() * 14) + 1);

    flights.push({
      id: `FL-${i + 1}`,
      type: 'flight',
      airline: getRandomItem(airlines),
      origin: origin.name,
      originCode: origin.code,
      destination: destination.name,
      destinationCode: destination.code,
      departureDate: departureDate.toISOString(),
      returnDate: returnDate.toISOString(),
      price: getRandomPrice(300, 2000),
      duration: `${Math.floor(Math.random() * 12) + 4}h ${Math.floor(Math.random() * 60)}m`,
      stops: Math.random() > 0.6 ? 'Non-stop' : `${Math.floor(Math.random() * 2) + 1} stop(s)`,
      class: getRandomItem(['Economy', 'Business', 'First']),
      image: `https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400&h=300&fit=crop`,
    });
  }
  return flights;
};

// Generate hotels
const generateHotels = () => {
  const hotels = [];
  for (let i = 0; i < 50; i++) {
    const city = getRandomItem(cities);
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + Math.floor(Math.random() * 30) + 1);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + Math.floor(Math.random() * 7) + 1);

    hotels.push({
      id: `HT-${i + 1}`,
      type: 'hotel',
      name: `${getRandomItem(hotelChains)} ${city.name}`,
      location: city.name,
      country: city.country,
      checkIn: checkIn.toISOString(),
      checkOut: checkOut.toISOString(),
      price: getRandomPrice(80, 500),
      pricePerNight: getRandomPrice(80, 500),
      rating: (Math.random() * 2 + 3).toFixed(1),
      reviews: Math.floor(Math.random() * 5000) + 100,
      amenities: ['Wi-Fi', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Parking'].slice(0, Math.floor(Math.random() * 4) + 3),
      rooms: Math.floor(Math.random() * 3) + 1,
      guests: Math.floor(Math.random() * 3) + 1,
      image: `https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop`,
    });
  }
  return hotels;
};

// Generate travel packages
const generatePackages = () => {
  const packages = [];
  for (let i = 0; i < 30; i++) {
    const city = getRandomItem(cities);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + Math.floor(Math.random() * 30) + 1);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + Math.floor(Math.random() * 10) + 3);

    packages.push({
      id: `PK-${i + 1}`,
      type: 'package',
      title: `${city.name} Adventure Package`,
      location: city.name,
      country: city.country,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      duration: `${Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24))} days`,
      price: getRandomPrice(800, 5000),
      originalPrice: getRandomPrice(1000, 6000),
      discount: Math.floor(Math.random() * 30) + 10,
      includes: ['Flight', 'Hotel', 'Breakfast', 'Airport Transfer', 'City Tour'],
      rating: (Math.random() * 2 + 3).toFixed(1),
      reviews: Math.floor(Math.random() * 2000) + 50,
      image: `https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop`,
    });
  }
  return packages;
};

export const mockSearchData = {
  flights: generateFlights(),
  hotels: generateHotels(),
  packages: generatePackages(),
};

export const getAllSearchData = () => {
  return [...mockSearchData.flights, ...mockSearchData.hotels, ...mockSearchData.packages];
};
