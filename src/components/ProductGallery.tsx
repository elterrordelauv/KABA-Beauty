import { useState } from "react"

import { AnimatePresence, m } from "motion/react"

import { PHOTO_TRANSITION } from "../lib/router"

export default function ProductGallery({
  images,
  name,
}: {
  images: string[]
  name: string
}) {
  const [selected, setSelected] = useState(0)

  const image = images[selected]
  const hasMany = images.length > 1

  const move = (step: number) =>
    setSelected((current) => (current + step + images.length) % images.length)

  return (
    <div>
      <div
        data-foto-principal
        style={{ viewTransitionName: PHOTO_TRANSITION }}
        className={`relative aspect-square overflow-hidden rounded-[1.75rem] md:rounded-[2.25rem] lg:aspect-auto lg:h-[min(44rem,calc(100svh-11rem))] ${image ? "bg-white" : "bg-rubor"}`}
      >
        {image ? (
          <AnimatePresence initial={false}>
            <m.img
              key={image}
              src={image}
              alt={hasMany ? `${name}, foto ${selected + 1}` : name}
              draggable={false}
              drag={hasMany ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.35}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) move(1)
                else if (info.offset.x > 60) move(-1)
              }}
              className="absolute inset-0 h-full w-full object-contain"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            />
          </AnimatePresence>
        ) : (
          <span className="flex h-full items-center justify-center p-8 text-center font-titulo text-3xl">
            {name}
          </span>
        )}
        {hasMany && (
          <div className="absolute bottom-3 right-3 flex gap-2">
            {[
              { label: "Foto anterior", step: -1, path: "m15 6-6 6 6 6" },
              { label: "Foto siguiente", step: 1, path: "m9 6 6 6-6 6" },
            ].map((arrow) => (
              <button
                key={arrow.label}
                type="button"
                onClick={() => move(arrow.step)}
                aria-label={arrow.label}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-tinta text-white shadow-lg transition-colors hover:bg-rosa"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={arrow.path} />
                </svg>
              </button>
            ))}
          </div>
        )}
      </div>
      {hasMany && (
        <div className="mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {images.map((thumbnail, index) => (
            <button
              key={thumbnail}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Ver foto ${index + 1} de ${name}`}
              aria-pressed={selected === index}
              className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-white transition-colors ${
                selected === index ? "border-tinta" : "border-transparent"
              }`}
            >
              <img
                src={thumbnail}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
