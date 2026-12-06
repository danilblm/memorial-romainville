import { RefObject } from "react";
import { gsap, SplitText, useGSAP } from "../lib/gsap";

interface LineRevealOptions {
  // Déclenche l'animation quand le titre arrive à l'écran (sinon : dès l'affichage)
  onScroll?: boolean;
  delay?: number;
}

// Fait monter un titre ligne par ligne, chaque ligne sortant d'un masque.
// Rien ne bouge si le système demande moins d'animations.
export const useLineReveal = (
  ref: RefObject<HTMLElement>,
  text: string,
  { onScroll = false, delay = 0 }: LineRevealOptions = {}
) => {
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | undefined;
        let tween: gsap.core.Tween | undefined;
        let cancelled = false;

        // Les lignes dépendent de la police : on attend qu'elle soit chargée avant de découper
        document.fonts.ready.then(() => {
          if (cancelled) return;
          split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "reveal-line" });
          tween = gsap.from(split.lines, {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.12,
            delay,
            scrollTrigger: onScroll ? { trigger: el, start: "top 85%", once: true } : undefined,
          });
        });

        return () => {
          cancelled = true;
          tween?.scrollTrigger?.kill();
          tween?.kill();
          split?.revert();
        };
      });

      return () => mm.revert();
    },
    { dependencies: [text], revertOnUpdate: true }
  );
};
