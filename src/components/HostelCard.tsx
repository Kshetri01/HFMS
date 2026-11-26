import { useState } from 'react';
import { Heart, Star, Building2 } from 'lucide-react';
import { Hostel, Language } from '../types/hfms';
import { ThreeColorTheme } from '../themes';
import { formatDistanceLabel } from '../utils/location';

interface HostelCardProps {
  theme: ThreeColorTheme;
  hostel: Hostel;
  gpsDistanceKm: number | null;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  isCompared: boolean;
  onToggleCompare: (id: string) => void;
  onViewDetails: (hostel: Hostel) => void;
  lang: Language;
}

export function HostelCard({
  theme,
  hostel,
  gpsDistanceKm,
  isFavorite,
  onToggleFavorite,
  isCompared,
  onToggleCompare,
  onViewDetails,
  lang,
}: HostelCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const totalAvailableBeds = hostel.rooms.reduce(
    (sum, r) => sum + r.availableBeds,
    0
  );

  const priceLabel =
    hostel.minPriceNpr === hostel.maxPriceNpr
      ? `NPR ${hostel.minPriceNpr.toLocaleString()} / ${
          lang === 'en' ? 'month' : 'महिना'
        }`
      : `NPR ${hostel.minPriceNpr.toLocaleString()} – ${hostel.maxPriceNpr.toLocaleString()} / ${
          lang === 'en' ? 'month' : 'महिना'
        }`;

  const amenitiesPreview =
    hostel.amenities.slice(0, 3).join(' · ') +
    (hostel.amenities.length > 3 ? ` +${hostel.amenities.length - 3}` : '');

  return (
    <article
      className="rounded-xl border overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.border,
        color: theme.textPrimary,
      }}
    >
      <div className="relative h-48" style={{ backgroundColor: theme.softBg }}>
        {imgFailed ? (
          <div
            className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center"
            style={{ color: theme.textSecondary }}
          >
            <Building2 className="w-8 h-8 opacity-40" />
            <span className="text-xs font-medium">{hostel.name}</span>
          </div>
        ) : (
          <img
            src={hostel.image}
            alt={hostel.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        )}

        <button
          type="button"
          onClick={() => onToggleFavorite(hostel.id)}
          aria-label="Save to favorites"
          className="absolute top-3 right-3 p-2 rounded-lg bg-white/95 hover:bg-white shadow-sm cursor-pointer transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${
              isFavorite ? 'fill-rose-500 text-rose-500' : 'text-neutral-600'
            }`}
          />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Quiet unboxed metadata line */}
          <div
            className="flex flex-wrap items-center gap-1.5 text-xs tabular-nums"
            style={{ color: theme.textSecondary }}
          >
            <span className="font-medium" style={{ color: theme.textPrimary }}>
              {gpsDistanceKm !== null
                ? `${hostel.area} (${formatDistanceLabel(gpsDistanceKm, lang)})`
                : hostel.area}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{hostel.rating.toFixed(1)}</span>
              <span>({hostel.reviewCount})</span>
            </span>
            {hostel.verified && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className="font-medium"
                  style={{ color: theme.accentSoftText }}
                >
                  {lang === 'en' ? 'Verified' : 'प्रमाणित'}
                </span>
              </>
            )}
          </div>

          <h3
            className="font-semibold text-base leading-snug"
            style={{ color: theme.textPrimary }}
          >
            {hostel.name}
          </h3>

          <p
            className="text-sm font-bold tabular-nums"
            style={{ color: theme.textPrimary }}
          >
            {priceLabel}
          </p>

          <p
            className="text-xs leading-relaxed"
            style={{ color: theme.textSecondary }}
          >
            {lang === 'en' ? `For ${hostel.forWhom}` : hostel.forWhom}
            {' · '}
            <span className="tabular-nums">
              {totalAvailableBeds}{' '}
              {lang === 'en' ? 'beds available' : 'बेड खाली'}
            </span>
          </p>

          <p
            className="text-xs truncate pt-0.5"
            style={{ color: theme.textSecondary }}
            title={hostel.amenities.join(', ')}
          >
            {amenitiesPreview}
          </p>
        </div>

        <div
          className="pt-3.5 border-t flex items-center justify-between gap-3"
          style={{ borderColor: theme.border }}
        >
          <label
            className="inline-flex items-center gap-1.5 text-xs cursor-pointer select-none"
            style={{ color: theme.textSecondary }}
          >
            <input
              type="checkbox"
              checked={isCompared}
              onChange={() => onToggleCompare(hostel.id)}
              className="rounded cursor-pointer"
              style={{ accentColor: theme.accentBg }}
            />
            <span>{lang === 'en' ? 'Compare' : 'तुलना'}</span>
          </label>

          <button
            type="button"
            onClick={() => onViewDetails(hostel)}
            className="px-4 py-2 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: theme.accentBg,
              color: theme.accentText,
            }}
          >
            {lang === 'en' ? 'View Details' : 'विवरण हेर्नुहोस्'}
          </button>
        </div>
      </div>
    </article>
  );
}
