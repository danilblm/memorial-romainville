import "lenis/dist/lenis.css";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { ReactNode, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { gsap, ScrollTrigger } from "../lib/gsap";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

// Suit le réglage « réduire les animations » du système, même s'il change pendant la visite
const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(() => window.matchMedia(REDUCED_MOTION).matches);
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION);
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
};

// À chaque défilement de Lenis, ScrollTrigger recalcule les animations liées au défilement
const ScrollTriggerSync = () => {
  useLenis(ScrollTrigger.update);
  return null;
};

// Défilement fluide (Lenis) synchronisé avec GSAP.
// Coupé si le système demande moins d'animations, et dans l'administration.
const SmoothScroll = ({ children }: { children: ReactNode }) => {
  const lenisRef = useRef<LenisRef>(null);
  const { pathname, hash } = useLocation();
  const reduced = usePrefersReducedMotion();
  const enabled = !reduced && !pathname.startsWith("/admin");

  // Lenis avance au rythme de GSAP (une seule boucle d'animation pour tout le site).
  // L'instance Lenis n'existe qu'après le premier rendu : on la relit donc à chaque image.
  useEffect(() => {
    if (!enabled) return;
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, [enabled]);

  // Quand la hauteur de la page change (données chargées, images, arbre affiché),
  // on recalcule les positions des animations liées au défilement.
  useEffect(() => {
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    observer.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  // Remonte en haut à chaque changement de page (sauf lien vers une ancre)
  useEffect(() => {
    if (hash) return;
    const lenis = lenisRef.current?.lenis;
    if (enabled && lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    ScrollTrigger.refresh();
  }, [pathname, hash, enabled]);

  if (!enabled) return <>{children}</>;

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        lerp: 0.1,
        anchors: { offset: -80 },
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
        // Sur une carte Leaflet, la molette sert au zoom : la page ne doit pas défiler en même temps
        prevent: (node: HTMLElement) => node.closest(".leaflet-container") !== null,
      }}
    >
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
};

export default SmoothScroll;
