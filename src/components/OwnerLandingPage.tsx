import {
  Building2,
  BedDouble,
  Calendar,
  ShieldCheck,
  FileCheck2,
} from 'lucide-react';
import { Hostel, BookingRequest, SeaterType } from '../types/hfms';
import { ThreeColorTheme } from '../themes';

interface OwnerLandingPageProps {
  theme: ThreeColorTheme;
  ownerName: string;
  hostel: Hostel;
  bookings: BookingRequest[];
  onUpdateRoomBeds: (hostelId: string, seater: SeaterType, delta: number) => void;
  onUpdateBookingStatus: (
    bookingId: string,
    status: 'Accepted' | 'Rejected'
  ) => void;
}

export function OwnerLandingPage({
  theme,
  ownerName,
  hostel,
  bookings,
  onUpdateRoomBeds,
  onUpdateBookingStatus,
}: OwnerLandingPageProps) {
  const totalBeds = hostel.rooms.reduce((s, r) => s + r.totalBeds, 0);
  const availableBeds = hostel.rooms.reduce((s, r) => s + r.availableBeds, 0);
  const pendingBookings = bookings.filter((b) => b.status === 'Pending');

  return (
    <main className="flex-1" style={{ backgroundColor: theme.pageBg }}>
      {/* Owner Hero (Consistent Paper White & Ink Black Header) */}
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
              Hostel Owner Portal · Verified Property · {hostel.area}
            </p>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight text-balance"
              style={{ color: theme.heroText }}
            >
              Welcome back, {ownerName}
            </h1>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: theme.heroMuted }}
            >
              Manage <strong>{hostel.name}</strong> ({hostel.area}) — update
              real-time bed availability, respond to student inquiries, and keep
              your weekly food menu up to date.
            </p>
          </div>

        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Quick Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            className="p-4 rounded-xl border"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Active Listing
            </span>
            <p
              className="font-bold mt-1 truncate"
              style={{ color: theme.textPrimary }}
            >
              {hostel.name}
            </p>
            <span
              className="text-xs font-medium"
              style={{ color: theme.accentSoftText }}
            >
              Admin Verified
            </span>
          </div>
          <div
            className="p-4 rounded-xl border"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Available Beds
            </span>
            <p
              className="text-2xl font-bold mt-1 tabular-nums"
              style={{ color: theme.textPrimary }}
            >
              {availableBeds}{' '}
              <span
                className="text-xs font-normal"
                style={{ color: theme.textSecondary }}
              >
                / {totalBeds} total
              </span>
            </p>
          </div>
          <div
            className="p-4 rounded-xl border"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Pending Inquiries
            </span>
            <p
              className="text-2xl font-bold mt-1 tabular-nums"
              style={{ color: theme.textPrimary }}
            >
              {pendingBookings.length}
            </p>
          </div>
          <div
            className="p-4 rounded-xl border"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Student Rating
            </span>
            <p
              className="text-2xl font-bold mt-1 tabular-nums"
              style={{ color: theme.textPrimary }}
            >
              {hostel.rating.toFixed(1)} ★
            </p>
          </div>
        </section>

        {/* Quick Bed Availability Control */}
        <section
          className="rounded-xl border p-5 sm:p-6 space-y-4"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BedDouble className="w-5 h-5" style={{ color: theme.textPrimary }} />
              <h2 className="font-semibold" style={{ color: theme.textPrimary }}>
                Quick Bed Availability Update
              </h2>
            </div>
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Updates reflect immediately for students
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {hostel.rooms.map((room) => (
              <div
                key={room.seater}
                className="p-4 rounded-xl border flex items-center justify-between"
                style={{
                  backgroundColor: theme.softBg,
                  borderColor: theme.border,
                }}
              >
                <div>
                  <p
                    className="font-semibold text-sm"
                    style={{ color: theme.textPrimary }}
                  >
                    {room.seater}-Seater
                  </p>
                  <p className="text-xs" style={{ color: theme.textSecondary }}>
                    NPR {room.monthlyPriceNpr.toLocaleString()}/mo •{' '}
                    <strong>{room.availableBeds}</strong>/{room.totalBeds} free
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onUpdateRoomBeds(hostel.id, room.seater, -1)}
                    disabled={room.availableBeds <= 0}
                    className="px-2.5 py-1 rounded-lg border text-xs font-medium disabled:opacity-40 cursor-pointer"
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                      color: theme.textPrimary,
                    }}
                  >
                    -1
                  </button>
                  <button
                    onClick={() => onUpdateRoomBeds(hostel.id, room.seater, 1)}
                    disabled={room.availableBeds >= room.totalBeds}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    style={{
                      backgroundColor: theme.accentBg,
                      color: theme.accentText,
                    }}
                  >
                    +1
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Student Inquiries + Owner Verification Guide */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section
            className="lg:col-span-2 rounded-xl border p-5 sm:p-6 space-y-4"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5" style={{ color: theme.textPrimary }} />
              <h2 className="font-semibold" style={{ color: theme.textPrimary }}>
                Recent Student Booking Inquiries
              </h2>
            </div>

            {bookings.length === 0 ? (
              <p className="text-sm" style={{ color: theme.textSecondary }}>
                No inquiries yet.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: theme.border }}>
                {bookings.slice(0, 4).map((b) => (
                  <div
                    key={b.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    style={{ borderColor: theme.border }}
                  >
                    <div>
                      <p
                        className="font-medium text-sm"
                        style={{ color: theme.textPrimary }}
                      >
                        {b.studentName} — {b.seater}-Seater (Move-in:{' '}
                        {b.moveInDate})
                      </p>
                      <p className="text-xs" style={{ color: theme.textSecondary }}>
                        {b.message}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {b.status === 'Pending' ? (
                        <>
                          <button
                            onClick={() =>
                              onUpdateBookingStatus(b.id, 'Accepted')
                            }
                            className="px-2.5 py-1 rounded text-xs font-semibold cursor-pointer"
                            style={{
                              backgroundColor: theme.accentBg,
                              color: theme.accentText,
                            }}
                          >
                            Accept
                          </button>
                          <button
                            onClick={() =>
                              onUpdateBookingStatus(b.id, 'Rejected')
                            }
                            className="px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span
                          className="text-xs font-semibold"
                          style={{
                            color:
                              b.status === 'Accepted'
                                ? theme.accentSoftText
                                : '#BE123C',
                          }}
                        >
                          {b.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section
            className="rounded-xl border p-5 sm:p-6 space-y-3"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5" style={{ color: theme.textPrimary }} />
              <h2 className="font-semibold" style={{ color: theme.textPrimary }}>
                Owner Verification &amp; Rules
              </h2>
            </div>
            <ul
              className="text-xs space-y-2"
              style={{ color: theme.textSecondary }}
            >
              <li className="flex items-start gap-2">
                <ShieldCheck
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: theme.accentSoftText }}
                />
                <span>
                  Keep monthly NPR pricing and available bed counts accurate to
                  avoid student reports.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Building2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Material edits (address or ownership) require Admin
                  re-verification.
                </span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
