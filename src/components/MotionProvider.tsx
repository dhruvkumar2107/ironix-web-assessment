"use client";
import { LazyMotion } from "framer-motion";

// Animation features are fetched after hydration, keeping them out of the critical bundle.
const loadFeatures = () => import("@/lib/motion-features").then((m) => m.default);

export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
