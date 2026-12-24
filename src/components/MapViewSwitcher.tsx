import React from "react";
import type { MapView } from "@/types/country";
import "@/styles/MapViewSwitcher.css";

interface MapViewSwitcherProps {
  /** Used to give the radio group a name unique to the country. */
  countryId: string;
  views: MapView[];
  selectedId: string;
  onChange: (viewId: string) => void;
}

/**
 * The map view switcher: a native radio group in a fieldset, so Tab enters on
 * the selected view and the arrow keys move between views. Renders nothing for
 * a country with a single view.
 */
const MapViewSwitcher: React.FC<MapViewSwitcherProps> = ({
  countryId,
  views,
  selectedId,
  onChange,
}) => {
  if (views.length < 2) return null;

  return (
    <fieldset className="map-view-switcher">
      <legend className="map-view-switcher-legend">Map view</legend>
      <div className="map-view-switcher-options">
        {views.map((view) => (
          <label key={view.id} className="map-view-switcher-option">
            <input
              type="radio"
              className="sr-only"
              name={`map-view-${countryId}`}
              value={view.id}
              checked={view.id === selectedId}
              onChange={() => onChange(view.id)}
            />
            {view.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export default MapViewSwitcher;
