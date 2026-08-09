"use client";

import dynamic from "next/dynamic";

// The atlas is fully interactive (SVG map, localStorage session), so it
// renders client-side only.
const AtlasApp = dynamic(() => import("../components/AtlasApp"), {
  ssr: false,
  loading: () => (
    <div className="app-status" style={{ height: "100vh" }}>
      <div className="spinner" />
      <span>Loading the atlas…</span>
    </div>
  ),
});

export default function Page() {
  return <AtlasApp />;
}
