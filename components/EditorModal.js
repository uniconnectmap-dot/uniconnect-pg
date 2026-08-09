import React, { useEffect, useState } from "react";
import ModalShell from "./ModalShell";

export const TYPE_LABELS = {
  universities: "University",
  cities: "City",
  texts: "Map label",
  logos: "Company logo",
  icons: "Industry icon",
};

const COLOURS = ["red", "blue", "green", "purple", "black", "darkorange"];

const emptyForm = {
  name: "",
  about: "",
  courses: "",
  colour: "red",
  fee: "",
  applicationfee: "",
  link: "",
  logo: "",
  lat: "",
  lon: "",
};

// One form for every marker type; `item` present = editing, absent = creating.
const EditorModal = ({ show, onHide, type, item, coords, logoFiles, onSave, onDelete }) => {
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!show) return;
    setError("");
    setForm({
      ...emptyForm,
      ...(item || {}),
      lat: item?.lat ?? coords?.lat?.toFixed(5) ?? "",
      lon: item?.lon ?? coords?.lon?.toFixed(5) ?? "",
    });
  }, [show, item, coords]);

  if (!type) return null;

  const isNew = !item;
  const label = TYPE_LABELS[type];
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    const lat = parseFloat(form.lat);
    const lon = parseFloat(form.lon);
    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      setError("Latitude and longitude must be numbers.");
      return;
    }

    const payload = { name: form.name, lat, lon };
    if (type === "universities") {
      Object.assign(payload, {
        about: form.about,
        courses: form.courses,
        colour: form.colour,
        fee: form.fee,
        applicationfee: form.applicationfee,
        link: form.link,
      });
    }
    if (type === "logos" || type === "icons") {
      if (!form.logo) {
        setError("Choose an image for this marker.");
        return;
      }
      payload.logo = form.logo;
    }

    setBusy(true);
    try {
      await onSave(payload);
    } catch (err) {
      setError(err?.response?.data?.error || err.message || "Could not save changes.");
      setBusy(false);
      return;
    }
    setBusy(false);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${item.name}" from the map? This can't be undone.`)) return;
    setBusy(true);
    try {
      await onDelete();
    } catch (err) {
      setError(err?.response?.data?.error || err.message || "Could not delete.");
      setBusy(false);
    }
  };

  const needsImage = type === "logos" || type === "icons";

  return (
    <ModalShell
      show={show}
      onHide={onHide}
      eyebrow={isNew ? `New ${label.toLowerCase()}` : `Edit ${label.toLowerCase()}`}
      title={isNew ? `Add a ${label.toLowerCase()}` : item.name}
      footer={
        <>
          {!isNew && (
            <button className="btn btn-danger btn-sm" onClick={handleDelete} disabled={busy}>
              Delete
            </button>
          )}
          <span style={{ marginLeft: "auto" }} />
          <button className="btn btn-ghost btn-sm" onClick={onHide} disabled={busy}>
            Cancel
          </button>
          <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={busy}>
            {busy ? "Saving…" : isNew ? `Add ${label.toLowerCase()}` : "Save changes"}
          </button>
        </>
      }
    >
      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSave} className="editor-grid">
        <div className="field full">
          <label>Name</label>
          {type === "texts" ? (
            <textarea
              value={form.name}
              onChange={set("name")}
              rows={2}
              required
              placeholder={'e.g. "(The Golden State)"'}
            />
          ) : (
            <input type="text" value={form.name} onChange={set("name")} required />
          )}
        </div>

        {type === "universities" && (
          <>
            <div className="field full">
              <label>About (one point per line)</label>
              <textarea value={form.about} onChange={set("about")} rows={6} />
            </div>
            <div className="field full">
              <label>Courses offered</label>
              <input type="text" value={form.courses} onChange={set("courses")} />
            </div>
            <div className="field">
              <label>Fee / year</label>
              <input type="text" value={form.fee} onChange={set("fee")} placeholder="$25k" />
            </div>
            <div className="field">
              <label>Application fee</label>
              <input type="text" value={form.applicationfee} onChange={set("applicationfee")} placeholder="$90" />
            </div>
            <div className="field">
              <label>Program link</label>
              <input type="url" value={form.link} onChange={set("link")} placeholder="https://…" />
            </div>
            <div className="field">
              <label>Label colour</label>
              <select value={form.colour} onChange={set("colour")}>
                {[...new Set([...COLOURS, form.colour])].filter(Boolean).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {needsImage && (
          <>
            <div className="field full">
              <label>Image</label>
              {logoFiles?.length ? (
                <select value={form.logo} onChange={set("logo")} required>
                  <option value="">Choose an image…</option>
                  {logoFiles.map((f) => (
                    <option key={f} value={f}>
                      {f.replace("/logos/", "")}
                    </option>
                  ))}
                </select>
              ) : (
                <input type="text" value={form.logo} onChange={set("logo")} placeholder="/logos/example.png" required />
              )}
            </div>
            {form.logo && (
              <div className="logo-preview full">
                <img src={form.logo} alt="" />
                <span>{form.logo}</span>
              </div>
            )}
          </>
        )}

        <div className="field">
          <label>Latitude</label>
          <input type="text" inputMode="decimal" value={form.lat} onChange={set("lat")} required />
        </div>
        <div className="field">
          <label>Longitude</label>
          <input type="text" inputMode="decimal" value={form.lon} onChange={set("lon")} required />
        </div>
        <p className="coord-note full">
          Tip: in edit mode you can pick the spot by clicking the map before filling this in.
        </p>

        {/* allow Enter key submit */}
        <button type="submit" hidden />
      </form>
    </ModalShell>
  );
};

export default EditorModal;
