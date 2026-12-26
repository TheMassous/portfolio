"use client";

import { useEffect, useRef } from "react";

interface Props {
  src: string;
  poster: string;
  width: number;
  height: number;
  label: string;
}

/**
 * A short silent clip. It plays while it is on screen and stops when it leaves.
 * With "reduced motion", or once the visitor has paused it, it only plays on request.
 */
export function ProjectClip({ src, poster, width, height, label }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = false;
    let stoppedByVisitor = false;
    const onPause = () => {
      if (visible) stoppedByVisitor = true;
    };
    const onPlay = () => {
      stoppedByVisitor = false;
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) video.pause();
        // The browser may refuse, e.g. to save battery: the poster and the controls stay.
        else if (!stoppedByVisitor) video.play().catch(() => {});
      },
      { threshold: 0.5 },
    );
    video.addEventListener("pause", onPause);
    video.addEventListener("play", onPlay);
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.removeEventListener("pause", onPause);
      video.removeEventListener("play", onPlay);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      key={src}
      src={src}
      poster={poster}
      width={width}
      height={height}
      aria-label={label}
      muted
      loop
      playsInline
      controls
      preload="none"
      className="h-auto w-full rounded-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow"
    />
  );
}
