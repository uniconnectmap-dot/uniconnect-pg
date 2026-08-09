"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import MapChart, { statesWithContent } from "./MapChart";
import Header from "./Header";
import Sidebar from "./Sidebar";
import Login from "./Login";
import allStates from "../data/allstates.json";
import UniversityModal from "./UniversityModal";
import StateModal from "./StateModal";
import EditorModal, { TYPE_LABELS } from "./EditorModal";
import {
  session,
  fetchMapData,
  fetchLogoFiles,
  createItem,
  updateItem,
  deleteItem,
  errorMessage,
} from "../lib/api";

// Bundled snapshot, shown read-only if the API can't be reached
import localUniversities from "../data/universities.json";
import localCities from "../data/cities.json";
import localTexts from "../data/text.json";
import localLogos from "../data/logos.json";
import localIcons from "../data/icons.json";

const localData = {
  universities: localUniversities,
  cities: localCities,
  texts: localTexts,
  logos: localLogos,
  icons: localIcons,
};

function App() {
  const [authed, setAuthed] = useState(Boolean(session.token));
  const [username, setUsername] = useState(session.username || "");
  const [data, setData] = useState(null);
  const [offline, setOffline] = useState(false);
  const [logoFiles, setLogoFiles] = useState([]);

  const [editMode, setEditMode] = useState(false);
  const [placingType, setPlacingType] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [focus, setFocus] = useState(null);

  const [viewUni, setViewUni] = useState(null);
  const [viewState, setViewState] = useState(null);
  const [editor, setEditor] = useState(null); // { type, item?, coords? }

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message, isError = false) => {
    clearTimeout(toastTimer.current);
    setToast({ message, isError });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const fresh = await fetchMapData();
      setData(fresh);
      setOffline(false);
    } catch {
      setData(localData);
      setOffline(true);
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    loadData();
    fetchLogoFiles().then(setLogoFiles).catch(() => setLogoFiles([]));
  }, [authed, loadData]);

  const handleLogin = ({ username: name }) => {
    setUsername(name);
    setAuthed(true);
  };

  const handleLogout = () => {
    session.clear();
    setAuthed(false);
    setEditMode(false);
    setPlacingType(null);
    setData(null);
  };

  const handleSelect = (type, item) => {
    if (editMode) {
      setPlacingType(null);
      setEditor({ type, item });
    } else if (type === "universities") {
      setViewUni(item);
    }
  };

  const handlePlace = (coords) => {
    if (!placingType) return;
    setEditor({ type: placingType, coords });
    setPlacingType(null);
  };

  const handleSave = async (payload) => {
    const { type, item } = editor;
    try {
      if (item) {
        await updateItem(type, item._id, payload);
        showToast(`${TYPE_LABELS[type]} updated`);
      } else {
        await createItem(type, payload);
        showToast(`${TYPE_LABELS[type]} added to the map`);
      }
    } catch (err) {
      showToast(errorMessage(err, "Could not save"), true);
      throw err;
    }
    setEditor(null);
    loadData();
  };

  const handleDelete = async () => {
    const { type, item } = editor;
    try {
      await deleteItem(type, item._id);
      showToast(`${TYPE_LABELS[type]} deleted`);
    } catch (err) {
      showToast(errorMessage(err, "Could not delete"), true);
      throw err;
    }
    setEditor(null);
    loadData();
  };

  const toggleEdit = () => {
    setEditMode((on) => {
      if (on) setPlacingType(null);
      return !on;
    });
  };

  const stateGuides = allStates.filter((s) => statesWithContent.includes(s.name));

  const openUniversityFromList = (u) => {
    setFocus({ lon: u.lon, lat: u.lat, zoom: 4, key: Date.now() });
    setViewUni(u);
    setSidebarOpen(false);
  };

  const openStateFromList = (s) => {
    setViewState(s);
    setSidebarOpen(false);
  };

  if (!authed) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <Header
        username={username}
        editMode={editMode}
        onToggleEdit={toggleEdit}
        onLogout={handleLogout}
        canEdit={!offline}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />

      {editMode && (
        <div className="edit-toolbar">
          <span className="label">Add to map</span>
          {Object.entries(TYPE_LABELS).map(([type, label]) => (
            <button
              key={type}
              className={`chip${placingType === type ? " active" : ""}`}
              onClick={() => setPlacingType((t) => (t === type ? null : type))}
            >
              + {label}
            </button>
          ))}
          <span className="edit-hint">
            {placingType
              ? `Click the map to place the new ${TYPE_LABELS[placingType].toLowerCase()}`
              : "Click any marker to edit it, or pick a type to add"}
          </span>
        </div>
      )}

      <div className="workspace">
        <Sidebar
          universities={data?.universities || []}
          stateGuides={stateGuides}
          onOpenUniversity={openUniversityFromList}
          onOpenState={openStateFromList}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="stage">
          {offline && (
            <div className="offline-note">Live database unavailable — showing bundled data, read only</div>
          )}

          {data ? (
            <MapChart
              data={data}
              editMode={editMode}
              placing={Boolean(placingType)}
              onSelect={handleSelect}
              onStateSelect={setViewState}
              onPlace={handlePlace}
              focus={focus}
            />
          ) : (
            <div className="app-status">
              <div className="spinner" />
              <span>Loading the atlas…</span>
            </div>
          )}
        </main>
      </div>

      <UniversityModal show={Boolean(viewUni)} onHide={() => setViewUni(null)} content={viewUni} />
      <StateModal show={Boolean(viewState)} onHide={() => setViewState(null)} content={viewState} />
      <EditorModal
        show={Boolean(editor)}
        onHide={() => setEditor(null)}
        type={editor?.type}
        item={editor?.item}
        coords={editor?.coords}
        logoFiles={logoFiles}
        onSave={handleSave}
        onDelete={handleDelete}
      />

      {toast && <div className={`toast${toast.isError ? " error" : ""}`}>{toast.message}</div>}
    </div>
  );
}

export default App;
