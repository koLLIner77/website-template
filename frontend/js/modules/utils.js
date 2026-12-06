export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hasGSAP = () => typeof window.gsap !== 'undefined';
export const hasST = () => hasGSAP() && typeof window.ScrollTrigger !== 'undefined';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
