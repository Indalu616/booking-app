import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllSearchData } from '../data/mockSearchData';
import { storage, STORAGE_KEYS } from '../utils/localStorage';
import { formatCurrency, formatDate } from '../utils/helpers';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';

const Search = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [searchData] = useState(getAllSearchData());
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    type: 'all',
    location: location.state?.searchQuery || '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'price',
  });
  const [results, setResults] = useState([]);
  const [showFilters, setShowFilters] = useState(true);

  const performSearch = useCallback(async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    let filtered = [...searchData];

    if (filters.type !== 'all') {
      filtered = filtered.filter(item => item.type === filters.type);
    }

    if (filters.location) {
      const locationLower = filters.location.toLowerCase();
      filtered = filtered.filter(item => {
        const location = item.location || item.origin || item.destination || '';
        return location.toLowerCase().includes(locationLower);
      });
    }

    if (filters.minPrice) {
      filtered = filtered.filter(item => item.price >= Number(filters.minPrice));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(item => item.price <= Number(filters.maxPrice));
    }

    filtered.sort((a, b) => {
      if (filters.sortBy === 'price') {
        return a.price - b.price;
      } else if (filters.sortBy === 'rating') {
        return (b.rating || 0) - (a.rating || 0);
      } else if (filters.sortBy === 'date') {
        const dateA = new Date(a.departureDate || a.checkIn || a.startDate || 0);
        const dateB = new Date(b.departureDate || b.checkIn || b.startDate || 0);
        return dateA - dateB;
      }
      return 0;
    });

    setResults(filtered);
    storage.set(STORAGE_KEYS.SEARCH_CACHE, filtered);
    setLoading(false);
  }, [filters, searchData]);

  useEffect(() => {
    const cached = storage.get(STORAGE_KEYS.SEARCH_CACHE);
    if (cached && !location.state?.searchQuery) {
      setResults(cached);
    } else {
      performSearch();
    }
  }, []);

  useEffect(() => {
    performSearch();
  }, [performSearch]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleBook = (item) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/search', message: 'Please login to book' } });
      return;
    }
    navigate('/booking', { state: { item } });
  };

  const getItemTitle = (item) => {
    if (item.type === 'flight') {
      return `${item.origin} → ${item.destination}`;
    } else if (item.type === 'hotel') {
      return item.name;
    } else {
      return item.title;
    }
  };

  const getItemSubtitle = (item) => {
    if (item.type === 'flight') {
      return `${item.airline} • ${item.class}`;
    } else if (item.type === 'hotel') {
      return `${item.location}, ${item.country}`;
    } else {
      return `${item.location}, ${item.country}`;
    }
  };

  const typeOptions = [
    { value: 'all', label: 'All Types', icon: '🌍' },
    { value: 'flight', label: 'Flights', icon: '✈️' },
    { value: 'hotel', label: 'Hotels', icon: '🏨' },
    { value: 'package', label: 'Packages', icon: '🎒' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-3">
            Discover Your Next <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Adventure</span>
          </h1>
          <p className="text-lg text-gray-600">Find flights, hotels, and travel packages tailored to you</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <Card variant="elevated" className="p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>

              <div className={`space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                {/* Type Filter */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Type</label>
                  <div className="space-y-2">
                    {typeOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleFilterChange('type', option.value)}
                        className={`
                          w-full p-3 rounded-xl text-left transition-all duration-200
                          ${filters.type === option.value
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                          }
                        `}
                      >
                        <span className="mr-2">{option.icon}</span>
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Location Filter */}
                <Input
                  label="Location"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  placeholder="City or country"
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  }
                />

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Price Range</label>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      type="number"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                      placeholder="Min"
                    />
                    <Input
                      type="number"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                      placeholder="Max"
                    />
                  </div>
                </div>

                {/* Sort By */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Sort By</label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-400 bg-white"
                  >
                    <option value="price">Price: Low to High</option>
                    <option value="rating">Rating: High to Low</option>
                    <option value="date">Date: Earliest</option>
                  </select>
                </div>

                {/* Clear Filters */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setFilters({
                      type: 'all',
                      location: '',
                      minPrice: '',
                      maxPrice: '',
                      sortBy: 'price',
                    });
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </Card>
          </div>

          {/* Results */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <LoadingSpinner size="lg" />
              </div>
            ) : results.length === 0 ? (
              <Card variant="elevated" className="p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No results found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your filters to find more options</p>
                <Button onClick={() => {
                  setFilters({
                    type: 'all',
                    location: '',
                    minPrice: '',
                    maxPrice: '',
                    sortBy: 'price',
                  });
                }}>
                  Clear All Filters
                </Button>
              </Card>
            ) : (
              <>
                <div className="mb-6 flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Found <span className="font-semibold text-gray-900">{results.length}</span> result{results.length !== 1 ? 's' : ''}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.map((item) => (
                    <Card key={item.id} hover onClick={() => handleBook(item)} className="overflow-hidden">
                      <div className="relative h-48 bg-gradient-to-br from-blue-400 to-purple-500">
                        <img
                          src={item.image}
                          alt={getItemTitle(item)}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/400x300?text=Travel';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                        <div className="absolute top-4 right-4">
                          <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-gray-900 uppercase shadow-lg">
                            {item.type}
                          </span>
                        </div>
                        {item.rating && (
                          <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg">
                            <span className="text-yellow-500">★</span>
                            <span className="text-sm font-semibold text-gray-900">{item.rating}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
                          {getItemTitle(item)}
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">{getItemSubtitle(item)}</p>

                        {item.type === 'flight' && (
                          <div className="space-y-2 mb-4 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {formatDate(item.departureDate)}
                            </div>
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              {item.duration} • {item.stops}
                            </div>
                          </div>
                        )}

                        {item.type === 'hotel' && (
                          <div className="space-y-2 mb-4 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {formatDate(item.checkIn)} - {formatDate(item.checkOut)}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {item.amenities?.slice(0, 3).map((amenity, idx) => (
                                <span key={idx} className="bg-gray-100 px-2 py-1 rounded-lg text-xs">
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                          <div>
                            <div className="text-2xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                              {formatCurrency(item.price)}
                            </div>
                            {item.originalPrice && (
                              <div className="text-sm text-gray-500 line-through">
                                {formatCurrency(item.originalPrice)}
                              </div>
                            )}
                          </div>
                          <Button onClick={(e) => {
                            e.stopPropagation();
                            handleBook(item);
                          }}>
                            Book Now
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Search;
