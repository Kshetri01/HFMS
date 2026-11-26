/// <reference types="google.maps" />
import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useMap,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { MapPin, ExternalLink } from 'lucide-react';
import { Hostel, Language } from '../types/hfms';
import { ThreeColorTheme } from '../themes';
import {
  Coordinates,
  calculateDistanceKm,
  formatDistanceLabel,
} from '../utils/location';

interface HostelMapViewProps {
  hostels: Hostel[];
  theme: ThreeColorTheme;
  userCoords: Coordinates | null;
  selectedArea: string;
  activeHostelId: string | null;
  onActiveHostelChange: (id: string | null) => void;
  onOpenHostelDetails: (hostel: Hostel) => void;
  lang: Language;
}

const DEFAULT_CENTER: Coordinates = { lat: 27.6825, lng: 85.294 };
const Z_INDEX_SELECTED = 1000;
const Z_INDEX_HOVER = 999;

interface HostelMarkerItemProps {
  hostel: Hostel;
  isSelected: boolean;
  isHovered: boolean;
  baseZIndex: number;
  theme: ThreeColorTheme;
  onHoverChange: (id: string | null) => void;
  onMarkerSelect: (hostel: Hostel) => void;
  registerMarker: (
    id: string,
    marker: google.maps.marker.AdvancedMarkerElement | null
  ) => void;
}

function HostelMarkerItem({
  hostel,
  isSelected,
  isHovered,
  baseZIndex,
  theme,
  onHoverChange,
  onMarkerSelect,
  registerMarker,
}: HostelMarkerItemProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  useEffect(() => {
    registerMarker(hostel.id, marker);
    return () => registerMarker(hostel.id, null);
  }, [hostel.id, marker, registerMarker]);

  const zIndex = isSelected
    ? Z_INDEX_SELECTED
    : isHovered
    ? Z_INDEX_HOVER
    : baseZIndex;

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: hostel.lat, lng: hostel.lng }}
      title={`${hostel.name} — NPR ${hostel.minPriceNpr.toLocaleString()}/mo`}
      zIndex={zIndex}
      onMouseEnter={() => onHoverChange(hostel.id)}
      onMouseLeave={() => onHoverChange(null)}
      onClick={() => onMarkerSelect(hostel)}
    >
      <Pin
        background={isSelected ? theme.navBg : theme.accentBg}
        borderColor={isSelected ? theme.accentBg : theme.navBg}
        glyphColor={isSelected ? theme.accentBg : theme.accentText}
        scale={isSelected ? 1.25 : isHovered ? 1.15 : 1}
      />
    </AdvancedMarker>
  );
}

interface MapViewportControllerProps {
  hostels: Hostel[];
  userCoords: Coordinates | null;
  activeHostel: Hostel | null;
}

function MapViewportController({
  hostels,
  userCoords,
  activeHostel,
}: MapViewportControllerProps) {
  const map = useMap();

  const boundsKey = useMemo(() => {
    const ids = hostels.map((h) => `${h.id}:${h.lat},${h.lng}`).join('|');
    const gps = userCoords ? `${userCoords.lat},${userCoords.lng}` : 'no-gps';
    return `${ids}__${gps}`;
  }, [hostels, userCoords]);

  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps) return;
    if (hostels.length === 0 && !userCoords) return;

    const totalPoints = hostels.length + (userCoords ? 1 : 0);
    if (totalPoints === 1) {
      const single = hostels[0]
        ? { lat: hostels[0].lat, lng: hostels[0].lng }
        : userCoords!;
      map.panTo(single);
      map.setZoom(15);
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    hostels.forEach((h) => bounds.extend({ lat: h.lat, lng: h.lng }));
    if (userCoords) {
      bounds.extend(userCoords);
    }
    map.fitBounds(bounds, { top: 56, right: 48, bottom: 48, left: 48 });
  }, [map, boundsKey, hostels, userCoords]);

  useEffect(() => {
    if (!map || !activeHostel) return;
    map.panTo({ lat: activeHostel.lat, lng: activeHostel.lng });
  }, [map, activeHostel]);

  return null;
}

interface HostelMapCanvasProps {
  hostels: Hostel[];
  theme: ThreeColorTheme;
  userCoords: Coordinates | null;
  selectedArea: string;
  activeHostelId: string | null;
  onActiveHostelChange: (id: string | null) => void;
  onOpenHostelDetails: (hostel: Hostel) => void;
  lang: Language;
}

