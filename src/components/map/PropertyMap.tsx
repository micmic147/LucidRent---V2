import { useState, useCallback } from "react";
import { GoogleMap, useJsApiLoader, MarkerF, InfoWindowF } from "@react-google-maps/api";
import PropertyInfoCard from "./PropertyInfoCard";

const ISRAEL_CENTER = { lat: 31.8, lng: 34.8 };
const MAP_STYLE = { width: "100%", height: "100%" };

interface PropertyMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  address?: string | null;
  city?: string | null;
  neighborhood?: string | null;
  monthly_rent?: number | null;
  true_monthly_cost?: number | null;
  rooms?: number | null;
  status: string;
  final_match_score?: number | null;
  within_budget_status?: string | null;
}

interface Props {
  properties: PropertyMarker[];
  apiKey: string;
}

const statusMarkerColor: Record<string, string> = {
  "חדש": "#3b82f6",
  "ליצירת קשר": "#f59e0b",
  "ביקור נקבע": "#8b5cf6",
  "בוקר": "#8b5cf6",
  "בבדיקה": "#3b82f6",
  "במשא ומתן": "#f59e0b",
  "מועמד מוביל": "#22c55e",
  "נחתם": "#22c55e",
  "נדחה": "#ef4444",
};

const PropertyMap = ({ properties, apiKey }: Props) => {
  const [selected, setSelected] = useState<PropertyMarker | null>(null);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    language: "he",
  });

  const onMapClick = useCallback(() => setSelected(null), []);

  if (!isLoaded) {
    return <div className="flex items-center justify-center h-full text-muted-foreground">טוען מפה...</div>;
  }

  return (
    <GoogleMap
      mapContainerStyle={MAP_STYLE}
      center={properties.length > 0 ? { lat: properties[0].latitude, lng: properties[0].longitude } : ISRAEL_CENTER}
      zoom={properties.length > 0 ? 12 : 8}
      onClick={onMapClick}
      options={{ gestureHandling: "greedy", streetViewControl: false, mapTypeControl: false }}
    >
      {properties.map((p) => (
        <MarkerF
          key={p.id}
          position={{ lat: p.latitude, lng: p.longitude }}
          onClick={() => setSelected(p)}
          icon={{
            path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z",
            fillColor: statusMarkerColor[p.status] || "#6b7280",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 2,
            scale: 1.5,
            anchor: new google.maps.Point(12, 22),
          }}
        />
      ))}

      {selected && (
        <InfoWindowF
          position={{ lat: selected.latitude, lng: selected.longitude }}
          onCloseClick={() => setSelected(null)}
        >
          <PropertyInfoCard property={selected} />
        </InfoWindowF>
      )}
    </GoogleMap>
  );
};

export default PropertyMap;
