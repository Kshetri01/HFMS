import { X, Check, Minus } from 'lucide-react';
import { Hostel } from '../types/hfms';
import { ALL_AMENITIES } from '../data/mockHostels';
import { ThreeColorTheme } from '../themes';
import {
  Coordinates,
  calculateDistanceKm,
  formatDistanceLabel,
} from '../utils/location';

interface CompareModalProps {
  theme: ThreeColorTheme;
  hostels: Hostel[];
  userCoords: Coordinates | null;
  onClose: () => void;
  onRemove: (id: string) => void;
}

export function CompareModal({
  theme,
  hostels,
  userCoords,
  onClose,
  onRemove,
}: CompareModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="rounded-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-xl border"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sticky top-0 border-b px-5 py-3.5 flex items-center justify-between"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
          }}
        >
          <h2 className="font-bold text-lg" style={{ color: theme.textPrimary }}>
            Compare Hostels Side-by-Side
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg cursor-pointer"
            style={{ color: theme.textSecondary }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-x-auto">
          {hostels.length === 0 ? (
            <p
              className="text-sm py-8 text-center"
              style={{ color: theme.textSecondary }}
            >
              Select at least 2 hostels using the &quot;Compare&quot; checkbox
              on any hostel card.
            </p>
          ) : (
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr
                  className="border-b"
                  style={{ borderColor: theme.border }}
                >
                  <th
                    className="p-3 font-medium w-44"
                    style={{ color: theme.textSecondary }}
                  >
                    Feature
                  </th>
                  {hostels.map((h) => (
                    <th key={h.id} className="p-3 min-w-[200px]">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="font-semibold"
                          style={{ color: theme.textPrimary }}
                        >
                          {h.name}
                        </span>
                        <button
                          onClick={() => onRemove(h.id)}
                          className="text-xs text-rose-500 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: theme.border }}>
                <tr style={{ borderColor: theme.border }}>
                  <td
                    className="p-3 font-medium"
                    style={{ color: theme.textSecondary }}
                  >
                    Monthly Price
                  </td>
                  {hostels.map((h) => (
                    <td
                      key={h.id}
                      className="p-3 font-semibold tabular-nums"
                      style={{ color: theme.textPrimary }}
                    >
                      NPR {h.minPriceNpr.toLocaleString()} –{' '}
                      {h.maxPriceNpr.toLocaleString()} / mo
                    </td>
                  ))}
                </tr>
                <tr style={{ borderColor: theme.border }}>
                  <td
                    className="p-3 font-medium"
                    style={{ color: theme.textSecondary }}
                  >
                    For Whom
                  </td>
                  {hostels.map((h) => (
                    <td
                      key={h.id}
                      className="p-3"
                      style={{ color: theme.textPrimary }}
                    >
                      {h.forWhom}
                    </td>
                  ))}
                </tr>
                <tr style={{ borderColor: theme.border }}>
                  <td
                    className="p-3 font-medium"
                    style={{ color: theme.textSecondary }}
                  >
                    {userCoords ? 'Location & Distance' : 'Location'}
                  </td>
                  {hostels.map((h) => {
                    const dist = userCoords
                      ? calculateDistanceKm(userCoords, {
                          lat: h.lat,
                          lng: h.lng,
                        })
                      : null;
                    return (
                      <td
                        key={h.id}
                        className="p-3"
                        style={{ color: theme.textSecondary }}
                      >
                        {h.area}
                        {dist !== null
                          ? ` (${formatDistanceLabel(dist)})`
                          : ''}
                      </td>
                    );
                  })}
                </tr>
                <tr style={{ borderColor: theme.border }}>
                  <td
                    className="p-3 font-medium"
                    style={{ color: theme.textSecondary }}
                  >
                    Seater Options
                  </td>
                  {hostels.map((h) => (
                    <td
                      key={h.id}
                      className="p-3 tabular-nums"
                      style={{ color: theme.textSecondary }}
                    >
                      {h.rooms
                        .map(
                          (r) =>
                            `${r.seater}S: NPR ${r.monthlyPriceNpr.toLocaleString()}`
                        )
                        .join(', ')}
                    </td>
                  ))}
                </tr>
                <tr style={{ borderColor: theme.border }}>
                  <td
                    className="p-3 font-medium"
                    style={{ color: theme.textSecondary }}
                  >
                    Rating
                  </td>
                  {hostels.map((h) => (
                    <td
                      key={h.id}
                      className="p-3 tabular-nums"
                      style={{ color: theme.textPrimary }}
                    >
                      {h.rating.toFixed(1)} ★ ({h.reviewCount})
                    </td>
                  ))}
                </tr>
                {ALL_AMENITIES.map((am) => (
                  <tr key={am} style={{ borderColor: theme.border }}>
                    <td
                      className="p-3"
                      style={{ color: theme.textSecondary }}
                    >
                      {am}
                    </td>
                    {hostels.map((h) => (
                      <td key={h.id} className="p-3">
                        {h.amenities.includes(am) ? (
                          <Check
                            className="w-4 h-4"
                            style={{ color: theme.accentBg }}
                          />
                        ) : (
                          <Minus
                            className="w-4 h-4 opacity-40"
                            style={{ color: theme.textSecondary }}
                          />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
