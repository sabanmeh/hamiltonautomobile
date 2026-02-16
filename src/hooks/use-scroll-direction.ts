"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface ScrollDirectionResult {
  scrollDirection: "up" | "down";
  scrollY: number;
}

const THRESHOLD = 5;

export function useScrollDirection(): ScrollDirectionResult {
  const [scrollDirection, setScrollDirection] = useState<"up" | "down">("up");
  const [scrollY, setScrollY] = useState(0);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  const updateScrollDirection = useCallback(() => {
    const currentScrollY = window.scrollY;

    if (Math.abs(currentScrollY - lastScrollY.current) < THRESHOLD) {
      ticking.current = false;
      return;
    }

    setScrollDirection(currentScrollY > lastScrollY.current ? "down" : "up");
    setScrollY(currentScrollY);
    lastScrollY.current = currentScrollY;
    ticking.current = false;
  }, []);

  const onScroll = useCallback(() => {
    if (!ticking.current) {
      ticking.current = true;
      requestAnimationFrame(updateScrollDirection);
    }
  }, [updateScrollDirection]);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    setScrollY(window.scrollY);

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  return { scrollDirection, scrollY };
}
