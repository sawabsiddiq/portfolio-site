// Parts that can wait are built a small step at a time once the page is there, so scrolling never notices.
import { live } from "./live";

/* gives back a function that finishes whatever is left at once, for when the part is needed sooner */
const inSteps = (g, steps) => {
  const todo = [...steps],
    one = () => {
      const had = g.children.length;
      todo.shift()?.();
      return g.children.slice(had);
    };
  steps.forEach(() => live.extra.push(one));
  return () => {
    while (todo.length) todo.shift()();
  };
};

export { inSteps };
