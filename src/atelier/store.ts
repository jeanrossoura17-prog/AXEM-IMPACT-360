export const CHAPTER_COUNT = 9;

/** Shared, non-reactive state read every frame by the scene and the overlay. */
export const store = {
  target: 0, // scroll position in chapters (0..9)
  c: 0, // smoothed position the camera follows
  snap: false,
  ribbons: true,
  yaw: 0,
  pitch: 0,
  yawT: 0,
  pitchT: 0,
  mx: 0,
  my: 0,
};

/** Chapters 0-3 share one building; the others are rooms of their own. */
export function sceneOf(c: number) {
  return c < 4 ? 0 : Math.min(5, Math.floor(c) - 3);
}

export function readScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  store.target = max > 0 ? (window.scrollY / max) * CHAPTER_COUNT : 0;
}

export function scrollToChapter(c: number, smooth = false) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (!smooth) store.snap = true;
  window.scrollTo({ top: (c / CHAPTER_COUNT) * max, behavior: smooth ? "smooth" : "instant" });
}
