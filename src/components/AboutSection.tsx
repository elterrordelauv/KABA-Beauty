import Petals from "./Petals"

import Reveal from "./Reveal"

const CARD =
  "flex h-full flex-col rounded-[1.5rem] bg-white/[0.07] p-6 md:rounded-[1.75rem] md:p-7"

const LINK =
  "inline-block rounded-full bg-white px-5 py-3 text-sm font-medium text-tinta transition-colors hover:bg-petalo"

export default function AboutSection() {
  return (
    <section
      id="nosotros"
      className="mx-auto max-w-[91rem] scroll-mt-24 px-3 md:px-5"
    >
      <div className="relative overflow-hidden rounded-[1.75rem] bg-tinta p-4 pt-14 text-white md:rounded-[2.25rem] md:p-6 md:pt-24">
        <Petals className="text-petalo/20" />
        <Reveal className="relative px-2 md:px-6">
          <h2 className="font-titulo text-[clamp(3.2rem,11.5vw,10rem)] leading-[0.88] tracking-[-0.045em] [word-spacing:0.08em]">
            Visítanos en Reñaca
          </h2>
          <p className="mt-6 max-w-md text-lg leading-7 text-rubor/85">
            Te esperamos en la tienda para descubrir tus favoritos de belleza.
          </p>
        </Reveal>
        <div className="relative mt-12 grid gap-3 md:mt-20 md:grid-cols-3">
          <Reveal className={CARD}>
            <h3 className="font-titulo text-2xl">Encuéntranos</h3>
            <p className="mb-8 mt-3 leading-7 text-rubor/85">
              Mallplaza Reñaca, primer piso, local 5A
              <br />
              Av. Borgoño 14580
              <br />
              Reñaca, Chile
            </p>
            <span className="mt-auto">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Av.+Borgo%C3%B1o+14580%2C+Re%C3%B1aca%2C+Chile"
                target="_blank"
                rel="noreferrer"
                className={LINK}
              >
                Ver en el mapa
              </a>
            </span>
          </Reveal>
          <Reveal delay={0.1} className={CARD}>
            <h3 className="font-titulo text-2xl">Horario de atención</h3>
            <dl className="mt-3 text-rubor/85">
              <dt>Lunes a sábado</dt>
              <dd className="font-titulo text-2xl text-white">
                11:00 a 19:00 hrs
              </dd>
              <dt className="mt-5">Domingos</dt>
              <dd className="font-titulo text-2xl text-white">
                12:00 a 17:00 hrs
              </dd>
            </dl>
          </Reveal>
          <Reveal delay={0.2} className={CARD}>
            <h3 className="font-titulo text-2xl">Síguenos en Instagram</h3>
            <p className="mb-8 mt-3 leading-7 text-rubor/85">
              Novedades, favoritos y mucho más en nuestras redes.
            </p>
            <span className="mt-auto">
              <a
                href="https://www.instagram.com/kababeauty.renaca/"
                target="_blank"
                rel="noreferrer"
                className={LINK}
              >
                @kababeauty.renaca
              </a>
            </span>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
