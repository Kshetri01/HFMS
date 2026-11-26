import { useState, useMemo, useEffect } from 'react';
import {
  MapPin,
  SlidersHorizontal,
  Map as MapIcon,
  LayoutGrid,
  Navigation,
  X,
  Search,
  HelpCircle,
} from 'lucide-react';
import {
  GenderCategory,
  Hostel,
  Language,
  SeaterType,
  UserRole,
  BookingRequest,
  ComplaintReport,
  VerificationItem,
  SampleUser,
} from './types/hfms';
import {
  INITIAL_HOSTELS,
  NEARBY_AREAS,
  ALL_AMENITIES,
  INITIAL_BOOKINGS,
  INITIAL_COMPLAINTS,
  INITIAL_VERIFICATIONS,
} from './data/mockHostels';
import { THREE_COLOR_THEMES, PAPER_CORNFLOWER_DARK } from './themes';
import {
  Coordinates,
  calculateDistanceKm,
  formatDistanceLabel,
} from './utils/location';
import { Navbar } from './components/Navbar';
import { AuthPage } from './components/AuthPage';
import { HostelCard } from './components/HostelCard';
import { HostelDetailModal } from './components/HostelDetailModal';
import { CompareModal } from './components/CompareModal';
import { UserDashboard } from './components/UserDashboard';
import { OwnerDashboard } from './components/OwnerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { OwnerLandingPage } from './components/OwnerLandingPage';
import { AdminLandingPage } from './components/AdminLandingPage';
import { HostelMapView } from './components/HostelMapView';
import { ChatbotDrawer } from './components/ChatbotDrawer';

