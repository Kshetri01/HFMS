import {
  Heart,
  Calendar,
  AlertTriangle,
  Trash2,
  ArrowLeft,
} from 'lucide-react';
import { Hostel, BookingRequest, ComplaintReport } from '../types/hfms';
import { ThreeColorTheme } from '../themes';

interface UserDashboardProps {
  theme: ThreeColorTheme;
  userName: string;
  favorites: Hostel[];
  onRemoveFavorite: (id: string) => void;
  onViewHostel: (hostel: Hostel) => void;
  bookings: BookingRequest[];
  complaints: ComplaintReport[];
  onBackToBrowse: () => void;
}

export function UserDashboard({
  theme,
  userName,
  favorites,
  onRemoveFavorite,
  onViewHostel,
  bookings,
  complaints,
  onBackToBrowse,
}: UserDashboardProps) {
  const acceptedCount = bookings.filter((b) => b.status === 'Accepted').length;

  return (
    <main className="flex-1" style={{ backgroundColor: theme.pageBg }}>
      {/* Consistent Student Dashboard Header */}
      <section
        className="border-b"
        style={{
          backgroundColor: theme.heroBg,
          color: theme.heroText,
          borderColor: theme.border,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-9 sm:py-11 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p
              className="text-xs font-medium"
              style={{ color: theme.accentSoftText }}
            >
              Student Dashboard · {userName}
            </p>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight text-balance"
              style={{ color: theme.heroText }}
            >
              My Hostel Activity
            </h1>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: theme.heroMuted }}
            >
              Manage your saved hostels, track monthly booking inquiries, and
              review submitted reports.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToBrowse}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm self-start md:self-auto cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: theme.accentBg,
              color: theme.accentText,
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Browse Hostels</span>
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Consistent 4-Column Summary Metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div
            className="p-4 rounded-xl border"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
            }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Saved Hostels
            </span>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: theme.textPrimary }}
            >
              {favorites.length}
            </p>
          </div>

          <div
            className="p-4 rounded-xl border"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
            }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Booking Inquiries
            </span>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: theme.textPrimary }}
            >
              {bookings.length}
            </p>
          </div>

          <div
            className="p-4 rounded-xl border"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
            }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Accepted Requests
            </span>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: theme.accentSoftText }}
            >
              {acceptedCount}
            </p>
          </div>

          <div
            className="p-4 rounded-xl border"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
            }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Submitted Reports
            </span>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: theme.textPrimary }}
            >
              {complaints.length}
            </p>
          </div>
        </section>

        {/* Booking Inquiries */}
        <section
          className="rounded-xl border p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
          }}
        >
          <div className="flex items-center gap-2">
            <Calendar
              className="w-5 h-5"
              style={{ color: theme.textPrimary }}
            />
            <h2
              className="font-semibold text-base"
              style={{ color: theme.textPrimary }}
            >
              My Booking &amp; Inquiry Requests ({bookings.length})
            </h2>
          </div>

          {bookings.length === 0 ? (
            <p className="text-sm" style={{ color: theme.textSecondary }}>
              No booking requests yet. Browse hostels and send an inquiry.
            </p>
          ) : (
            <div className="divide-y" style={{ borderColor: theme.border }}>
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  style={{ borderColor: theme.border }}
                >
                  <div>
                    <p
                      className="font-semibold text-sm"
                      style={{ color: theme.textPrimary }}
                    >
                      {b.hostelName} · {b.seater}-Seater Room
                    </p>
                    <p
                      className="text-xs mt-0.5 tabular-nums"
                      style={{ color: theme.textSecondary }}
                    >
                      Move-in: {b.moveInDate} · Sent: {b.createdAt}
                    </p>
                    <p
                      className="text-xs mt-1"
                      style={{ color: theme.textSecondary }}
                    >
                      {b.message}
                    </p>
                  </div>
                  <span
                    className="self-start sm:self-center text-xs font-semibold"
                    style={{
                      color:
                        b.status === 'Accepted'
                          ? theme.accentSoftText
                          : b.status === 'Rejected'
                          ? '#BE123C'
                          : '#B45309',
                    }}
                  >
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Saved Favorites */}
        <section
          className="rounded-xl border p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
          }}
        >
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500" />
            <h2
              className="font-semibold text-base"
              style={{ color: theme.textPrimary }}
            >
              Saved Favorites ({favorites.length})
            </h2>
          </div>

          {favorites.length === 0 ? (
            <p className="text-sm" style={{ color: theme.textSecondary }}>
              No saved hostels yet. Click the heart icon on any hostel card to
              save it here.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {favorites.map((h) => (
                <div
                  key={h.id}
                  className="p-4 rounded-xl border flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: theme.softBg,
                    borderColor: theme.border,
                  }}
                >
                  <div className="min-w-0">
                    <p
                      className="font-semibold text-sm truncate"
                      style={{ color: theme.textPrimary }}
                    >
                      {h.name}
                    </p>
                    <p
                      className="text-xs tabular-nums mt-0.5"
                      style={{ color: theme.textSecondary }}
                    >
                      {h.area} · NPR {h.minPriceNpr.toLocaleString()}–
                      {h.maxPriceNpr.toLocaleString()}/mo
                    </p>
                    <button
                      type="button"
                      onClick={() => onViewHostel(h)}
                      className="text-xs font-semibold underline mt-1.5 cursor-pointer"
                      style={{ color: theme.accentSoftText }}
                    >
                      View Details
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(h.id)}
                    aria-label="Remove favorite"
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Submitted Reports */}
        <section
          className="rounded-xl border p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
          }}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h2
              className="font-semibold text-base"
              style={{ color: theme.textPrimary }}
            >
              My Submitted Reports ({complaints.length})
            </h2>
          </div>

          {complaints.length === 0 ? (
            <p className="text-sm" style={{ color: theme.textSecondary }}>
              No reports submitted.
            </p>
          ) : (
            <div className="divide-y" style={{ borderColor: theme.border }}>
              {complaints.map((c) => (
                <div
                  key={c.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  style={{ borderColor: theme.border }}
                >
                  <div>
                    <p
                      className="font-semibold text-sm"
                      style={{ color: theme.textPrimary }}
                    >
                      {c.hostelName} — {c.reason}
                    </p>
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: theme.textSecondary }}
                    >
                      {c.details}
                    </p>
                  </div>
                  <span
                    className="self-start sm:self-center text-xs font-semibold"
                    style={{ color: theme.accentSoftText }}
                  >
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
