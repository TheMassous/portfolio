import { getImageProps, type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import { preload } from "react-dom";
import { rooms } from "./art";
import { stars } from "./scene";
import styles from "./desk.module.css";

const LANDSCAPE = "(orientation: landscape)";
const PORTRAIT = "(orientation: portrait)";

function roomImage(src: StaticImageData) {
  return getImageProps({ src, alt: "", sizes: "100vw", quality: 85 }).props;
}
const wideImage = roomImage(rooms.wide.base);
const tallImage = roomImage(rooms.tall.base);
const wideOffImage = roomImage(rooms.wide.baseOff);
const tallOffImage = roomImage(rooms.tall.baseOff);

function preloadRoom({ src, srcSet }: typeof wideImage, media: string) {
  preload(src, { as: "image", imageSrcSet: srcSet, imageSizes: "100vw", fetchPriority: "high", media });
}

/** The room without its objects: picture, blurred surroundings, window stars and lamp light. */
export function Room({ priority }: { priority: boolean }) {
  const loading = priority ? "eager" : "lazy";
  // One preload per orientation: the browser only fetches the one it needs.
  if (priority) {
    preloadRoom(wideImage, LANDSCAPE);
    preloadRoom(tallImage, PORTRAIT);
  }

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <picture>
        <source media={PORTRAIT} srcSet={rooms.tall.backdrop.src} />
        <img src={rooms.wide.backdrop.src} alt="" loading={loading} className={styles.backdrop} />
      </picture>
      <picture>
        <source media={PORTRAIT} srcSet={tallImage.srcSet} sizes="100vw" />
        <img {...wideImage} alt="" loading={loading} fetchPriority={priority ? "high" : undefined} className={`absolute inset-0 size-full ${styles.base}`} />
      </picture>
      {/* The same room with the lamp off, on top: invisible until then. */}
      <picture>
        <source media={PORTRAIT} srcSet={rooms.tall.backdropOff.src} />
        <img src={rooms.wide.backdropOff.src} alt="" loading={loading} fetchPriority="low" className={`${styles.backdrop} ${styles.night}`} />
      </picture>
      <picture>
        <source media={PORTRAIT} srcSet={tallOffImage.srcSet} sizes="100vw" />
        <img {...wideOffImage} alt="" loading={loading} fetchPriority="low" className={`absolute inset-0 size-full ${styles.base} ${styles.night}`} />
      </picture>
      {stars.map(({ wide: [wx, wy], tall: [tx, ty] }, i) => (
        <span
          key={i}
          className={styles.star}
          style={
            {
              "--wx": wx,
              "--wy": wy,
              "--tx": tx,
              "--ty": ty,
              animationDelay: `${-i * 1.7}s`,
              animationDuration: `${3.5 + (i % 4)}s`,
            } as CSSProperties
          }
        />
      ))}
      <div className={styles.lamplight}>
        <div className={styles.glow} />
      </div>
    </div>
  );
}
