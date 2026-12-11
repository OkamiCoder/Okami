// Reduced-dependency entrance animation for offline development.
export const gsap = {
  fromTo(element: Element, from: {
    opacity: number;
    y: number;
  }, to: {
    opacity: number;
    y: number;
    duration: number;
    ease: string;
  }) {
    const animation = element.animate([{
      opacity: from.opacity,
      transform: 'translateY(' + from.y + 'px)'
    }, {
      opacity: to.opacity,
      transform: 'translateY(' + to.y + 'px)'
    }], {
      duration: to.duration * 1000,
      easing: 'ease-out'
    });
    return {
      kill: () => animation.cancel()
    };
  }
};
