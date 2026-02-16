"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface GalleryImage {
  src: string;
  alt: string;
}

interface VehicleGalleryProps {
  images: GalleryImage[];
}

// Generate 6 placeholder images internally
const placeholderImages: GalleryImage[] = Array.from({ length: 6 }, (_, i) => ({
  src: "",
  alt: `Photo ${i + 1}`,
}));

export default function VehicleGallery({
  images = placeholderImages,
}: VehicleGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const imageList = images.length > 0 ? images : placeholderImages;
  const totalImages = imageList.length;

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalImages);
  }, [totalImages]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalImages) % totalImages);
  }, [totalImages]);

  const openLightbox = useCallback(() => {
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") goToNext();
      if (e.key === "ArrowLeft") goToPrev();
    };

    window.addEventListener("keydown", handleKeyDown);
    // Prevent body scroll when lightbox is open
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxOpen, closeLightbox, goToNext, goToPrev]);

  return (
    <>
      {/* Main Image */}
      <div
        className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#141414] cursor-pointer"
        onClick={openLightbox}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(192,192,192,0.04) 0%, transparent 50%, rgba(192,192,192,0.02) 100%)",
          }}
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.3,
              ease: [0.4, 0, 0.2, 1] as [number, number, number, number],
            }}
            className="absolute inset-0 flex items-center justify-center"
          >
            {imageList[currentIndex].src ? (
              <img
                src={imageList[currentIndex].src}
                alt={imageList[currentIndex].alt}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-3">
                {/* Camera icon placeholder */}
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-[#404040]"
                >
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                <span className="text-sm tracking-wider text-[#737373] uppercase">
                  Photo {currentIndex + 1} / {totalImages}
                </span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Image counter overlay */}
        <div className="absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1 text-xs text-[#A3A3A3] backdrop-blur-sm">
          {currentIndex + 1} / {totalImages}
        </div>
      </div>

      {/* Thumbnail Strip */}
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 dark-scrollbar">
        {imageList.map((image, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`relative h-[80px] w-[80px] flex-shrink-0 overflow-hidden rounded-lg border transition-all duration-200 ${
              index === currentIndex
                ? "border-[#C0C0C0] opacity-100"
                : "border-[#262626] opacity-60 hover:opacity-80"
            }`}
          >
            <div className="absolute inset-0 bg-[#141414]" />
            {image.src ? (
              <img
                src={image.src}
                alt={image.alt}
                className="relative h-full w-full object-cover"
              />
            ) : (
              <div className="relative flex h-full w-full items-center justify-center">
                <span className="text-[10px] tracking-wider text-[#737373] uppercase">
                  {index + 1}
                </span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Lightbox Overlay */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 0.25,
              ease: [0.4, 0, 0.2, 1] as [number, number, number, number],
            }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.95)" }}
            onClick={closeLightbox}
          >
            {/* Close button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeLightbox();
              }}
              className="absolute right-6 top-6 z-10 rounded-full p-2 text-[#A3A3A3] transition-colors hover:text-white"
              aria-label="Fermer"
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            {/* Previous arrow */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToPrev();
              }}
              className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/5 p-3 text-[#A3A3A3] backdrop-blur-sm transition-all hover:bg-white/10 hover:text-white md:left-8"
              aria-label="Image precedente"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            {/* Next arrow */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                goToNext();
              }}
              className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/5 p-3 text-[#A3A3A3] backdrop-blur-sm transition-all hover:bg-white/10 hover:text-white md:right-8"
              aria-label="Image suivante"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            {/* Lightbox Image */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  duration: 0.25,
                  ease: [0.4, 0, 0.2, 1] as [number, number, number, number],
                }}
                className="mx-auto flex max-h-[80vh] max-w-[90vw] items-center justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                {imageList[currentIndex].src ? (
                  <img
                    src={imageList[currentIndex].src}
                    alt={imageList[currentIndex].alt}
                    className="max-h-[80vh] max-w-full rounded-lg object-contain"
                  />
                ) : (
                  <div className="flex aspect-[16/9] w-[70vw] max-w-[900px] items-center justify-center rounded-xl bg-[#141414]">
                    <div
                      className="absolute inset-0 rounded-xl"
                      style={{
                        background:
                          "linear-gradient(135deg, rgba(192,192,192,0.04) 0%, transparent 50%)",
                      }}
                    />
                    <div className="relative flex flex-col items-center gap-3">
                      <svg
                        width="64"
                        height="64"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-[#404040]"
                      >
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="13" r="4" />
                      </svg>
                      <span className="text-base tracking-wider text-[#737373] uppercase">
                        Photo {currentIndex + 1} / {totalImages}
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Counter at bottom */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-sm tracking-wider text-[#737373]">
              {currentIndex + 1} / {totalImages}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
