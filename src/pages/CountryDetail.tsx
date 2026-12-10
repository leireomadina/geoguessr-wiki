import React, { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { countries } from "@/data/countries";
import { getFlagEmoji } from "@/utils/countryUtils";
import "@/styles/CountryDetail.css";
import RegionCard from "@/components/RegionCard";
import MapViewSwitcher from "@/components/MapViewSwitcher";
import RegionExplorer from "@/components/RegionExplorer";
import { DIFFICULTIES } from "@/data/enums";
import { getMapViews, resolveView } from "@/data/mapViews";
import { hasRegionMap } from "@/data/regionMaps";
import type { Difficulty } from "@/types/country";
import NotFound from "./NotFound";

const CountryDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isRegionToggleOpen, setRegionToggleOpen] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const country = countries.find(
    (country) => country.id.toLowerCase() === id?.toLowerCase(),
  );

  const hasMap = country ? hasRegionMap(country.id) : false;
  const mapViews = country && hasMap ? getMapViews(country) : [];
  const activeView = country && mapViews.length > 0
    ? resolveView(country, mapViews, searchParams.get("view"))
    : undefined;

  // The selected area of the map, as an index into the active view's areas.
  // The page stays mounted when only the :id or the view changes (e.g. going
  // back in history), so each country and view starts at its first area: an
  // index left over from another one could point past the end of its areas.
  const selectionKey = `${id}/${activeView?.id ?? ""}`;
  const [selection, setSelection] = useState({ key: selectionKey, index: 0 });
  if (selection.key !== selectionKey) {
    setSelection({ key: selectionKey, index: 0 });
  }
  const selectedRegion = selection.index;

  // Right after a view switch, the map's live region announces the new view
  // (e.g. "Provinces view, 52 areas") until an area is selected.
  const [announcedViewKey, setAnnouncedViewKey] = useState<string | null>(null);

  const setSelectedRegion = (index: number) => {
    setSelection({ key: selectionKey, index });
    setAnnouncedViewKey(null);
  };

  // Switching views resets the selection (the key changes) and announces the
  // new view. The view goes in the URL with replaceState, so Back leaves the
  // page instead of stepping through views.
  const changeView = (viewId: string) => {
    setAnnouncedViewKey(`${id}/${viewId}`);
    setSearchParams(
      (params) => {
        params.set("view", viewId);
        return params;
      },
      { replace: true },
    );
  };

  // Region cards select on the map only in the view they belong to.
  const cardsView = activeView?.regionCards ? activeView : undefined;
  const cardAreaIndex = (regionName: string) =>
    cardsView?.zones?.findIndex((zone) => zone.name === regionName) ?? -1;

  const difficultyOrder: readonly Difficulty[] = DIFFICULTIES;

  const sortedMeta = country?.meta
    ? [...country.meta].sort(
        (a, b) =>
          difficultyOrder.indexOf(a.tag) - difficultyOrder.indexOf(b.tag),
      )
    : [];

  if (!country) {
    return <NotFound />;
  }

  return (
    <div className="country-detail-container">
      <section className="hero">
        <div className="hero-header">
          <button onClick={() => navigate(-1)} className="back-arrow-btn">
            ←
          </button>
          <h1>{country?.name ?? id}</h1>
        </div>
        <div className="country-meta">
          <span className="country-flag-large">
            {country ? getFlagEmoji(country.id) : "🏳"}
          </span>
          <div className="country-badges">
            <span className="iso-badge">.{id?.toLowerCase()}</span>
            {country && (
              <span className={`side-badge ${country.drivingSide}`}>
                {country.drivingSide === "left" ? "🚗 L" : "R 🚗"}
              </span>
            )}
            {country && (
              <span className={`difficulty-badge ${country.difficulty}`}>
                {country.difficulty.replace("_", " ")}
              </span>
            )}
            {country?.studyLinks
              .filter((link) => link.url.includes("plonkit"))
              .map((link, i) => (
                <a
                  key={i}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="plonkit-badge"
                >
                  plonkit →
                </a>
              ))}
          </div>
        </div>
      </section>

      {country && country.meta && country.meta.length > 0 && (
        <section className="resources-section">
          <h2 className="section-title">Meta</h2>
          <dl className="key-data-grid">
            {sortedMeta.map((item, i) => (
              <div key={i} className="key-data-item">
                <dd>{item.value}</dd>
                <div className="meta-tag-row">
                  <span className={`meta-tag-dot ${item.tag}`} />
                  <span className="meta-tag-text">
                    {item.tag.replace("_", " ")}
                  </span>
                </div>
              </div>
            ))}
          </dl>
        </section>
      )}

      {country && country.regions && (
        <section className="resources-section regions-section">
          <h2 className="section-title">Regions</h2>
          {activeView && country.regions.length > 0 && (
            <>
              <MapViewSwitcher
                countryId={country.id}
                views={mapViews}
                selectedId={activeView.id}
                onChange={changeView}
              />
              <RegionExplorer
                country={country}
                view={activeView}
                selectedIndex={selectedRegion}
                onSelect={setSelectedRegion}
                announceView={announcedViewKey === selectionKey}
              />
            </>
          )}
          <div className="regions-list">
            <h3 className="section-title">
              {/* A real button: reachable by keyboard and announces open/closed */}
              <button
                type="button"
                className="regions-toggle"
                aria-expanded={isRegionToggleOpen}
                aria-controls="regions-panel"
                onClick={() => setRegionToggleOpen((prev) => !prev)}
              >
                Regions list
                <span
                  className={`regions-arrow ${isRegionToggleOpen ? "open" : ""}`}
                  aria-hidden="true"
                >
                  ▼
                </span>
              </button>
            </h3>
            {/* Collapsing is a CSS animation, so the content stays in the DOM;
                `inert` keeps keyboard focus and screen readers out of it while closed. */}
            <div
              id="regions-panel"
              className={`regions-grid-wrapper ${isRegionToggleOpen ? "open" : ""}`}
              inert={!isRegionToggleOpen}
            >
              <div className="regions-grid">
                {country.regions.length > 0 ? (
                  country.regions.map((region, i) => {
                    const areaIndex = cardAreaIndex(region.name);
                    return (
                      <RegionCard
                        key={i}
                        region={region}
                        selected={areaIndex >= 0 && areaIndex === selectedRegion}
                        onSelect={
                          areaIndex >= 0
                            ? () => setSelectedRegion(areaIndex)
                            : undefined
                        }
                      />
                    );
                  })
                ) : (
                  <div className="region-card region-placeholder">
                    <span className="region-icon">🚧</span>
                    <div className="region-info">
                      <h4 className="region-name">Coming soon</h4>
                      <p className="region-description">
                        Regions for this country are currently being prepared. Check back later!
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="resources-section">
        <h2 className="section-title">Study links</h2>
        {country && country.studyLinks.length > 0 ? (
          <ul className="resources-list">
            {country.studyLinks.map((link, i) => (
              <li key={i}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="resource-link"
                >
                  {link.url.includes("plonkit") && (
                    <img
                      src="https://www.plonkit.net/favicon-32x32.png"
                      alt=""
                      className="plonkit-icon"
                    />
                  )}
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-resources">No study links yet :(</p>
        )}
      </section>

      {country && country.videos && country.videos.length > 0 && (
        <section className="resources-section">
          <h2 className="section-title">Videos</h2>
          <ul className="resources-list">
            {country.videos.map((video, i) => (
              <li key={i}>
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="resource-link"
                >
                  <span
                    className={`platform-icon ${video.platform ?? "other"}`}
                  >
                    {video.platform === "youtube" ? "▶" : "🎬"}
                  </span>
                  {video.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default CountryDetail;
