import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Polygon, useMap, Tooltip } from "react-leaflet";
import { LatLngTuple, LatLngBounds } from "leaflet";
import type { Land } from "@shared/schema";
import { Layers, Map as MapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

// Fix Leaflet's default icon path issues
import L from "leaflet";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MapProps {
  lands: Land[];
  highlightedLandId?: number | null;
  onLandClick?: (land: Land) => void;
  height?: string;
  previewPolygon?: { lat: number; lng: number }[];
  highlightAll?: boolean;
}

// Component to handle map movement/zoom
function MapController({ 
  lands, 
  highlightedLandId,
  previewPolygon,
  highlightAll
}: { 
  lands: Land[], 
  highlightedLandId?: number | null,
  previewPolygon?: { lat: number; lng: number }[],
  highlightAll?: boolean
}) {
  const map = useMap();

  useEffect(() => {
    // 1. Handle preview polygon (for Create/Edit form)
    if (previewPolygon && previewPolygon.length > 2) {
      const bounds = new LatLngBounds(previewPolygon.map(p => [p.lat, p.lng] as LatLngTuple));
      map.fitBounds(bounds, { padding: [50, 50] });
      return;
    }

    // 2. Handle highlight all lands
    if (highlightAll && lands.length > 0) {
      const allPoints: LatLngTuple[] = lands.flatMap(l => 
        l.boundary.map(p => [p.lat, p.lng] as LatLngTuple)
      );
      if (allPoints.length > 0) {
        const bounds = new LatLngBounds(allPoints);
        map.fitBounds(bounds, { padding: [50, 50] });
      }
      return;
    }

    // 3. Handle single highlighted land
    if (highlightedLandId) {
      const land = lands.find(l => l.id === highlightedLandId);
      if (land && land.boundary.length > 0) {
        const bounds = new LatLngBounds(land.boundary.map(p => [p.lat, p.lng] as LatLngTuple));
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 18 });
        return;
      }
    }

    // 4. Handle initial view with all lands
    if (lands.length > 0 && !highlightedLandId && !highlightAll) {
      const allPoints: LatLngTuple[] = lands.flatMap(l => 
        l.boundary.map(p => [p.lat, p.lng] as LatLngTuple)
      );
      if (allPoints.length > 0) {
        const bounds = new LatLngBounds(allPoints);
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [map, lands, highlightedLandId, previewPolygon, highlightAll]);

  return null;
}

export function MapView({ lands, highlightedLandId, onLandClick, height = "100%", previewPolygon, highlightAll }: MapProps) {
  const [mapType, setMapType] = useState<"normal" | "satellite">("normal");

  return (
    <div className="relative w-full rounded-2xl overflow-hidden shadow-inner border border-border" style={{ height }}>
      {/* Map Type Toggle */}
      <div className="absolute top-4 right-4 z-[400] bg-background/90 backdrop-blur-sm p-1 rounded-lg border border-border shadow-lg flex gap-1">
        <Button
          variant={mapType === "normal" ? "secondary" : "ghost"}
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => setMapType("normal")}
          title="Street View"
        >
          <MapIcon className="h-4 w-4" />
        </Button>
        <Button
          variant={mapType === "satellite" ? "secondary" : "ghost"}
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => setMapType("satellite")}
          title="Satellite View"
        >
          <Layers className="h-4 w-4" />
        </Button>
      </div>

      <MapContainer 
        center={[20.5937, 78.9629]} // Center of India (fallback)
        zoom={5} 
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
      >
        {mapType === "normal" ? (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        ) : (
          <TileLayer
            attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
        )}

        <MapController 
          lands={lands} 
          highlightedLandId={highlightedLandId} 
          previewPolygon={previewPolygon}
          highlightAll={highlightAll}
        />

        {/* Render Existing Lands */}
        {lands.map((land) => {
          const isHighlighted = highlightedLandId === land.id || highlightAll;
          const positions = land.boundary.map(p => [p.lat, p.lng] as LatLngTuple);

          return (
            <Polygon
              key={land.id}
              positions={positions}
              pathOptions={{
                color: isHighlighted ? "#064e3b" : "#059669", // Dark Green for border, Green for others
                fillColor: isHighlighted ? "#10b981" : "#34d399", // Green for fill
                fillOpacity: isHighlighted ? 0.7 : 0.4,
                weight: isHighlighted ? 4 : 2,
              }}
              eventHandlers={{
                click: () => onLandClick?.(land),
              }}
            >
              <Tooltip sticky>
                <div className="text-sm font-medium">
                  <div className="font-display font-bold">Survey No: {land.surveyNumber}</div>
                  <div>{land.village}</div>
                  <div className="text-xs text-muted-foreground">{land.area}</div>
                </div>
              </Tooltip>
            </Polygon>
          );
        })}

        {/* Render Preview Polygon (for creation form) */}
        {previewPolygon && previewPolygon.length > 2 && (
          <Polygon
            positions={previewPolygon.map(p => [p.lat, p.lng] as LatLngTuple)}
            pathOptions={{
              color: "#3b82f6", // Blue for draft
              fillColor: "#3b82f6",
              fillOpacity: 0.3,
              weight: 2,
              dashArray: "5, 10"
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
