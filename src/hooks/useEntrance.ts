import { gsap } from 'gsap';
import { useEffect } from 'react';
export function useEntrance(language: string) {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = document.querySelectorAll('.content section, .specimen');
    const animations: {
      kill(): void;
    }[] = [];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animations.push(gsap.fromTo(entry.target, {
            opacity: 0,
            y: 14
          }, {
            opacity: 1,
            y: 0,
            duration: .65,
            ease: 'power2.out'
          }));
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: .08
    });
    items.forEach(el => observer.observe(el));
    return () => {
      observer.disconnect();
      animations.forEach(anim => anim.kill());
    };
  }, [language]);
}
