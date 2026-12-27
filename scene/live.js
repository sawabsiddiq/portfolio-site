// Values that change while the page runs, or that an earlier part needs from a later one.
// Changing: ticks, inTop, inRight, inBottom, pathLen, inLeft, heroT, lastT, talk, picked, step, openK, caseOn, show, p, spin, spinV, time, last, op, big, vw, vh, spots, quality, drag, dirty, tall, pj, pj0, base, top, safe, edge, hub.
// Needed early: root, stage, JOBS, rings, v1, v2, later, geo, pair9, ballAt, ball9, acting, jobsPlay, buildPlay, showName, label, reading.
export const live = {
  /* 0 light, 1 dark: one value for every shader, see night.js */
  night: { value: 0 },
  /* parts that can wait: built one small step per frame once the page has shown its first picture */
  extra: [],
};