const INITIAL_SAMPLE_USERS: SampleUser[] = [
  {
    id: 'su-student',
    role: 'user',
    fullName: 'Aarav Paudel',
    username: 'student_aarav',
    password: 'student123',
    contact: '9841000001',
  },
  {
    id: 'su-owner',
    role: 'owner',
    fullName: 'Ramhari Adhikari',
    username: 'owner_ramhari',
    password: 'owner123',
    contact: '9851000002',
  },
  {
    id: 'su-admin',
    role: 'admin',
    fullName: 'Sita Gurung',
    username: 'admin_sita',
    password: 'admin123',
    contact: 'admin@nepstaysample.org',
  },
];

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nepstay_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('nepstay_dark_mode', String(isDark));
    } catch {
      // Ignore storage access errors
    }
  }, [isDark]);

  const theme = isDark
    ? PAPER_CORNFLOWER_DARK
    : THREE_COLOR_THEMES['paper-cornflower'];

  const [sampleUsers, setSampleUsers] = useState<SampleUser[]>(
    INITIAL_SAMPLE_USERS
  );
  const [role, setRole] = useState<UserRole>('user');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userName, setUserName] = useState<string>('Guest');
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<'landing' | 'dashboard' | 'auth'>(
    'landing'
  );
  const [lang, setLang] = useState<Language>('en');

  // Location & Opt-in GPS State (off by default)
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [gpsStatus, setGpsStatus] = useState<
    'idle' | 'locating' | 'active' | 'denied' | 'error'
  >('idle');
  const [showGpsModal, setShowGpsModal] = useState<boolean>(false);
  const [gpsErrorMsg, setGpsErrorMsg] = useState<string | null>(null);
  const [selectedArea, setSelectedArea] = useState<string>('All Areas');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Toggleable Filters (hidden by default)
  const [showFilters, setShowFilters] = useState(false);
  const [forWhom, setForWhom] = useState<'All' | GenderCategory>('All');
  const [seaterFilter, setSeaterFilter] = useState<'All' | SeaterType>('All');
  const [maxBudgetNpr, setMaxBudgetNpr] = useState<number>(16000);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'rating'>(
    'recommended'
  );

  // Map View Toggle & Active Pin State
  const [mapView, setMapView] = useState(false);
  const [activeMapHostelId, setActiveMapHostelId] = useState<string | null>(
    null
  );
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [showChatDrawer, setShowChatDrawer] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Core Data State
  const [hostels, setHostels] = useState<Hostel[]>(INITIAL_HOSTELS);
  const [favorites, setFavorites] = useState<string[]>(['h1']);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [selectedHostel, setSelectedHostel] = useState<Hostel | null>(null);

  const [bookings, setBookings] = useState<BookingRequest[]>(INITIAL_BOOKINGS);
  const [complaints, setComplaints] =
    useState<ComplaintReport[]>(INITIAL_COMPLAINTS);
  const [verifications, setVerifications] = useState<VerificationItem[]>(
    INITIAL_VERIFICATIONS
  );

  const handleOpenAuth = (notice?: string) => {
    setAuthNotice(notice ?? null);
    setActiveView('auth');
  };

  const handleViewChange = (view: 'landing' | 'dashboard' | 'auth') => {
    if (view === 'dashboard' && !isAuthenticated) {
      handleOpenAuth('Please sign in to access your Dashboard.');
      return;
    }
    if (view === 'auth') {
      setAuthNotice(null);
    }
    setActiveView(view);
  };

  const handleLoginSuccess = (user: SampleUser) => {
    setRole(user.role);
    setUserName(user.fullName);
    setIsAuthenticated(true);
    setAuthNotice(null);
    setActiveView('landing');
  };

  const handleSignupSuccess = (newUser: Omit<SampleUser, 'id'>) => {
    const created: SampleUser = {
      ...newUser,
      id: `su-${Date.now()}`,
    };
    setSampleUsers((prev) => [...prev, created]);
    setRole(created.role);
    setUserName(created.fullName);
    setIsAuthenticated(true);
    setAuthNotice(null);
    setActiveView('landing');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setRole('user');
    setUserName('Guest');
    setAuthNotice(null);
    setActiveView('landing');
  };

  const handleRequestGpsClick = () => {
    setGpsErrorMsg(null);
    setShowGpsModal(true);
  };

  const handleConfirmGpsPermission = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('error');
      setGpsErrorMsg(
        'Your browser does not support GPS geolocation. Showing default area names instead.'
      );
      return;
    }

    setGpsStatus('locating');
    setGpsErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setGpsStatus('active');
        setSelectedArea('All Areas');
        setShowGpsModal(false);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus('denied');
          setGpsErrorMsg(
            'Location permission was denied in your browser. Please allow location access in browser settings or continue browsing by area.'
          );
        } else {
          setGpsStatus('error');
          setGpsErrorMsg(
            'Unable to detect your GPS location right now. Please try again or select an area manually.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleTurnOffGps = () => {
    setUserCoords(null);
    setGpsStatus('idle');
    setGpsErrorMsg(null);
  };

  const nearestAreaName = useMemo(() => {
    if (!userCoords) return null;
    let bestName: string | null = null;
    let bestDist = Infinity;
    for (const area of NEARBY_AREAS) {
      if (!area.coords) continue;
      const d = calculateDistanceKm(userCoords, area.coords);
      if (d < bestDist) {
        bestDist = d;
        bestName = area.name;
      }
    }
    return bestName;
  }, [userCoords]);

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((c) => c !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const clearFilters = () => {
    setForWhom('All');
    setSeaterFilter('All');
    setMaxBudgetNpr(16000);
    setSelectedAmenities([]);
    setSelectedArea('All Areas');
    setSearchQuery('');
  };

  const getHostelGpsDistance = (h: Hostel): number | null => {
    if (!userCoords) return null;
    return calculateDistanceKm(userCoords, { lat: h.lat, lng: h.lng });
  };

  const filteredHostels = useMemo(() => {
    return hostels
      .filter((h) => {
        if (!h.verified) return false;
        if (
          searchQuery.trim() &&
          !h.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !h.area.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !h.address.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        if (selectedArea !== 'All Areas' && h.area !== selectedArea) {
          return false;
        }
        if (forWhom !== 'All' && h.forWhom !== forWhom) {
          return false;
        }
        if (
          seaterFilter !== 'All' &&
          !h.rooms.some((r) => r.seater === seaterFilter && r.availableBeds > 0)
        ) {
          return false;
        }
        if (h.minPriceNpr > maxBudgetNpr) {
          return false;
        }
        if (
          selectedAmenities.length > 0 &&
          !selectedAmenities.every((am) => h.amenities.includes(am))
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.minPriceNpr - b.minPriceNpr;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (userCoords) {
          const distA = calculateDistanceKm(userCoords, {
            lat: a.lat,
            lng: a.lng,
          });
          const distB = calculateDistanceKm(userCoords, {
            lat: b.lat,
            lng: b.lng,
          });
          return distA - distB;
        }
        return b.rating - a.rating;
      });
  }, [
    hostels,
    searchQuery,
    selectedArea,
    forWhom,
    seaterFilter,
    maxBudgetNpr,
    selectedAmenities,
    sortBy,
    userCoords,
  ]);

  const activeFilterCount =
    (forWhom !== 'All' ? 1 : 0) +
    (seaterFilter !== 'All' ? 1 : 0) +
    (maxBudgetNpr < 16000 ? 1 : 0) +
    selectedAmenities.length;

  const handleSubmitBooking = (data: {
    hostelId: string;
    hostelName: string;
    seater: SeaterType;
    moveInDate: string;
    message: string;
  }) => {
    const newBooking: BookingRequest = {
      id: `b-${Date.now()}`,
      hostelId: data.hostelId,
      hostelName: data.hostelName,
      studentName: userName || 'Aarav Paudel',
      seater: data.seater,
      moveInDate: data.moveInDate,
      message: data.message,
      status: 'Pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setBookings((prev) => [newBooking, ...prev]);
  };

  const handleSubmitReview = (
    hostelId: string,
    review: { rating: number; cleanliness: number; comment: string }
  ) => {
    setHostels((prev) =>
      prev.map((h) => {
        if (h.id !== hostelId) return h;
        const newRev = {
          id: `r-${Date.now()}`,
          author: userName || 'Aarav Paudel',
          rating: review.rating,
          cleanliness: review.cleanliness,
          comment: review.comment,
          date: new Date().toISOString().slice(0, 10),
        };
        const updatedReviews = [newRev, ...h.reviews];
        const avg =
          (h.rating * h.reviewCount + review.rating) / (h.reviewCount + 1);
        return {
          ...h,
          reviews: updatedReviews,
          reviewCount: h.reviewCount + 1,
          rating: Number(avg.toFixed(1)),
        };
      })
    );
  };

  const handleSubmitComplaint = (data: {
    hostelId: string;
    hostelName: string;
    reason: string;
    details: string;
  }) => {
    const newComplaint: ComplaintReport = {
      id: `c-${Date.now()}`,
      hostelId: data.hostelId,
      hostelName: data.hostelName,
      reportedBy: userName || 'Aarav Paudel',
      reason: data.reason,
      details: data.details,
      status: 'Received',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setComplaints((prev) => [newComplaint, ...prev]);
  };

  const handleUpdateRoomBeds = (
    hostelId: string,
    seater: SeaterType,
    delta: number
  ) => {
    setHostels((prev) =>
      prev.map((h) => {
        if (h.id !== hostelId) return h;
        return {
          ...h,
          rooms: h.rooms.map((r) => {
            if (r.seater !== seater) return r;
            const next = Math.max(
              0,
              Math.min(r.totalBeds, r.availableBeds + delta)
            );
            return { ...r, availableBeds: next };
          }),
        };
      })
    );
  };

  const handleUpdateBookingStatus = (
    bookingId: string,
    status: 'Accepted' | 'Rejected'
  ) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );
  };

  const handleUpdateVerification = (
    id: string,
    status: 'Approved' | 'Rejected',
    reason?: string
  ) => {
    setVerifications((prev) =>
      prev.map((v) =>
        v.id === id ? { ...v, status, rejectionReason: reason } : v
      )
    );
  };

  const handleUpdateComplaintStatus = (
    id: string,
    status: ComplaintReport['status']
  ) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
  };

  const favoriteHostels = hostels.filter((h) => favorites.includes(h.id));
  const comparedHostels = hostels.filter((h) => compareIds.includes(h.id));
  const currentSelectedHostel =
    hostels.find((h) => h.id === selectedHostel?.id) ?? null;

  if (activeView === 'auth') {
    return (
      <AuthPage
        theme={theme}
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
        currentRole={role}
        sampleUsers={sampleUsers}
        authNotice={authNotice}
        onLoginSuccess={handleLoginSuccess}
        onSignupSuccess={handleSignupSuccess}
        onBackToApp={() => {
          setAuthNotice(null);
          setActiveView('landing');
        }}
      />
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col transition-colors"
      style={{ backgroundColor: theme.pageBg, color: theme.textPrimary }}
    >
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar
        theme={theme}
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
        role={role}
        isAuthenticated={isAuthenticated}
        userName={userName}
        onOpenAuth={() => handleOpenAuth()}
        onLogout={handleLogout}
        activeView={activeView}
        onViewChange={handleViewChange}
        compareCount={compareIds.length}
        onOpenCompare={() => setShowCompareModal(true)}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'ne' : 'en'))}
      />

      {activeView === 'landing' ? (
        isAuthenticated && role === 'owner' ? (
          <OwnerLandingPage
            theme={theme}
            ownerName={userName}
            hostel={hostels[0]}
            bookings={bookings}
            onUpdateRoomBeds={handleUpdateRoomBeds}
            onUpdateBookingStatus={handleUpdateBookingStatus}
          />
        ) : isAuthenticated && role === 'admin' ? (
          <AdminLandingPage
            theme={theme}
            adminName={userName}
            verifiedHostelsCount={hostels.filter((h) => h.verified).length}
            verifications={verifications}
            onUpdateVerification={handleUpdateVerification}
            complaints={complaints}
            onUpdateComplaintStatus={handleUpdateComplaintStatus}
          />
        ) : (
          /* Student Landing Page */
          <main className="flex-1">
            {/* Student Hero & Search */}
            <section
              className="border-b"
              style={{
                backgroundColor: theme.heroBg,
                borderColor: theme.border,
              }}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-9 sm:py-11 space-y-5">
                <div className="max-w-2xl space-y-2.5">
                  <h1
                    className="text-2xl sm:text-4xl font-bold tracking-tight text-balance"
                    style={{ color: theme.heroText }}
                  >
                    {lang === 'en'
                      ? 'Find Admin-Verified Student Hostels Near Your College'
                      : 'तपाईंको कलेज नजिकै प्रमाणित विद्यार्थी होस्टेल खोज्नुहोस्'}
                  </h1>
                  <p
                    className="text-sm sm:text-base leading-relaxed"
                    style={{ color: theme.heroMuted }}
                  >
                    Compare transparent monthly NPR rates, real-time bed counts,
                    and weekly food menus across Kathmandu &amp; Lalitpur.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
                  <div className="relative flex-1">
                    <Search
                      className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                      style={{ color: theme.textSecondary }}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by area, hostel name, or college (e.g. Kirtipur, Balkhu)..."
                      className="w-full pl-10 pr-4 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2"
                      style={{
                        backgroundColor: theme.pageBg,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      }}
                    />
                  </div>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="px-4 py-2.5 text-xs font-semibold rounded-lg border cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: theme.softBg,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>

                <p
                  className="text-xs sm:text-[13px] pt-1"
                  style={{ color: theme.textSecondary }}
                >
                  Admin-Verified Ownership · Real-Time Bed Availability ·
                  Monthly NPR with 4x Daily Meals
                </p>
              </div>
            </section>

            {/* Main Student Content: Contained Toolbar + Hostels Grid/Map + Guide */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
              <div>
              <div
                className="rounded-xl border p-3.5 sm:px-5 sm:py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 shadow-2xs"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                }}
              >
                {/* Left: Location + Area Tabs */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap shrink-0">
                    <MapPin
                      className="w-4 h-4 shrink-0"
                      style={{ color: theme.accentBg }}
                    />
                    {userCoords ? (
                      <span style={{ color: theme.textPrimary }}>
                        {lang === 'en' ? 'Near' : 'नजिक'}{' '}
                        <strong>{nearestAreaName || 'Your Location'}</strong>
                      </span>
                    ) : (
                      <span style={{ color: theme.textPrimary }}>
                        <strong>
                          {selectedArea === 'All Areas'
                            ? 'Kathmandu & Lalitpur'
                            : selectedArea}
                        </strong>
                      </span>
                    )}
                  </div>

                  {userCoords ? (
                    <button
                      type="button"
                      onClick={handleTurnOffGps}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border cursor-pointer whitespace-nowrap shrink-0 font-medium"
                      style={{
                        borderColor: theme.border,
                        color: theme.textSecondary,
                        backgroundColor: theme.softBg,
                      }}
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'en' ? 'GPS Off' : 'GPS बन्द'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRequestGpsClick}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border cursor-pointer font-semibold whitespace-nowrap shrink-0"
                      style={{
                        borderColor: theme.accentBg,
                        color: theme.accentSoftText,
                        backgroundColor: theme.accentSoftBg,
                      }}
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'en' ? 'Use GPS' : 'GPS प्रयोग'}
                      </span>
                    </button>
                  )}

                  <div
                    className="h-5 w-px hidden sm:block mx-1"
                    style={{ backgroundColor: theme.border }}
                  />

                  <div
                    className="flex flex-wrap items-center gap-1 p-1 rounded-lg"
                    style={{ backgroundColor: theme.softBg }}
                  >
                    {NEARBY_AREAS.map((area) => {
                      const active = selectedArea === area.name;
                      const areaDist =
                        userCoords && area.coords
                          ? calculateDistanceKm(userCoords, area.coords)
                          : null;
                      return (
                        <button
                          key={area.name}
                          type="button"
                          onClick={() => setSelectedArea(area.name)}
                          className="text-xs px-2.5 py-1 rounded-md transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 tabular-nums"
                          style={
                            active
                              ? {
                                  backgroundColor: theme.accentBg,
                                  color: theme.accentText,
                                }
                              : {
                                  backgroundColor: 'transparent',
                                  color: theme.textSecondary,
                                }
                          }
                        >
                          {area.name}
                          {areaDist !== null ? ` (${areaDist} km)` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Filter & Grid/Map Switcher */}
                <div className="flex items-center gap-2 self-end lg:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowFilters((s) => !s)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    style={
                      showFilters || activeFilterCount > 0
                        ? {
                            backgroundColor: theme.accentSoftBg,
                            color: theme.accentSoftText,
                            borderColor: theme.accentBg,
                          }
                        : {
                            backgroundColor: theme.pageBg,
                            color: theme.textPrimary,
                            borderColor: theme.border,
                          }
                    }
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span className="tabular-nums">
                      {lang === 'en' ? 'Filters' : 'फिल्टर'}
                      {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </span>
                  </button>

                  <div
                    className="inline-flex items-center p-0.5 rounded-lg border"
                    style={{
                      backgroundColor: theme.softBg,
                      borderColor: theme.border,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setMapView(false)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap"
                      style={
                        !mapView
                          ? {
                              backgroundColor: theme.cardBg,
                              color: theme.textPrimary,
                            }
                          : {
                              backgroundColor: 'transparent',
                              color: theme.textSecondary,
                            }
                      }
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'Grid' : 'ग्रिड'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapView(true)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap"
                      style={
                        mapView
                          ? {
                              backgroundColor: theme.cardBg,
                              color: theme.textPrimary,
                            }
                          : {
                              backgroundColor: 'transparent',
                              color: theme.textSecondary,
                            }
                      }
                    >
                      <MapIcon className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'Map' : 'नक्सा'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Collapsible Filter Panel (Contained inside max-w-7xl) */}
              {showFilters && (
                <div
                  className="mt-3 rounded-xl border p-5 space-y-4"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.border,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <h2
                      className="text-sm font-semibold"
                      style={{ color: theme.textPrimary }}
                    >
                      {lang === 'en'
                        ? 'Filter Hostels'
                        : 'होस्टेल फिल्टर गर्नुहोस्'}
                    </h2>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="text-xs underline cursor-pointer"
                        style={{ color: theme.textSecondary }}
                      >
                        Reset All
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowFilters(false)}
                        className="p-1 cursor-pointer"
                        style={{ color: theme.textSecondary }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* For Whom Filter (Male / Female / Co-ed) */}
                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: theme.textSecondary }}
                      >
                        For Whom (Gender)
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {(['All', 'Male', 'Female', 'Co-ed'] as const).map(
                          (g) => (
                            <button
                              key={g}
                              onClick={() => setForWhom(g)}
                              className="px-2.5 py-1 rounded text-xs font-semibold border cursor-pointer"
                              style={
                                forWhom === g
                                  ? {
                                      backgroundColor: theme.accentBg,
                                      color: theme.accentText,
                                      borderColor: theme.accentBg,
                                    }
                                  : {
                                      backgroundColor: theme.pageBg,
                                      color: theme.textPrimary,
                                      borderColor: theme.border,
                                    }
                              }
                            >
                              {g}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    {/* Seater Type Filter */}
                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: theme.textSecondary }}
                      >
                        Room Seater Type
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {(['All', 1, 2, 3, 4] as const).map((s) => (
                          <button
                            key={s}
                            onClick={() => setSeaterFilter(s)}
                            className="px-2.5 py-1 rounded text-xs font-semibold border cursor-pointer"
                            style={
                              seaterFilter === s
                                ? {
                                    backgroundColor: theme.accentBg,
                                    color: theme.accentText,
                                    borderColor: theme.accentBg,
                                  }
                                : {
                                    backgroundColor: theme.pageBg,
                                    color: theme.textPrimary,
                                    borderColor: theme.border,
                                  }
                            }
                          >
                            {s === 'All' ? 'All' : `${s}-Seater`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Monthly Budget (NPR) */}
                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: theme.textSecondary }}
                      >
                        Max Monthly Budget:{' '}
                        <strong style={{ color: theme.textPrimary }}>
                          NPR {maxBudgetNpr.toLocaleString()} / mo
                        </strong>
                      </label>
                      <input
                        type="range"
                        min={8000}
                        max={16000}
                        step={500}
                        value={maxBudgetNpr}
                        onChange={(e) =>
                          setMaxBudgetNpr(Number(e.target.value))
                        }
                        className="w-full cursor-pointer"
                        style={{ accentColor: theme.accentBg }}
                      />
                      <div
                        className="flex justify-between text-[11px]"
                        style={{ color: theme.textSecondary }}
                      >
                        <span>NPR 8,000</span>
                        <span>NPR 16,000+</span>
                      </div>
                    </div>

                    {/* Sort By */}
                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: theme.textSecondary }}
                      >
                        Sort Results
                      </label>
                      <select
                        value={sortBy}
                        onChange={(e) =>
                          setSortBy(
                            e.target.value as
                              | 'recommended'
                              | 'price-asc'
                              | 'rating'
                          )
                        }
                        className="w-full text-xs border rounded-md px-2.5 py-1.5"
                        style={{
                          backgroundColor: theme.pageBg,
                          borderColor: theme.border,
                          color: theme.textPrimary,
                        }}
                      >
                        <option value="recommended">
                          {userCoords
                            ? 'Nearest to My Location'
                            : 'Recommended'}
                        </option>
                        <option value="price-asc">
                          Monthly Price: Low to High
                        </option>
                        <option value="rating">Highest Rated</option>
                      </select>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div>
                    <label
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: theme.textSecondary }}
                    >
                      Amenities
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {ALL_AMENITIES.map((am) => {
                        const checked = selectedAmenities.includes(am);
                        return (
                          <button
                            key={am}
                            onClick={() => toggleAmenity(am)}
                            className="px-2.5 py-1 rounded text-xs font-medium border cursor-pointer"
                            style={
                              checked
                                ? {
                                    backgroundColor: theme.accentBg,
                                    color: theme.accentText,
                                    borderColor: theme.accentBg,
                                  }
                                : {
                                    backgroundColor: theme.pageBg,
                                    color: theme.textPrimary,
                                    borderColor: theme.border,
                                  }
                            }
                          >
                            {am}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
              </div>

              {/* Recommended Hostels Grid or Map View */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2
                      className="text-lg sm:text-xl font-bold"
                      style={{ color: theme.textPrimary }}
                    >
                      {selectedArea === 'All Areas'
                        ? userCoords
                          ? lang === 'en'
                            ? 'Hostels Closest to Your Location'
                            : 'तपाईंको स्थान नजिकका होस्टेलहरू'
                          : lang === 'en'
                          ? 'Recommended Hostels'
                          : 'सिफारिस गरिएका होस्टेलहरू'
                        : `${selectedArea} Hostels`}
                    </h2>
                    <p
                      className="text-xs sm:text-sm"
                      style={{ color: theme.textSecondary }}
                    >
                      Showing {filteredHostels.length} Admin-verified hostels •
                      Monthly rates in NPR
                      {userCoords ? ' • Sorted by distance from you' : ''}
                    </p>
                  </div>
                </div>

                {filteredHostels.length === 0 ? (
                  <div
                    className="rounded-lg border p-10 text-center space-y-2"
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                    }}
                  >
                    <p
                      className="font-medium"
                      style={{ color: theme.textPrimary }}
                    >
                      No hostels match your current filters.
                    </p>
                    <button
                      onClick={clearFilters}
                      className="px-3 py-1.5 rounded text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: theme.accentBg,
                        color: theme.accentText,
                      }}
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : mapView ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-5 space-y-3 max-h-[560px] overflow-y-auto pr-1">
                      {filteredHostels.map((h) => {
                        const dist = getHostelGpsDistance(h);
                        const isPinActive = activeMapHostelId === h.id;
                        return (
                          <div
                            key={h.id}
                            onClick={() => setActiveMapHostelId(h.id)}
                            className="p-3.5 rounded-lg border cursor-pointer flex gap-3 transition-shadow hover:shadow-sm"
                            style={{
                              backgroundColor: isPinActive
                                ? theme.softBg
                                : theme.cardBg,
                              borderColor: isPinActive
                                ? theme.accentBg
                                : theme.border,
                            }}
                          >
                            <img
                              src={h.image}
                              alt={h.name}
                              referrerPolicy="no-referrer"
                              className="w-24 h-20 object-cover rounded-lg shrink-0"
                            />
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <h3
                                  className="font-semibold text-sm truncate"
                                  style={{ color: theme.textPrimary }}
                                >
                                  {h.name}
                                </h3>
                                <p
                                  className="text-xs"
                                  style={{ color: theme.textSecondary }}
                                >
                                  {h.area}
                                  {dist !== null
                                    ? ` • ${formatDistanceLabel(dist, lang)}`
                                    : ''}{' '}
                                  • For: {h.forWhom}
                                </p>
                              </div>
                              <div className="flex items-center justify-between gap-2 mt-1.5">
                                <p
                                  className="text-xs font-semibold"
                                  style={{ color: theme.textPrimary }}
                                >
                                  NPR {h.minPriceNpr.toLocaleString()} –{' '}
                                  {h.maxPriceNpr.toLocaleString()} / mo
                                </p>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedHostel(h);
                                  }}
                                  className="px-2 py-1 rounded text-[11px] font-semibold shrink-0 cursor-pointer"
                                  style={{
                                    backgroundColor: theme.accentBg,
                                    color: theme.accentText,
                                  }}
                                >
                                  View Details
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="lg:col-span-7">
                      <HostelMapView
                        hostels={filteredHostels}
                        theme={theme}
                        userCoords={userCoords}
                        selectedArea={selectedArea}
                        activeHostelId={activeMapHostelId}
                        onActiveHostelChange={setActiveMapHostelId}
                        onOpenHostelDetails={setSelectedHostel}
                        lang={lang}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredHostels.map((hostel) => (
                      <HostelCard
                        key={hostel.id}
                        theme={theme}
                        hostel={hostel}
                        gpsDistanceKm={getHostelGpsDistance(hostel)}
                        isFavorite={favorites.includes(hostel.id)}
                        onToggleFavorite={toggleFavorite}
                        isCompared={compareIds.includes(hostel.id)}
                        onToggleCompare={toggleCompare}
                        onViewDetails={setSelectedHostel}
                        lang={lang}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* How It Works & Quick Answers (Clean Hairline Editorial Layout) */}
              <section
                className="pt-10 border-t grid grid-cols-1 lg:grid-cols-12 gap-10"
                style={{ borderColor: theme.border }}
              >
                <div className="lg:col-span-7 space-y-5">
                  <h2
                    className="text-lg font-bold"
                    style={{ color: theme.textPrimary }}
                  >
                    How NepStay Works for Students
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="space-y-1.5">
                      <p
                        className="text-xs font-bold tabular-nums"
                        style={{ color: theme.accentBg }}
                      >
                        01.
                      </p>
                      <h3
                        className="font-semibold text-sm"
                        style={{ color: theme.textPrimary }}
                      >
                        Search &amp; Compare
                      </h3>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: theme.textSecondary }}
                      >
                        Filter by area, Boys/Girls/Co-ed, 1–4 seater rooms, and
                        monthly NPR budget.
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <p
                        className="text-xs font-bold tabular-nums"
                        style={{ color: theme.accentBg }}
                      >
                        02.
                      </p>
                      <h3
                        className="font-semibold text-sm"
                        style={{ color: theme.textPrimary }}
                      >
                        Send Booking Inquiry
                      </h3>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: theme.textSecondary }}
                      >
                        Check live bed availability and weekly meal plans, then
                        message the owner.
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <p
                        className="text-xs font-bold tabular-nums"
                        style={{ color: theme.accentBg }}
                      >
                        03.
                      </p>
                      <h3
                        className="font-semibold text-sm"
                        style={{ color: theme.textPrimary }}
                      >
                        Move In Safely
                      </h3>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: theme.textSecondary }}
                      >
                        Every listing is Admin-verified. Rate your stay or
                        report issues anytime.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <h2
                    className="text-lg font-bold"
                    style={{ color: theme.textPrimary }}
                  >
                    Common Student Questions
                  </h2>
                  <div
                    className="space-y-4 text-xs leading-relaxed"
                    style={{ color: theme.textSecondary }}
                  >
                    <div>
                      <strong
                        className="block text-sm mb-1"
                        style={{ color: theme.textPrimary }}
                      >
                        Are meals included in the monthly NPR price?
                      </strong>
                      Yes, all listed student hostels include 4 daily meals
                      (Breakfast, Lunch, Snacks, Dinner) in their monthly rate.
                    </div>
                    <div
                      className="pt-3 border-t"
                      style={{ borderColor: theme.border }}
                    >
                      <strong
                        className="block text-sm mb-1"
                        style={{ color: theme.textPrimary }}
                      >
                        How does Admin verification work?
                      </strong>
                      Owners submit business/ward registration, PAN/citizenship,
                      and lease proof before their hostel appears in search.
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </main>
        )
      ) : !isAuthenticated ? (
        <main className="flex-1 flex items-center justify-center p-6">
          <div
            className="max-w-md w-full rounded-xl border p-6 text-center space-y-3"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
            }}
          >
            <h2
              className="text-lg font-bold"
              style={{ color: theme.textPrimary }}
            >
              Sign in required
            </h2>
            <p className="text-sm" style={{ color: theme.textSecondary }}>
              The Dashboard is available after signing in as a Student, Hostel
              Owner, or Admin.
            </p>
            <button
              type="button"
              onClick={() =>
                handleOpenAuth('Please sign in to access your Dashboard.')
              }
              className="px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: theme.accentBg,
                color: theme.accentText,
              }}
            >
              Sign In
            </button>
          </div>
        </main>
      ) : role === 'user' ? (
        <UserDashboard
          theme={theme}
          userName={userName}
          favorites={favoriteHostels}
          onRemoveFavorite={toggleFavorite}
          onViewHostel={(h) => {
            setSelectedHostel(h);
          }}
          bookings={bookings}
          complaints={complaints}
          onBackToBrowse={() => setActiveView('landing')}
        />
      ) : role === 'owner' ? (
        <OwnerDashboard
          theme={theme}
          ownerName={userName}
          hostel={hostels[0]}
          onUpdateRoomBeds={handleUpdateRoomBeds}
          bookings={bookings}
          onUpdateBookingStatus={handleUpdateBookingStatus}
          onBackToPortal={() => setActiveView('landing')}
        />
      ) : (
        <AdminDashboard
          theme={theme}
          adminName={userName}
          verifiedHostelsCount={hostels.filter((h) => h.verified).length}
          verifications={verifications}
          onUpdateVerification={handleUpdateVerification}
          complaints={complaints}
          onUpdateComplaintStatus={handleUpdateComplaintStatus}
          onBackToConsole={() => setActiveView('landing')}
        />
      )}

      {currentSelectedHostel && (
        <HostelDetailModal
          theme={theme}
          hostel={currentSelectedHostel}
          gpsDistanceKm={getHostelGpsDistance(currentSelectedHostel)}
          isAuthenticated={isAuthenticated}
          onRequireAuth={(notice) => handleOpenAuth(notice)}
          onClose={() => setSelectedHostel(null)}
          onSubmitBooking={handleSubmitBooking}
          onSubmitReview={handleSubmitReview}
          onSubmitComplaint={handleSubmitComplaint}
        />
      )}

      {showCompareModal && (
        <CompareModal
          theme={theme}
          hostels={comparedHostels}
          userCoords={userCoords}
          onClose={() => setShowCompareModal(false)}
          onRemove={toggleCompare}
        />
      )}

      {showGpsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowGpsModal(false)}
        >
          <div
            className="rounded-xl max-w-md w-full overflow-hidden shadow-xl border p-5 space-y-4"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
              color: theme.textPrimary,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="p-2 rounded-lg"
                  style={{
                    backgroundColor: theme.accentSoftBg,
                    color: theme.accentSoftText,
                  }}
                >
                  <Navigation className="w-5 h-5" />
                </span>
                <div>
                  <h3
                    className="font-bold text-base"
                    style={{ color: theme.textPrimary }}
                  >
                    Use Your GPS Location?
                  </h3>
                  <p
                    className="text-xs"
                    style={{ color: theme.textSecondary }}
                  >
                    Permission required before accessing location
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGpsModal(false)}
                className="p-1 rounded-lg cursor-pointer"
                style={{ color: theme.textSecondary }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p
              className="text-sm leading-relaxed"
              style={{ color: theme.textSecondary }}
            >
              NepStay only accesses your GPS when you ask for it. Enabling GPS
              allows us to calculate how far each hostel is from your current
              position and sort nearby hostels first.
            </p>

            {gpsErrorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {gpsErrorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowGpsModal(false)}
                className="px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer"
                style={{
                  borderColor: theme.border,
                  color: theme.textPrimary,
                  backgroundColor: theme.softBg,
                }}
              >
                Not Now
              </button>
              <button
                type="button"
                onClick={handleConfirmGpsPermission}
                disabled={gpsStatus === 'locating'}
                className="px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: theme.accentBg,
                  color: theme.accentText,
                }}
              >
                {gpsStatus === 'locating'
                  ? 'Detecting GPS...'
                  : 'Allow GPS Access'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Predefined Q&A Launcher */}
      {!showChatDrawer && (
        <button
          type="button"
          onClick={() => setShowChatDrawer(true)}
          aria-label="Open Ask Hostel Helper"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg font-semibold text-xs sm:text-sm cursor-pointer transition-transform hover:-translate-y-0.5"
          style={{
            backgroundColor: theme.accentBg,
            color: theme.accentText,
          }}
        >
          <HelpCircle className="w-4 h-4" />
          <span>{lang === 'en' ? 'Ask Hostel Help' : 'सहयोग'}</span>
        </button>
      )}

      <ChatbotDrawer
        isOpen={showChatDrawer}
        onClose={() => setShowChatDrawer(false)}
        theme={theme}
        role={role}
        hostels={hostels}
        userCoords={userCoords}
        selectedArea={selectedArea}
        lang={lang}
      />
    </div>
  );
}
