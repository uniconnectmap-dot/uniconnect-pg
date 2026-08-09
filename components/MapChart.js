"use client";

import React, { useEffect, useMemo, useState } from "react";
import { geoCentroid, geoAlbersUsa } from "d3-geo";
import { universityColor } from "../lib/mapColors";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  Annotation,
  ZoomableGroup,
} from "react-simple-maps";
import allStates from "../data/allstates.json";

const geoUrl = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

// States that have a PDF guide in public/USA_States_app content
export const statesWithContent = [
  "Alabama", "Arizona", "Arkansas", "California", "Colorado",
  "Connecticut", "Florida", "Georgia", "Illinois", "Indiana",
  "Iowa", "Kansas", "Kentucky", "Louisiana", "Maryland",
  "Massachusetts", "Michigan", "Minnesota", "Mississippi",
  "Missouri", "Nebraska", "New Hampshire", "New Jersey",
  "New Mexico", "New York", "North Carolina", "Ohio",
  "Oklahoma", "Oregon", "Pennsylvania", "South Carolina",
  "Tennessee", "Utah", "Virginia", "Washington",
];

// Small north-eastern states get their labels pulled outside the map
const offsets = {
  VT: [-10, -90],
  NH: [100, -70],
  MA: [100, -50],
  RI: [130, 2],
  CT: [60, 7],
  NJ: [170, 1],
  DE: [50, -15],
  MD: [140, 20],
  DC: [49, 50],
};

const MAP_W = 800;
const MAP_H = 600;

const INITIAL_POSITION = { coordinates: [-96.6, 38.7], zoom: 1 };

