import { lazy, Suspense } from "react";
import { Outlet } from "react-router-dom";
import Navigation from "./Navigation";
import Footer from "./Footer";
import SafetyBar from "./SafetyBar";
import { festiveMode } from "./festive/season";

// Christmas & New Year decorations: downloaded only between 1 Dec and 6 Jan
const Festive = lazy(() => import("./festive/Festive"));
const FESTIVE = festiveMode();

function SiteLayout() {
  return (
    <div className="home-container">
      {FESTIVE && (
        <Suspense fallback={null}>
          <Festive />
        </Suspense>
      )}
      <SafetyBar />
      <Navigation festive={FESTIVE} />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
export default SiteLayout;
