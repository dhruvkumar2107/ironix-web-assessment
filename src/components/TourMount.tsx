"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Tour = dynamic(() => import("./Tour"), { ssr: false });

/** Loads the tour code only when it's requested (button, Ctrl+K command or ?tour=1). */
export default function TourMount() {
  const [load, setLoad] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("tour") === "1") setLoad(true);
    const on = () => setLoad(true); // Tour mounts with autoStart; later requests reach its own listener.
    window.addEventListener("ironix:tour", on);
    return () => window.removeEventListener("ironix:tour", on);
  }, [load]);
  return load ? <Tour autoStart /> : null;
}
