'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/common/components/shadcn-ui/dialog';
import { cn } from '@/lib/utils';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { BrowserFrame } from './BrowserFrame';

interface ProjectGalleryProps {
  title: string;
  website: string;
  images: string[];
}

const ARROW =
  'absolute top-1/2 z-10 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/10 bg-gray-950/75 text-white backdrop-blur transition hover:bg-gray-900 disabled:opacity-0';

/** Capturas del proyecto: se pasan con flechas, con el dedo o con las miniaturas. */
export function ProjectGallery({ title, website, images }: ProjectGalleryProps) {
  const [viewport, api] = useEmblaCarousel({ loop: images.length > 1 });
  const [selected, setSelected] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const several = images.length > 1;

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    api.on('select', onSelect);
    return () => {
      api.off('select', onSelect);
    };
  }, [api]);

  const go = useCallback((index: number) => api?.scrollTo(index), [api]);

  return (
    <section aria-label={`Capturas de ${title}`} aria-roledescription="carrusel">
      <BrowserFrame url={website}>
        <div
          className="relative"
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') api?.scrollPrev();
            if (event.key === 'ArrowRight') api?.scrollNext();
          }}
        >
          <div ref={viewport} className="overflow-hidden">
            <div className="flex touch-pan-y">
              {images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  aria-label={`Ampliar captura ${index + 1} de ${images.length}`}
                  onClick={() => setZoomed(true)}
                  className="group relative aspect-[16/9] min-w-0 shrink-0 grow-0 basis-full cursor-zoom-in"
                >
                  <Image
                    src={image}
                    alt={`Captura ${index + 1} de ${title}`}
                    fill
                    sizes="740px"
                    priority={index === 0}
                    className="object-cover object-top"
                  />
                  <span className="absolute right-3 bottom-3 grid size-8 place-items-center rounded-full bg-gray-950/75 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                    <Maximize2 className="size-4" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          {several && (
            <>
              <button
                type="button"
                aria-label="Captura anterior"
                onClick={() => api?.scrollPrev()}
                className={cn(ARROW, 'left-3')}
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Captura siguiente"
                onClick={() => api?.scrollNext()}
                className={cn(ARROW, 'right-3')}
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
              <span className="absolute bottom-3 left-3 rounded-full bg-gray-950/75 px-2 py-0.5 text-xs text-white tabular-nums backdrop-blur">
                {selected + 1} / {images.length}
              </span>
            </>
          )}
        </div>
      </BrowserFrame>

      {several && (
        <div className="mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`Ver captura ${index + 1}`}
              aria-current={selected === index}
              onClick={() => go(index)}
              className={cn(
                'relative aspect-[16/9] w-24 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 transition sm:w-28',
                selected === index
                  ? 'border-brand'
                  : 'border-transparent opacity-50 hover:opacity-100'
              )}
            >
              <Image src={image} alt="" fill sizes="112px" className="object-cover object-top" />
            </button>
          ))}
        </div>
      )}

      <Dialog open={zoomed} onOpenChange={setZoomed}>
        <DialogContent className="bg-surface gap-0 overflow-hidden border-gray-700 p-0 sm:max-w-[min(72rem,calc(100vw-2rem))]">
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <DialogDescription className="sr-only">
            Captura {selected + 1} de {images.length}
          </DialogDescription>
          <Image
            src={images[selected]}
            alt={`Captura ${selected + 1} de ${title}`}
            width={1920}
            height={905}
            className="h-auto w-full"
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
