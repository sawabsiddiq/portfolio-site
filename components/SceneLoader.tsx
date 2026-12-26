"use client";

import { useEffect } from "react";

/**
 * Loads the 3D scene once the words are on screen. The scene runs once per document, so
 * links between the home page and the case studies are plain links, not client navigation.
 * If 3D can't start, the page falls back to a plain layout with the same words.
 */
export function SceneLoader() {
  useEffect(() => {
    import("@/scene").catch((error) => {
      console.error(error);
      document.documentElement.classList.remove("pre", "hello");
      document.getElementById("home")?.classList.add("flat");
    });
  }, []);
  return null;
}
