import { useState } from 'react';
import {
  X,
  MapPin,
  Star,
  BedDouble,
  Utensils,
  Flag,
  Send,
  Compass,
  ExternalLink,
  Loader2,
  Building2,
} from 'lucide-react';
import { Hostel, SeaterType } from '../types/hfms';
import { ThreeColorTheme } from '../themes';
import { formatDistanceLabel } from '../utils/location';
import { MapsSourceItem } from './ChatbotDrawer';

interface HostelDetailModalProps {
  theme: ThreeColorTheme;
  hostel: Hostel;
  gpsDistanceKm: number | null;
  isAuthenticated: boolean;
  onRequireAuth: (notice: string) => void;
  onClose: () => void;
  onSubmitBooking: (data: {
    hostelId: string;
    hostelName: string;
    seater: SeaterType;
    moveInDate: string;
    message: string;
  }) => void;
  onSubmitReview: (
    hostelId: string,
    review: { rating: number; cleanliness: number; comment: string }
  ) => void;
  onSubmitComplaint: (data: {
    hostelId: string;
    hostelName: string;
    reason: string;
    details: string;
  }) => void;
}

export function HostelDetailModal({
  theme,
  hostel,
  gpsDistanceKm,
  isAuthenticated,
  onRequireAuth,
  onClose,
  onSubmitBooking,
  onSubmitReview,
  onSubmitComplaint,
}: HostelDetailModalProps) {
  const [activeTab, setActiveTab] = useState<
    'rooms' | 'menu' | 'reviews' | 'nearby'
  >('rooms');
  const [selectedSeater, setSelectedSeater] = useState<SeaterType>(
    hostel.rooms[0]?.seater ?? 2
  );
  const [moveInDate, setMoveInDate] = useState('2026-11-15');
  const [message, setMessage] = useState('');
  const [bookingSent, setBookingSent] = useState(false);

  const [rating, setRating] = useState(5);
  const [cleanliness, setCleanliness] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSent, setReviewSent] = useState(false);

  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('Inaccurate Pricing / Info');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSent, setReportSent] = useState(false);

  const [imgFailed, setImgFailed] = useState(false);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState<string | null>(null);
  const [nearbyResult, setNearbyResult] = useState<{
    text: string;
    mapsSources: MapsSourceItem[];
  } | null>(null);

  const handleLoadNearbyPlaces = async (customQuery?: string) => {
    setNearbyLoading(true);
    setNearbyError(null);
    try {
      const res = await fetch('/api/maps-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostelName: hostel.name,
          area: hostel.area,
          lat: hostel.lat,
          lng: hostel.lng,
          query: customQuery,
        }),
      });
      const data = (await res.json()) as {
        text?: string;
        mapsSources?: MapsSourceItem[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      setNearbyResult({
        text: data.text || 'No neighborhood summary available.',
        mapsSources: Array.isArray(data.mapsSources) ? data.mapsSources : [],
      });
    } catch (err) {
      setNearbyError(
        err instanceof Error
          ? err.message
          : 'Could not fetch nearby places right now.'
      );
    } finally {
      setNearbyLoading(false);
    }
  };

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onClose();
      onRequireAuth(
        'Sign in to send a booking inquiry and track it in your Dashboard.'
      );
      return;
    }
    onSubmitBooking({
      hostelId: hostel.id,
      hostelName: hostel.name,
      seater: selectedSeater,
      moveInDate,
      message:
        message.trim() ||
        `Interested in a ${selectedSeater}-seater room starting ${moveInDate}.`,
    });
    setBookingSent(true);
    setMessage('');
  };

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onClose();
      onRequireAuth(
        'Sign in as a registered student to submit a hostel review.'
      );
      return;
    }
    if (!reviewComment.trim()) return;
    onSubmitReview(hostel.id, {
      rating,
      cleanliness,
      comment: reviewComment.trim(),
    });
    setReviewComment('');
    setReviewSent(true);
  };

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onClose();
      onRequireAuth('Sign in to submit a listing report to the Admin team.');
      return;
    }
    if (!reportDetails.trim()) return;
    onSubmitComplaint({
      hostelId: hostel.id,
      hostelName: hostel.name,
      reason: reportReason,
      details: reportDetails.trim(),
    });
    setReportDetails('');
    setReportSent(true);
    setShowReport(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl border"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sticky top-0 z-10 border-b px-5 py-3.5 flex items-center justify-between"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <h2
              className="font-bold text-lg truncate"
              style={{ color: theme.textPrimary }}
            >
              {hostel.name}
            </h2>
            {hostel.verified && (
              <span
                className="text-xs font-semibold shrink-0"
                style={{ color: theme.accentSoftText }}
              >
                · Verified
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: theme.textSecondary }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-4">
              {imgFailed ? (
                <div
                  className="w-full h-60 rounded-xl border flex flex-col items-center justify-center gap-2"
                  style={{
                    backgroundColor: theme.softBg,
                    borderColor: theme.border,
                    color: theme.textSecondary,
                  }}
                >
                  <Building2 className="w-8 h-8 opacity-50" />
                  <span className="text-xs font-medium">{hostel.name}</span>
                </div>
              ) : (
                <img
                  src={hostel.image}
                  alt={hostel.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-60 object-cover rounded-xl border"
                  style={{ borderColor: theme.border }}
                />
              )}

              <div
                className="flex flex-wrap items-center gap-3 text-sm tabular-nums"
                style={{ color: theme.textSecondary }}
              >
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 opacity-70" />
                  {hostel.address}
                  {gpsDistanceKm !== null &&
                    ` (${formatDistanceLabel(gpsDistanceKm)})`}
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className="font-medium"
                  style={{ color: theme.textPrimary }}
                >
                  For: {hostel.forWhom}
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className="inline-flex items-center gap-1 font-medium"
                  style={{ color: theme.textPrimary }}
                >
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {hostel.rating.toFixed(1)} ({hostel.reviewCount} reviews)
                </span>
              </div>

              <div>
                <h3
                  className="text-sm font-semibold mb-1.5"
                  style={{ color: theme.textPrimary }}
                >
                  Facilities &amp; Amenities
                </h3>
                <p className="text-xs" style={{ color: theme.textSecondary }}>
                  {hostel.amenities.join(' · ')}
                </p>
              </div>

              <div
                className="border-b flex flex-wrap gap-5 pt-2"
                style={{ borderColor: theme.border }}
              >
                {(
                  [
                    { id: 'rooms', label: 'Rooms & Monthly Pricing' },
                    { id: 'menu', label: 'Weekly Food Menu' },
                    {
                      id: 'reviews',
                      label: `Reviews (${hostel.reviews.length})`,
                    },
                    { id: 'nearby', label: 'Nearby (Google Maps)', icon: true },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className="pb-2.5 text-sm font-medium border-b-2 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      style={
                        active
                          ? {
                              borderColor: theme.accentBg,
                              color: theme.textPrimary,
                              fontWeight: 600,
                            }
                          : {
                              borderColor: 'transparent',
                              color: theme.textSecondary,
                            }
                      }
                    >
                      {'icon' in tab && tab.icon && (
                        <Compass className="w-3.5 h-3.5" />
                      )}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeTab === 'rooms' && (
                <div className="space-y-2.5">
                  {hostel.rooms.map((room) => (
                    <div
                      key={room.seater}
                      className="flex items-center justify-between p-3.5 rounded-xl border"
                      style={{
                        backgroundColor: theme.softBg,
                        borderColor: theme.border,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <BedDouble
                          className="w-5 h-5"
                          style={{ color: theme.textSecondary }}
                        />
                        <div>
                          <p
                            className="font-semibold text-sm"
                            style={{ color: theme.textPrimary }}
                          >
                            {room.seater}-Seater Room
                          </p>
                          <p
                            className="text-xs tabular-nums"
                            style={{ color: theme.textSecondary }}
                          >
                            {room.availableBeds} of {room.totalBeds} beds
                            available
                          </p>
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <p
                          className="font-bold text-sm"
                          style={{ color: theme.textPrimary }}
                        >
                          NPR {room.monthlyPriceNpr.toLocaleString()}
                        </p>
                        <p
                          className="text-xs"
                          style={{ color: theme.textSecondary }}
                        >
                          per month
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'menu' && (
                <div
                  className="overflow-x-auto border rounded-xl"
                  style={{ borderColor: theme.border }}
                >
                  <table className="w-full text-xs text-left">
                    <thead
                      className="border-b"
                      style={{
                        backgroundColor: theme.softBg,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      }}
                    >
                      <tr>
                        <th className="p-2.5 font-semibold">Day</th>
                        <th className="p-2.5 font-semibold">Breakfast</th>
                        <th className="p-2.5 font-semibold">Lunch</th>
                        <th className="p-2.5 font-semibold">Snacks</th>
                        <th className="p-2.5 font-semibold">Dinner</th>
                      </tr>
                    </thead>
                    <tbody
                      className="divide-y"
                      style={{ borderColor: theme.border }}
                    >
                      {hostel.foodMenu.map((m) => (
                        <tr key={m.day} style={{ borderColor: theme.border }}>
                          <td
                            className="p-2.5 font-semibold"
                            style={{ color: theme.textPrimary }}
                          >
                            {m.day}
                          </td>
                          <td
                            className="p-2.5"
                            style={{ color: theme.textSecondary }}
                          >
                            {m.breakfast}
                          </td>
                          <td
                            className="p-2.5"
                            style={{ color: theme.textSecondary }}
                          >
                            {m.lunch}
                          </td>
                          <td
                            className="p-2.5"
                            style={{ color: theme.textSecondary }}
                          >
                            {m.snacks}
                          </td>
                          <td
                            className="p-2.5"
                            style={{ color: theme.textSecondary }}
                          >
                            {m.dinner}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  {hostel.reviews.length === 0 ? (
                    <p className="text-sm" style={{ color: theme.textSecondary }}>
                      No reviews yet. Be the first to review after your stay!
                    </p>
                  ) : (
                    hostel.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-3.5 rounded-xl border space-y-1"
                        style={{
                          borderColor: theme.border,
                          backgroundColor: theme.pageBg,
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="font-semibold text-sm"
                            style={{ color: theme.textPrimary }}
                          >
                            {rev.author}
                          </span>
                          <span
                            className="text-xs tabular-nums"
                            style={{ color: theme.textSecondary }}
                          >
                            {rev.date}
                          </span>
                        </div>
                        <div className="text-xs text-amber-500 font-medium tabular-nums">
                          Rating: {rev.rating}/5 · Cleanliness: {rev.cleanliness}
                          /5
                        </div>
                        <p
                          className="text-sm"
                          style={{ color: theme.textSecondary }}
                        >
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  )}

                  <form
                    onSubmit={handleReview}
                    className="p-4 rounded-xl border space-y-3"
                    style={{
                      backgroundColor: theme.softBg,
                      borderColor: theme.border,
                    }}
                  >
                    <p
                      className="text-xs font-semibold"
                      style={{ color: theme.textPrimary }}
                    >
                      Write a Review
                    </p>
                    <div
                      className="flex gap-4 text-xs"
                      style={{ color: theme.textSecondary }}
                    >
                      <label className="flex items-center gap-1.5">
                        Overall:
                        <select
                          value={rating}
                          onChange={(e) => setRating(Number(e.target.value))}
                          className="border rounded px-2 py-1"
                          style={{
                            backgroundColor: theme.cardBg,
                            borderColor: theme.border,
                            color: theme.textPrimary,
                          }}
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n} ★
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex items-center gap-1.5">
                        Cleanliness:
                        <select
                          value={cleanliness}
                          onChange={(e) =>
                            setCleanliness(Number(e.target.value))
                          }
                          className="border rounded px-2 py-1"
                          style={{
                            backgroundColor: theme.cardBg,
                            borderColor: theme.border,
                            color: theme.textPrimary,
                          }}
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n} ★
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <textarea
                      rows={2}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your experience..."
                      className="w-full text-sm border rounded-lg p-2.5"
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      }}
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: theme.accentBg,
                        color: theme.accentText,
                      }}
                    >
                      Submit Review
                    </button>
                    {reviewSent && (
                      <p
                        className="text-xs font-medium"
                        style={{ color: theme.accentSoftText }}
                      >
                        Review submitted!
                      </p>
                    )}
                  </form>
                </div>
              )}

              {activeTab === 'nearby' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs" style={{ color: theme.textSecondary }}>
                      Explore verified places near <strong>{hostel.area}</strong>{' '}
                      on demand using Google Maps Grounding.
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={nearbyLoading}
                        onClick={() =>
                          handleLoadNearbyPlaces(
                            `Find colleges, campuses, and libraries near ${hostel.name} in ${hostel.area}, Nepal.`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer disabled:opacity-50"
                        style={{
                          backgroundColor: theme.softBg,
                          borderColor: theme.border,
                          color: theme.textPrimary,
                        }}
                      >
                        Campuses &amp; Libraries
                      </button>
                      <button
                        type="button"
                        disabled={nearbyLoading}
                        onClick={() =>
                          handleLoadNearbyPlaces(
                            `Find public bus stops, transit stations, and hospitals/clinics near ${hostel.name} in ${hostel.area}, Nepal.`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer disabled:opacity-50"
                        style={{
                          backgroundColor: theme.softBg,
                          borderColor: theme.border,
                          color: theme.textPrimary,
                        }}
                      >
                        Bus Stops &amp; Clinics
                      </button>
                    </div>
                  </div>

                  {!nearbyResult && !nearbyLoading && !nearbyError && (
                    <div
                      className="p-4 rounded-xl border text-xs"
                      style={{
                        backgroundColor: theme.softBg,
                        borderColor: theme.border,
                        color: theme.textSecondary,
                      }}
                    >
                      Select a category above to load nearby campuses, bus
                      stops, or clinics from Google Maps.
                    </div>
                  )}

                  {nearbyLoading && (
                    <div
                      className="p-4 rounded-xl border flex items-center gap-2 text-xs"
                      style={{
                        backgroundColor: theme.softBg,
                        borderColor: theme.border,
                        color: theme.textSecondary,
                      }}
                    >
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Fetching nearby places from Google Maps...</span>
                    </div>
                  )}

                  {nearbyError && (
                    <div className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs text-rose-700">
                      {nearbyError}
                    </div>
                  )}

                  {nearbyResult && !nearbyLoading && (
                    <div
                      className="p-4 rounded-xl border space-y-3"
                      style={{
                        backgroundColor: theme.softBg,
                        borderColor: theme.border,
                      }}
                    >
                      <div
                        className="text-xs sm:text-sm whitespace-pre-line leading-relaxed"
                        style={{ color: theme.textPrimary }}
                      >
                        {nearbyResult.text}
                      </div>

                      {nearbyResult.mapsSources.length > 0 && (
                        <div
                          className="pt-2.5 border-t space-y-1.5"
                          style={{ borderColor: theme.border }}
                        >
                          <p
                            className="text-xs font-semibold flex items-center gap-1"
                            style={{ color: theme.textPrimary }}
                          >
                            <MapPin
                              className="w-3.5 h-3.5"
                              style={{ color: theme.textSecondary }}
                            />
                            Google Maps Links
                          </p>
                          <ul className="space-y-1.5">
                            {nearbyResult.mapsSources.map((src, idx) => (
                              <li key={`${src.uri}_${idx}`} className="text-xs">
                                <a
                                  href={src.uri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium underline"
                                  style={{ color: theme.accentSoftText }}
                                >
                                  <span>{src.title}</span>
                                  <ExternalLink className="w-3 h-3 shrink-0" />
                                </a>
                                {src.snippets && src.snippets.length > 0 && (
                                  <p
                                    className="text-[11px] italic pl-2 mt-0.5"
                                    style={{ color: theme.textSecondary }}
                                  >
                                    “{src.snippets[0]}”
                                  </p>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <form
                onSubmit={handleBooking}
                className="p-4 rounded-xl border space-y-3"
                style={{
                  backgroundColor: theme.softBg,
                  borderColor: theme.border,
                }}
              >
                <h3
                  className="font-semibold text-sm"
                  style={{ color: theme.textPrimary }}
                >
                  Book or Inquire (Monthly Stay)
                </h3>

                <div>
                  <label
                    className="block text-xs font-medium mb-1"
                    style={{ color: theme.textSecondary }}
                  >
                    Select Room Type
                  </label>
                  <select
                    value={selectedSeater}
                    onChange={(e) =>
                      setSelectedSeater(Number(e.target.value) as SeaterType)
                    }
                    className="w-full text-sm border rounded-lg px-2.5 py-2"
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                      color: theme.textPrimary,
                    }}
                  >
                    {hostel.rooms.map((r) => (
                      <option key={r.seater} value={r.seater}>
                        {r.seater}-Seater — NPR{' '}
                        {r.monthlyPriceNpr.toLocaleString()}/mo (
                        {r.availableBeds} left)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    className="block text-xs font-medium mb-1"
                    style={{ color: theme.textSecondary }}
                  >
                    Move-in Date
                  </label>
                  <input
                    type="date"
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value)}
                    className="w-full text-sm border rounded-lg px-2.5 py-2"
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                      color: theme.textPrimary,
                    }}
                  />
                </div>

                <div>
                  <label
                    className="block text-xs font-medium mb-1"
                    style={{ color: theme.textSecondary }}
                  >
                    Message to Owner
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask about visit timing, food, or seat availability..."
                    className="w-full text-sm border rounded-lg p-2.5"
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                      color: theme.textPrimary,
                    }}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: theme.accentBg,
                    color: theme.accentText,
                  }}
                >
                  <Send className="w-4 h-4" />
                  {isAuthenticated
                    ? 'Send Booking Request'
                    : 'Sign In to Send Request'}
                </button>

                <p
                  className="text-[11px] text-center"
                  style={{ color: theme.textSecondary }}
                >
                  Optional eSewa / Khalti booking deposit available after owner
                  confirmation.
                </p>

                {bookingSent && (
                  <div
                    className="p-2.5 rounded-lg border text-xs"
                    style={{
                      backgroundColor: theme.accentSoftBg,
                      borderColor: theme.accentBg,
                      color: theme.accentSoftText,
                    }}
                  >
                    Booking request sent! Track status in your Student
                    Dashboard.
                  </div>
                )}
              </form>

              <div
                className="p-3.5 rounded-xl border space-y-2"
                style={{
                  borderColor: theme.border,
                  backgroundColor: theme.cardBg,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs flex items-center gap-1"
                    style={{ color: theme.textSecondary }}
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    Meals Included (4x/day)
                  </span>
                  <button
                    onClick={() => setShowReport(!showReport)}
                    className="text-xs text-rose-500 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Flag className="w-3 h-3" />
                    Report Listing
                  </button>
                </div>

                {showReport && (
                  <form onSubmit={handleReport} className="space-y-2 pt-2">
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full text-xs border rounded-lg px-2 py-1.5"
                      style={{
                        backgroundColor: theme.pageBg,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      }}
                    >
                      <option>Inaccurate Pricing / Info</option>
                      <option>Poor Hygiene / Service</option>
                      <option>Fake Listing</option>
                    </select>
                    <textarea
                      rows={2}
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Describe the issue for Admin review..."
                      className="w-full text-xs border rounded-lg p-2"
                      style={{
                        backgroundColor: theme.pageBg,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      }}
                    />
                    <button
                      type="submit"
                      className="w-full py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
                    >
                      Submit Report to Admin
                    </button>
                  </form>
                )}

                {reportSent && (
                  <p
                    className="text-xs font-medium"
                    style={{ color: theme.accentSoftText }}
                  >
                    Report sent to Admin queue.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
