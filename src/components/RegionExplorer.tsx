import React, { useEffect, useState } from "react";
import RegionMap from "@/components/RegionMap";
import { buildAreas, listNames } from "@/data/mapViews";
import { getMapConfig, loadRegionMap, peekRegionMap } from "@/data/regionMaps";
import type { RegionMap as RegionMapData } from "@/types/regionMap";
import type { Country, MapView } from "@/types/country";

interface RegionExplorerProps {
  country: Country;
  view: MapView;
  selectedIndex: number;
  onSelect: (index: number) => void;
  /** Set right after a view switch: the map announces the view instead of the selection. */
  announceView?: boolean;
}

// The map and the selected area's panel, once the map has loaded.
const LoadedExplorer: React.FC<RegionExplorerProps & { map: RegionMapData }> = ({
  map,
  country,
  view,
  selectedIndex,
  onSelect,
  announceView = false,
}) => {
  const areas = buildAreas(map, view);
  const drawnCount = areas.filter((area) => area.units.length > 0).length;
  const area = areas[selectedIndex];
  const region = view.regionCards ? country.regions?.find((candidate) => candidate.name === area?.name) : undefined;

  return (
    <div className={`regions-explore${map.wide ? " regions-explore--wide" : ""}`}>
      <div className="region-map-frame">
        <RegionMap
          map={map}
          viewId={view.id}
          areas={areas}
          selectedIndex={selectedIndex}
          onSelect={onSelect}
          legend={!!view.legend}
          regionCards={!!view.regionCards}
          hoverNames={!!country.mapViews}
          announcement={announceView ? `${view.name} view, ${drawnCount} areas` : undefined}
        />
      </div>
      <aside className="region-detail-panel">
        {area && (
          <>
            <span className="region-detail-index">
              Region {selectedIndex + 1} / {areas.length}
            </span>
            {region && <span className="region-detail-icon">{region.icon}</span>}
            <h3 className="region-detail-name">{area.name}</h3>
            {region?.cities && <p className="region-detail-cities">{region.cities}</p>}
            {region && <p className="region-detail-description">{region.description}</p>}
            {area.notes.map((note) => (
              <p key={note.note} className="region-detail-note">
                <strong>{listNames(note.units)}:</strong> {note.note}
              </p>
            ))}
            <div className="region-card region-placeholder region-detail-coming-soon">
              <span className="region-icon">🚧</span>
              <div className="region-info">
                <h4 className="region-name">Coming soon</h4>
                <p className="region-description">More info about this region is being prepared. Check back later!</p>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};

/**
 * The interactive map with its region panel. The map's files load on demand;
 * until they arrive, an empty box of the map's shape holds its place so the
 * page doesn't jump. A map that fails to load leaves just the region cards.
 */
const RegionExplorer: React.FC<RegionExplorerProps> = (props) => {
  const countryId = props.country.id;
  const config = getMapConfig(countryId);

  // undefined while loading; null when there's no map to draw
  const [loaded, setLoaded] = useState(() => ({
    countryId,
    map: peekRegionMap(countryId),
  }));
  if (loaded.countryId !== countryId) {
    setLoaded({ countryId, map: peekRegionMap(countryId) });
  }

  useEffect(() => {
    if (loaded.map !== undefined) return;
    let active = true;
    loadRegionMap(countryId).then((map) => {
      if (active) setLoaded({ countryId, map: map ?? null });
    });
    return () => {
      active = false;
    };
  }, [countryId, loaded.map]);

  if (!config || loaded.map === null) return null;

  if (loaded.map === undefined) {
    const [, , width, height] = config.viewBox.split(" ").map(Number);
    return (
      <div className={`regions-explore${config.wide ? " regions-explore--wide" : ""}`} aria-busy="true">
        <div className="region-map-frame">
          <div className="region-map-loading" style={{ aspectRatio: `${width} / ${height}` }} />
        </div>
        <div />
      </div>
    );
  }

  return <LoadedExplorer {...props} map={loaded.map} />;
};

export default RegionExplorer;
