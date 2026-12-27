import type { CSSProperties } from "react"

const PETALS = [
  { left: 3, size: 20, duration: 15, delay: -3, drift: 90 },
  { left: 12, size: 13, duration: 19, delay: -11, drift: 50 },
  { left: 21, size: 24, duration: 13, delay: -7, drift: 120 },
  { left: 33, size: 15, duration: 18, delay: -1, drift: 70 },
  { left: 44, size: 18, duration: 16, delay: -13, drift: 40 },
  { left: 53, size: 12, duration: 21, delay: -5, drift: 110 },
  { left: 62, size: 22, duration: 14, delay: -9, drift: 60 },
  { left: 71, size: 14, duration: 20, delay: -16, drift: 90 },
  { left: 80, size: 26, duration: 12, delay: -4, drift: 30 },
  { left: 89, size: 16, duration: 17, delay: -12, drift: 70 },
  { left: 95, size: 20, duration: 15, delay: -8, drift: 20 },
]

const PETAL_PATH =
  "M12 23C5 18.500 1.500 12 3.500 6 4.700 2.500 8 1 10.200 1.700c1 .3 1.500 1.100 1.800 2.300.3-1.200.8-2 1.800-2.300C16 1 19.300 2.500 20.500 6c2 6-1.500 12.500-8.500 17Z"

export function PetalShape({
  size,
  className,
}: {
  size: number
  className?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d={PETAL_PATH} />
    </svg>
  )
}

/** Flor de cerezo formada por cinco pétalos que se tocan en el centro. */
export function Blossom({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="-24 -24 48 48"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle}) translate(-12 -23.500)`}
          d={PETAL_PATH}
        />
      ))}
    </svg>
  )
}

/** Lluvia de pétalos decorativa. El contenedor padre debe ser `relative`. */
export default function Petals({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`petalos pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {PETALS.map((petal) => (
        <span
          key={petal.left}
          className="petalo"
          style={
            {
              left: `${petal.left}%`,
              "--duracion": `${petal.duration}s`,
              "--retraso": `${petal.delay}s`,
              "--deriva": `${petal.drift}px`,
            } as CSSProperties
          }
        >
          <PetalShape size={petal.size} />
        </span>
      ))}
    </div>
  )
}
