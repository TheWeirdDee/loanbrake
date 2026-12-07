"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

export function SmoothPage({ children }: { children: ReactNode }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const smoother = ScrollSmoother.create({
        wrapper: wrapper.current!, content: content.current!,
        smooth: 1.25, smoothTouch: 0.12, effects: false,
      });
      const context = gsap.context(() => {
        gsap.from(".hero h1, .hero .lede, .hero-form, .loan-demo", {
          y: 28, opacity: 0, duration: 1.05, stagger: 0.12, ease: "power3.out",
        });
        gsap.to(".hero-wash", { backgroundPosition: "100% 80%", duration: 13, repeat: -1, yoyo: true, ease: "sine.inOut" });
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
      return () => { context.revert(); smoother.kill(); };
    });
    return () => media.revert();
  }, [pathname]);

  return <div ref={wrapper} id="smooth-wrapper"><div ref={content} id="smooth-content">{children}</div></div>;
}
