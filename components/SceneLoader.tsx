"use client";

import { useEffect } from "react";

/**
 * Loads the 3D scene once the words are on screen. The scene runs once per document, so
 * links between the home page and the case studies are plain links, not client navigation.
 * If 3D can't start, the page falls back to a plain layout with the same words.
 */
export function SceneLoader() {
  useEffect(() => {
    const root = document.documentElement;
    const start = async () => {
      // Building the scene can keep a phone busy for seconds: show the words before it starts.
      const wait = matchMedia("(pointer: coarse)").matches || performance.now() > 400;
      if (wait && root.classList.contains("pre")) {
        root.classList.add("slow");
        await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
      }
      await import("@/scene");
    };
    start().catch((error) => {
      console.error(error);
      root.classList.remove("pre", "hello");
      document.getElementById("home")?.classList.add("flat");
    });
  }, []);
  return null;
}
