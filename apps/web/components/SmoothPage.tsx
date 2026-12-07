"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothPage({ children }: { children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        gsap.from(".hero h1, .hero .lede, .hero-form, .loan-demo", {
          y: 28, opacity: 0, duration: 1.05, stagger: 0.12, ease: "power3.out",
        });
        gsap.utils.toArray<HTMLElement>(".signature-intro, .original-wallet, .rescue-wallet, .execution-path > span, .step-cards li, .limits-preview").forEach((element) => {
          gsap.from(element, { y: 36, opacity: 0, duration: 0.9, ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 92%", once: true },
          });
        });
        const curve = document.querySelector<SVGPathElement>(".health-curve");
        if (curve) {
          const length = curve.getTotalLength();
          gsap.fromTo(curve, { strokeDasharray: length, strokeDashoffset: length }, {
            strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut", delay: 0.4,
          });
        }
        gsap.from(".repay-point", { scale: 0, transformOrigin: "center", duration: 0.5, delay: 1.6, ease: "back.out(2)" });
        gsap.to(".permission-path", { opacity: 0.5, duration: 1.7, repeat: -1, yoyo: true, ease: "sine.inOut" });
      }, content);
      return () => context.revert();
    });
    return () => media.revert();
  }, [pathname]);

  return <div ref={content} className="page-content">{children}</div>;
}
