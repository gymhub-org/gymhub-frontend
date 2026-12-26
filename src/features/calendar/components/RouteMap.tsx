import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPinOff, RotateCw } from "lucide-react";
import { workoutService } from "../../../services/workout";
import { useT } from "../../../i18n/I18nContext";

interface RoutePoint {
  lat: number;
  lon: number;
  ele: number | null;
}

interface Props {
  workoutId: string;
}

// The OpenStreetMap tile usage policy asks for this exact host (no {s} subdomains) and
// for a visible, linked credit on every map.
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>';

type Status = "loading" | "ok" | "empty" | "error";

/** Shown when the activity has no GPS route (distinct from a failed load). */
export const NoRouteState: React.FC = () => {
  const { t } = useT();
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white/[0.02] border border-white/[0.06]">
      <MapPinOff size={15} className="text-slate-600 shrink-0" />
      <p className="text-xs font-bold text-slate-600 tracking-wide">
        {t("calendar.route.none")}
      </p>
    </div>
  );
};
const RouteMap: React.FC<Props> = ({ workoutId }) => {
  const { t } = useT();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");

    const init = async () => {
      let points: RoutePoint[] = [];
      try {
        points = await workoutService.getRoute(workoutId);
      } catch {
        if (!cancelled) setStatus("error");
        return;
      }

      if (cancelled) return;
      if (points.length < 2) {
        setStatus("empty");
        return;
      }

      if (!containerRef.current) return;

      // Destroy any previous map instance on the same container
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const latlngs: L.LatLngTuple[] = points.map((p) => [p.lat, p.lon]);

      const map = L.map(containerRef.current, { zoomControl: true });
      mapRef.current = map;

      L.tileLayer(TILE_URL, {
        maxZoom: 18,
        attribution: OSM_ATTRIBUTION,
      }).addTo(map);

      const polyline = L.polyline(latlngs, {
        color: "#22d3ee",
        weight: 3,
        opacity: 0.9,
      }).addTo(map);
      map.fitBounds(polyline.getBounds(), { padding: [16, 16] });

      const circleOpts = {
        radius: 6,
        fillOpacity: 1,
        weight: 2,
        color: "#0f172a",
      };
      L.circleMarker(latlngs[0], { ...circleOpts, fillColor: "#4ade80" }).addTo(
        map,
      );
      L.circleMarker(latlngs[latlngs.length - 1], {
        ...circleOpts,
        fillColor: "#f87171",
      }).addTo(map);

      if (!cancelled) setStatus("ok");
    };

    init();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [workoutId, attempt]);

  if (status === "empty") return <NoRouteState />;

  if (status === "error") {
    return (
      <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white/[0.02] border border-white/[0.06]">
        <MapPinOff size={15} className="text-slate-600 shrink-0" />
        <p className="text-xs font-bold text-slate-600 tracking-wide">
          {t("calendar.route.error")}
        </p>
        <button
          onClick={() => setAttempt((n) => n + 1)}
          className="ml-auto flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-primary transition-colors"
        >
          <RotateCw size={11} />
          {t("common.retry")}
        </button>
      </div>
    );
  }

  return (
    <div className="relative rounded-lg overflow-hidden border border-white/10">
      {status === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-10">
          <p className="text-xs font-bold text-slate-500 tracking-wide animate-pulse">
            {t("calendar.route.loading")}
          </p>
        </div>
      )}
      <div ref={containerRef} style={{ height: 220 }} />
    </div>
  );
};

export default RouteMap;
