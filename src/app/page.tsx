import { Suspense } from "react";
import Nav from "@/components/Nav";
import TourMount from "@/components/TourMount";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollProgress from "@/components/ScrollProgress";
import Hero from "@/components/sections/Hero";
import AuditExplorer from "@/components/sections/AuditExplorer";
import Matrix from "@/components/sections/Matrix";
import Roadmap from "@/components/sections/Roadmap";
import AiDiscovery from "@/components/sections/AiDiscovery";
import Proof from "@/components/sections/Proof";
import Proposals from "@/components/sections/Proposals";
import PrototypeSection from "@/components/sections/PrototypeSection";
import Integration from "@/components/sections/Integration";
import Submission from "@/components/sections/Submission";
import Walkthrough from "@/components/sections/Walkthrough";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <ScrollProgress />
      <main id="main">
        <Hero />
        <Suspense>
          <AuditExplorer />
        </Suspense>
        <Suspense>
          <Matrix />
        </Suspense>
        <Suspense>
          <Roadmap />
        </Suspense>
        <Suspense>
          <AiDiscovery />
        </Suspense>
        <Suspense>
          <Proof />
        </Suspense>
        <Suspense>
          <Proposals />
        </Suspense>
        <Suspense>
          <PrototypeSection />
        </Suspense>
        <Suspense>
          <Integration />
        </Suspense>
        <Suspense>
          <Submission />
        </Suspense>
        <Suspense>
          <Walkthrough />
        </Suspense>
      </main>
      <Footer />
      <TourMount />
    </>
  );
}