function HostelMapCanvas({
  hostels,
  theme,
  userCoords,
  selectedArea,
  activeHostelId,
  onActiveHostelChange,
  onOpenHostelDetails,
  lang,
}: HostelMapCanvasProps) {
  const apiStatus = useApiLoadingStatus();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [markerLookup, setMarkerLookup] = useState<
    Record<string, google.maps.marker.AdvancedMarkerElement | null>
  >({});

  const registerMarker = useCallback(
    (id: string, marker: google.maps.marker.AdvancedMarkerElement | null) => {
      setMarkerLookup((prev) => {
        if (prev[id] === marker) return prev;
        return { ...prev, [id]: marker };
      });
    },
    []
  );

  // Sort northernmost first so southern pins naturally stack on top
  const sortedHostels = useMemo(() => {
    return [...hostels]
      .sort((a, b) => b.lat - a.lat)
      .map((h, idx) => ({ hostel: h, baseZIndex: idx + 1 }));
  }, [hostels]);

  const activeHostel = useMemo(
    () => hostels.find((h) => h.id === activeHostelId) ?? null,
    [hostels, activeHostelId]
  );

  const activeMarker = activeHostel ? markerLookup[activeHostel.id] ?? null : null;

  const handleMarkerSelect = useCallback(
    (hostel: Hostel) => {
      onActiveHostelChange(hostel.id);
    },
    [onActiveHostelChange]
  );

  const handleCloseInfoWindow = useCallback(() => {
    onActiveHostelChange(null);
  }, [onActiveHostelChange]);

  const activeGpsDistance =
    activeHostel && userCoords
      ? calculateDistanceKm(userCoords, {
          lat: activeHostel.lat,
          lng: activeHostel.lng,
        })
      : null;

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div
        className="w-full h-[460px] lg:h-[560px] rounded-lg border flex flex-col items-center justify-center p-6 text-center space-y-2"
        style={{
          backgroundColor: theme.softBg,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
      >
        <MapPin className="w-8 h-8 opacity-60" />
        <p className="text-sm font-semibold">
          Google Maps could not be loaded right now.
        </p>
        <p className="text-xs max-w-md" style={{ color: theme.textSecondary }}>
          Please verify your network connection or Google Maps API key
          configuration, or switch to Grid View to browse hostels.
        </p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-[460px] lg:h-[560px] rounded-lg border overflow-hidden"
      style={{
        backgroundColor: theme.softBg,
        borderColor: theme.border,
      }}
    >
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={13}
        gestureHandling="greedy"
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={true}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <MapViewportController
          hostels={hostels}
          userCoords={userCoords}
          activeHostel={activeHostel}
        />

        {sortedHostels.map(({ hostel, baseZIndex }) => (
          <HostelMarkerItem
            key={hostel.id}
            hostel={hostel}
            isSelected={activeHostelId === hostel.id}
            isHovered={hoveredId === hostel.id}
            baseZIndex={baseZIndex}
            theme={theme}
            onHoverChange={setHoveredId}
            onMarkerSelect={handleMarkerSelect}
            registerMarker={registerMarker}
          />
        ))}

        {userCoords && (
          <AdvancedMarker
            position={userCoords}
            title="Your Current GPS Location"
            zIndex={Z_INDEX_SELECTED + 10}
          >
            <div
              className="w-4 h-4 rounded-full border-2 border-white shadow-md"
              style={{ backgroundColor: '#2563EB' }}
              title="Your GPS Location"
            />
          </AdvancedMarker>
        )}

        {activeHostel && activeMarker && (
          <InfoWindow
            anchor={activeMarker}
            maxWidth={250}
            pixelOffset={[0, -4]}
            onCloseClick={handleCloseInfoWindow}
          >
            <div className="p-0.5 text-neutral-900 min-w-[180px] space-y-1.5">
              <div className="font-bold text-xs leading-snug pr-4">
                {activeHostel.name}
              </div>
              <div className="text-[11px] text-neutral-600">
                {activeHostel.area}
                {activeGpsDistance !== null
                  ? ` • ${formatDistanceLabel(activeGpsDistance, lang)}`
                  : ''}
                {' • '}
                {activeHostel.forWhom}
              </div>
              <div className="text-xs font-semibold text-neutral-900">
                NPR {activeHostel.minPriceNpr.toLocaleString()}
                {activeHostel.maxPriceNpr > activeHostel.minPriceNpr
                  ? ` – ${activeHostel.maxPriceNpr.toLocaleString()}`
                  : ''}{' '}
                / month
              </div>
              <button
                type="button"
                onClick={() => onOpenHostelDetails(activeHostel)}
                className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: theme.accentBg,
                  color: theme.accentText,
                }}
              >
                <span>View Details</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Compact status overlay */}
      <div
        className="absolute top-3 left-3 z-10 px-2.5 py-1.5 rounded-md border text-[11px] shadow-sm pointer-events-none"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.border,
          color: theme.textPrimary,
        }}
      >
        <strong>{hostels.length}</strong>{' '}
        {hostels.length === 1 ? 'hostel' : 'hostels'} •{' '}
        {userCoords
          ? `GPS Active (${userCoords.lat.toFixed(4)}, ${userCoords.lng.toFixed(4)})`
          : selectedArea === 'All Areas'
          ? 'Kathmandu & Lalitpur'
          : selectedArea}
      </div>
    </div>
  );
}

export function HostelMapView(props: HostelMapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as
    | string
    | undefined;

  if (!apiKey || apiKey === 'MY_GOOGLE_MAPS_API_KEY') {
    return (
      <div
        className="w-full h-[460px] lg:h-[560px] rounded-lg border flex flex-col items-center justify-center p-6 text-center space-y-2"
        style={{
          backgroundColor: props.theme.softBg,
          borderColor: props.theme.border,
          color: props.theme.textPrimary,
        }}
      >
        <MapPin className="w-8 h-8 opacity-60" />
        <p className="text-sm font-semibold">
          Google Maps API key is not configured.
        </p>
        <p
          className="text-xs max-w-md"
          style={{ color: props.theme.textSecondary }}
        >
          Configure <code>VITE_GOOGLE_MAPS_API_KEY</code> in your environment to
          display interactive hostel pins on the map.
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['marker']}
      language="en"
      region="NP"
    >
      <HostelMapCanvas {...props} />
    </APIProvider>
  );
}