const MapChart = ({ data, editMode, placing, onSelect, onStateSelect, onPlace, focus }) => {
  const [hoveredState, setHoveredState] = useState(null);
  const [position, setPosition] = useState(INITIAL_POSITION);

  // Fly to a point when the explorer panel asks for it
  useEffect(() => {
    if (focus) {
      setPosition({ coordinates: [focus.lon, focus.lat], zoom: focus.zoom || 4 });
    }
  }, [focus]);

  // Owning the projection instance lets us invert screen clicks back to lat/lon
  const projection = useMemo(
    () => geoAlbersUsa().scale(1200).translate([MAP_W / 2, MAP_H / 2]),
    []
  );

  const zoomBy = (factor) =>
    setPosition((p) => ({ ...p, zoom: Math.min(12, Math.max(0.9, p.zoom * factor)) }));

  const clickableStates = useMemo(() => {
    const map = {};
    allStates.forEach((s) => {
      map[s.val] = statesWithContent.includes(s.name);
    });
    return map;
  }, []);

  const handleStateClick = (geo) => {
    if (editMode) return;
    if (!clickableStates[geo.id]) return;
    const stateData = allStates.find((s) => s.val === geo.id);
    if (stateData) onStateSelect(stateData);
  };

  const handlePlaceClick = (e) => {
    const svg = e.target.ownerSVGElement;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const local = pt.matrixTransform(e.target.getScreenCTM().inverse());
    const coords = projection.invert([local.x, local.y]);
    if (!coords) return; // outside the projected US area
    onPlace({ lon: coords[0], lat: coords[1] });
  };

  const markerClick = (type, item) => () => onSelect(type, item);

  return (
    <div className={`map-container${placing ? " placing" : ""}${editMode ? " editing" : ""}`}>
      <ComposableMap projection={projection} width={MAP_W} height={MAP_H}>
        <ZoomableGroup
          minZoom={0.9}
          maxZoom={12}
          center={position.coordinates}
          zoom={position.zoom}
          onMoveEnd={setPosition}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) => (
              <>
                {geographies.map((geo) => (
                  <Geography
                    style={{
                      default: { outline: "none" },
                      hover: { outline: "none" },
                      pressed: { outline: "none" },
                    }}
                    key={geo.rsmKey}
                    geography={geo}
                    className={`geography ${
                      geo.id === hoveredState
                        ? clickableStates[geo.id] && !editMode
                          ? "hovered"
                          : "hovered-disabled"
                        : ""
                    }`}
                    onMouseEnter={() => setHoveredState(geo.id)}
                    onMouseLeave={() => setHoveredState(null)}
                    onClick={() => handleStateClick(geo)}
                    cursor={clickableStates[geo.id] && !editMode ? "pointer" : "default"}
                  />
                ))}
                {geographies.map((geo) => {
                  const centroid = geoCentroid(geo);
                  const cur = allStates.find((s) => s.val === geo.id);
                  if (!cur || centroid[0] < -160 || centroid[0] > -67) return null;
                  return (
                    <g key={geo.rsmKey + "-name"}>
                      {offsets[cur.id] === undefined ? (
                        <Marker coordinates={centroid}>
                          <text y="2" fontSize={4.6} className="marker-state" textAnchor="middle">
                            {cur.name}
                          </text>
                        </Marker>
                      ) : (
                        <Annotation
                          subject={centroid}
                          dx={offsets[cur.id][0]}
                          dy={offsets[cur.id][1]}
                          connectorProps={{ stroke: "#c5c2ba", strokeWidth: 0.5 }}
                        >
                          <text
                            x={0}
                            y={-5}
                            fontSize={4.6}
                            className="marker-state"
                            alignmentBaseline="middle"
                          >
                            {cur.name}
                          </text>
                        </Annotation>
                      )}
                    </g>
                  );
                })}
              </>
            )}
          </Geographies>

          {data.texts.map((item) => (
            <Marker key={item._id || item.name} coordinates={[item.lon, item.lat]}>
              <text
                textAnchor="middle"
                className="marker marker-note"
                fontSize={5}
                onClick={editMode ? markerClick("texts", item) : undefined}
              >
                {item.name.split("\n").map((line, idx) => (
                  <tspan x={0} dy={idx === 0 ? 0 : 5} key={idx}>
                    {line}
                  </tspan>
                ))}
              </text>
            </Marker>
          ))}

          {data.cities.map((item) => (
            <Marker key={item._id || item.name} coordinates={[item.lon, item.lat]}>
              <text
                textAnchor="middle"
                className="marker marker-city"
                fontWeight={700}
                fontSize={5}
                onClick={editMode ? markerClick("cities", item) : undefined}
              >
                {item.name}
              </text>
            </Marker>
          ))}

          {data.logos.map((item) => (
            <Marker key={item._id || item.name} coordinates={[item.lon, item.lat]}>
              <image
                href={item.logo}
                width="15"
                height="15"
                className="marker-image"
                cursor={editMode ? "pointer" : undefined}
                onClick={editMode ? markerClick("logos", item) : undefined}
              />
            </Marker>
          ))}

          {data.icons.map((item) => (
            <Marker key={item._id || item.name} coordinates={[item.lon, item.lat]}>
              <image
                href={item.logo}
                width="15"
                height="15"
                className="marker-image"
                cursor={editMode ? "pointer" : undefined}
                onClick={editMode ? markerClick("icons", item) : undefined}
              />
            </Marker>
          ))}

          {data.universities.map((item) => (
            <Marker key={item._id || item.name} coordinates={[item.lon, item.lat]}>
              <text
                textAnchor="middle"
                style={{ fill: universityColor(item) }}
                fontWeight={600}
                className="marker marker-university"
                cursor="pointer"
                onClick={markerClick("universities", item)}
              >
                {item.name.split("\n").map((line, idx) => (
                  <tspan x={0} dy={idx === 0 ? 0 : 5} key={idx}>
                    {line}
                  </tspan>
                ))}
              </text>
            </Marker>
          ))}

          {placing && (
            <rect
              x={-2000}
              y={-2000}
              width={5000}
              height={5000}
              fill="transparent"
              style={{ cursor: "crosshair" }}
              onClick={handlePlaceClick}
            />
          )}
        </ZoomableGroup>
      </ComposableMap>

      <div className="zoom-controls">
        <button onClick={() => zoomBy(1.6)} aria-label="Zoom in">
          +
        </button>
        <button onClick={() => zoomBy(1 / 1.6)} aria-label="Zoom out">
          −
        </button>
        <button
          onClick={() => setPosition(INITIAL_POSITION)}
          aria-label="Reset view"
          className="reset"
        >
          ⌂
        </button>
      </div>
    </div>
  );
};

export default MapChart;
