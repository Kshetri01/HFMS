import { BedDouble, Calendar, Utensils, ArrowLeft } from 'lucide-react';
import { Hostel, BookingRequest, SeaterType } from '../types/hfms';
import { ThreeColorTheme } from '../themes';

interface OwnerDashboardProps {
  theme: ThreeColorTheme;
  ownerName: string;
  hostel: Hostel;
  onUpdateRoomBeds: (hostelId: string, seater: SeaterType, delta: number) => void;
  bookings: BookingRequest[];
  onUpdateBookingStatus: (
    bookingId: string,
    status: 'Accepted' | 'Rejected'
  ) => void;
  onBackToPortal: () => void;
}

export function OwnerDashboard({
  theme,
  ownerName,
  hostel,
  onUpdateRoomBeds,
  bookings,
  onUpdateBookingStatus,
  onBackToPortal,
}: OwnerDashboardProps) {
  const totalBeds = hostel.rooms.reduce((s, r) => s + r.totalBeds, 0);
  const availableBeds = hostel.rooms.reduce((s, r) => s + r.availableBeds, 0);
  const occupiedBeds = totalBeds - availableBeds;
  const pendingBookings = bookings.filter((b) => b.status === 'Pending');

  return (
    <main className="flex-1" style={{ backgroundColor: theme.pageBg }}>
      {/* Consistent Owner Header Banner (Matches OwnerLandingPage) */}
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
              Hostel Owner Dashboard · Verified Property · {hostel.area}
            </p>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight text-balance"
              style={{ color: theme.heroText }}
            >
              {hostel.name} Operations
            </h1>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: theme.heroMuted }}
            >
              Owner: <strong>{ownerName}</strong> ({hostel.address}) — manage
              room beds, student inquiries, and weekly meal timetable.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToPortal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: theme.accentBg,
                color: theme.accentText,
              }}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Owner Portal</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Consistent 4-Column KPI Row (Matches OwnerLandingPage) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div
            className="p-4 rounded-xl border"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Total Beds
            </span>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: theme.textPrimary }}
            >
              {totalBeds}
            </p>
          </div>

          <div
            className="p-4 rounded-xl border"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Occupied Beds
            </span>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: theme.textPrimary }}
            >
              {occupiedBeds}
            </p>
          </div>

          <div
            className="p-4 rounded-xl border"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <span className="text-xs" style={{ color: theme.textSecondary }}>
              Available Beds
            </span>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: theme.accentSoftText }}
            >
              {availableBeds}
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
              className="text-2xl font-bold mt-1"
              style={{ color: theme.textPrimary }}
            >
              {pendingBookings.length}
            </p>
          </div>
        </section>

        {/* Room & Bed Availability */}
        <section
          className="rounded-xl border p-5 sm:p-6 space-y-4"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BedDouble
                className="w-5 h-5"
                style={{ color: theme.textPrimary }}
              />
              <h2
                className="font-semibold text-base"
                style={{ color: theme.textPrimary }}
              >
                Real-Time Room &amp; Bed Availability (Monthly NPR)
              </h2>
            </div>
            <span
              className="text-xs hidden sm:inline"
              style={{ color: theme.textSecondary }}
            >
              Updates reflect immediately for students
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {hostel.rooms.map((room) => (
              <div
                key={room.seater}
                className="p-4 rounded-xl border flex flex-col justify-between gap-3"
                style={{
                  backgroundColor: theme.softBg,
                  borderColor: theme.border,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-semibold text-sm"
                      style={{ color: theme.textPrimary }}
                    >
                      {room.seater}-Seater Room
                    </span>
                    <span
                      className="text-xs font-medium tabular-nums"
                      style={{ color: theme.textSecondary }}
                    >
                      NPR {room.monthlyPriceNpr.toLocaleString()} / mo
                    </span>
                  </div>
                  <p
                    className="text-xs mt-1 tabular-nums"
                    style={{ color: theme.textSecondary }}
                  >
                    Available: <strong>{room.availableBeds}</strong> /{' '}
                    {room.totalBeds} beds
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateRoomBeds(hostel.id, room.seater, -1)}
                    disabled={room.availableBeds <= 0}
                    className="px-3 py-1.5 rounded-lg border text-xs font-medium disabled:opacity-40 cursor-pointer"
                    style={{
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                      color: theme.textPrimary,
                    }}
                  >
                    -1 Bed (Occupied)
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateRoomBeds(hostel.id, room.seater, 1)}
                    disabled={room.availableBeds >= room.totalBeds}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    style={{
                      backgroundColor: theme.accentBg,
                      color: theme.accentText,
                    }}
                  >
                    +1 Bed (Free)
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Booking Requests */}
        <section
          className="rounded-xl border p-5 sm:p-6 space-y-4"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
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
              Incoming Booking &amp; Inquiry Requests ({bookings.length})
            </h2>
          </div>

          {bookings.length === 0 ? (
            <p className="text-sm" style={{ color: theme.textSecondary }}>
              No booking requests yet.
            </p>
          ) : (
            <div className="divide-y" style={{ borderColor: theme.border }}>
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{ borderColor: theme.border }}
                >
                  <div>
                    <p
                      className="font-semibold text-sm"
                      style={{ color: theme.textPrimary }}
                    >
                      {b.studentName} — {b.seater}-Seater (Move-in:{' '}
                      {b.moveInDate})
                    </p>
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: theme.textSecondary }}
                    >
                      {b.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {b.status === 'Pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBookingStatus(b.id, 'Accepted')
                          }
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                          style={{
                            backgroundColor: theme.accentBg,
                            color: theme.accentText,
                          }}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBookingStatus(b.id, 'Rejected')
                          }
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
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

        {/* Weekly Food Menu */}
        <section
          className="rounded-xl border p-5 sm:p-6 space-y-4"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
        >
          <div className="flex items-center gap-2">
            <Utensils
              className="w-5 h-5"
              style={{ color: theme.textPrimary }}
            />
            <h2
              className="font-semibold text-base"
              style={{ color: theme.textPrimary }}
            >
              Weekly Food Menu &amp; Meal Timetable
            </h2>
          </div>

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
                  <th className="p-3 font-semibold">Day</th>
                  <th className="p-3 font-semibold">Breakfast</th>
                  <th className="p-3 font-semibold">Lunch</th>
                  <th className="p-3 font-semibold">Snacks</th>
                  <th className="p-3 font-semibold">Dinner</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: theme.border }}>
                {hostel.foodMenu.map((m) => (
                  <tr key={m.day} style={{ borderColor: theme.border }}>
                    <td
                      className="p-3 font-semibold"
                      style={{ color: theme.textPrimary }}
                    >
                      {m.day}
                    </td>
                    <td className="p-3" style={{ color: theme.textSecondary }}>
                      {m.breakfast}
                    </td>
                    <td className="p-3" style={{ color: theme.textSecondary }}>
                      {m.lunch}
                    </td>
                    <td className="p-3" style={{ color: theme.textSecondary }}>
                      {m.snacks}
                    </td>
                    <td className="p-3" style={{ color: theme.textSecondary }}>
                      {m.dinner}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
