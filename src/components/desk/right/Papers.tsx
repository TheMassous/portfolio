"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";
import { profile, room, ui, wall, type Locale } from "@/content/portfolio";
import { LinkButton } from "../LinkButton";
import codingMoon from "./assets/certificate-coding-moon.webp";
import datacamp from "./assets/certificate-datacamp.webp";
import nvidia from "./assets/certificate-nvidia.webp";
import cv from "./assets/cv.webp";

const PICTURES: Record<(typeof wall)[number]["id"], StaticImageData> = { datacamp, nvidia, "coding-moon": codingMoon };

/** A certificate of the wall, large enough to read. */
export function Certificate({ id, locale }: { id: (typeof wall)[number]["id"]; locale: Locale }) {
  const certificate = wall.find((c) => c.id === id);
  if (!certificate) return null;
  return (
    <>
      <p className="font-semibold">
        {certificate.issuer}
        {certificate.date && ` · ${certificate.date[locale]}`}
      </p>
      {certificate.note && <p className="mt-1">{certificate.note[locale]}</p>}
      <Image
        src={PICTURES[id]}
        alt={`${room.certificate[locale]} : ${certificate.name}`}
        unoptimized
        className="mx-auto mt-4 h-auto max-h-[62svh] w-auto max-w-full rounded-md border-2 border-ink"
      />
      {certificate.url && (
        <p className="mt-4">
          <LinkButton href={certificate.url}>{room.check[locale]}</LinkButton>
        </p>
      )}
    </>
  );
}

/** The CV, out of the printer. */
export function PrintedCv({ locale }: { locale: Locale }) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  useEffect(() => () => frame.current?.remove(), []);

  /** Opens the print window of the browser with the real PDF. */
  function print() {
    const open = () => window.open(profile.cv, "_blank", "noopener");
    // Phones cannot print a PDF from inside a page: they open it, with their own print button.
    if (window.matchMedia("(pointer: coarse)").matches || !navigator.pdfViewerEnabled) return void open();
    frame.current?.remove();
    const el = document.createElement("iframe");
    el.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0";
    el.tabIndex = -1;
    el.ariaHidden = "true";
    el.onload = () => {
      try {
        el.contentWindow?.focus();
        el.contentWindow?.print();
      } catch {
        open();
      }
    };
    el.src = profile.cv;
    document.body.append(el);
    frame.current = el;
  }

  return (
    <>
      <p className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={print}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-lg bg-ember px-4 py-2 font-semibold text-paper hover:brightness-110 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          {room.print[locale]}
        </button>
        <LinkButton href={profile.cv} download>
          {ui.downloadCv[locale]}
        </LinkButton>
      </p>
      <Image src={cv} alt={room.cvPreview[locale]} unoptimized className="mt-4 h-auto w-full rounded-md border-2 border-ink" />
    </>
  );
}
