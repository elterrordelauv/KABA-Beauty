import Petals from "./Petals"

import Reveal from "./Reveal"

const LINK =
  "mt-6 inline-block py-1 text-petalo underline decoration-petalo/40 underline-offset-[6px] transition-colors hover:text-white hover:decoration-white"

export default function AboutSection() {
  return (
    <section
      id="nosotros"
      className="relative scroll-mt-[6.5rem] overflow-hidden bg-tinta text-rubor md:scroll-mt-20"
    >
      <Petals className="text-petalo/25" />
      <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-20 md:px-10 md:pb-24 md:pt-28">
        <Reveal>
          <h2 className="font-serif text-[clamp(3rem,11vw,8rem)] leading-[0.98] tracking-[-0.02em]">
            Visítanos en <i className="text-petalo">Reñaca</i>
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-8 text-rubor/80">
            Te esperamos en la tienda para descubrir tus favoritos de belleza.
          </p>
        </Reveal>
        <div className="mt-14 grid gap-10 border-t border-petalo/25 pt-10 md:mt-20 md:grid-cols-3 md:gap-12">
          <Reveal>
            <h3 className="font-serif text-2xl text-white">Encuéntranos</h3>
            <p className="mt-3 leading-7 text-rubor/80">
              Mallplaza Reñaca, primer piso, local 5A
              <br />
              Av. Borgoño 14580
              <br />
              Reñaca, Chile
            </p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Av.+Borgo%C3%B1o+14580%2C+Re%C3%B1aca%2C+Chile"
              target="_blank"
              rel="noreferrer"
              className={LINK}
            >
              Ver en el mapa
            </a>
          </Reveal>
          <Reveal delay={0.1}>
            <h3 className="font-serif text-2xl text-white">
              Horario de atención
            </h3>
            <dl className="mt-3 leading-7 text-rubor/80">
              <dt>Lunes a sábado</dt>
              <dd className="text-lg text-white">11:00 a 19:00 hrs</dd>
              <dt className="mt-3">Domingos</dt>
              <dd className="text-lg text-white">12:00 a 17:00 hrs</dd>
            </dl>
          </Reveal>
          <Reveal delay={0.2}>
            <h3 className="font-serif text-2xl text-white">
              Síguenos en Instagram
            </h3>
            <p className="mt-3 leading-7 text-rubor/80">
              Novedades, favoritos y mucho más en nuestras redes.
            </p>
            <a
              href="https://www.instagram.com/kababeauty.renaca/"
              target="_blank"
              rel="noreferrer"
              className={LINK}
            >
              @kababeauty.renaca
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
