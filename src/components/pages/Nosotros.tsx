import { useState } from "react";
import { Flame, Quote } from "lucide-react";

interface IntegranteEquipo {
  nombre: string;
  rol: string;
  foto: string;
}

const EQUIPO: readonly IntegranteEquipo[] = [
  { nombre: "Francisco Delgado", rol: "Tech Lead & Desarrollador", foto: "francisco" },
  { nombre: "Agustín Penza", rol: "Scrum Master & Desarrollador", foto: "agustin" },
];

const Avatar = ({ nombre, foto }: Pick<IntegranteEquipo, "nombre" | "foto">) => {
  const [sinFoto, setSinFoto] = useState(false);
  const clase = "mx-auto h-28 w-28 rounded-full border-2 border-gold/60";

  if (sinFoto) {
    const iniciales = nombre
      .split(" ")
      .map((palabra) => palabra[0])
      .join("")
      .slice(0, 2);
    return (
      <div
        className={`${clase} flex items-center justify-center bg-ember/15 font-display text-3xl font-bold text-gold`}
        aria-hidden="true"
      >
        {iniciales}
      </div>
    );
  }
  return (
    <img
      src={`/images/team/${foto}.jpg`}
      alt={`Foto de ${nombre}`}
      className={`${clase} object-cover`}
      onError={() => setSinFoto(true)}
    />
  );
};

const Nosotros = () => (
  <section className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
    <p className="text-center text-xs font-semibold uppercase tracking-[0.3em] text-gold">
      Nuestra historia
    </p>
    <h1 className="mt-3 text-center font-display text-3xl font-bold text-cream sm:text-5xl">
      Nosotros
    </h1>

    <div className="mt-10 grid gap-8 md:grid-cols-2 md:items-center">
      <div className="space-y-4 text-muted">
        <p>
          <span className="font-semibold text-cream">La Brasa &amp; Mesa</span> nació en Tucumán con una idea simple: juntar el fuego
          de la parrilla de siempre con una cocina casera y cuidada, en un salón donde dé gusto quedarse.
        </p>
        <p>
          Trabajamos con carnes seleccionadas, pastas amasadas en el día y postres de la casa. Para que nadie espere de más,
          cada mesa puede armar su pedido desde el celular y seguirlo hasta que llega a la mesa.
        </p>
      </div>
      <blockquote className="bistro-card relative p-6 sm:p-8">
        <Quote className="h-8 w-8 text-ember" aria-hidden="true" />
        <p className="mt-3 font-display text-xl italic text-cream sm:text-2xl">
          “El fuego lento no se apura: cada plato sale cuando está en su punto.”
        </p>
        <footer className="mt-4 flex items-center gap-2 text-sm text-gold">
          <Flame className="h-4 w-4" aria-hidden="true" /> La cocina de La Brasa &amp; Mesa
        </footer>
      </blockquote>
    </div>

    <h2 className="mt-16 text-center font-display text-2xl font-bold text-cream sm:text-3xl">
      Nuestro equipo
    </h2>
    <ul className="mx-auto mt-8 grid max-w-2xl gap-6 sm:grid-cols-2">
      {EQUIPO.map((integrante) => (
        <li key={integrante.foto} className="bistro-card p-6 text-center">
          <Avatar nombre={integrante.nombre} foto={integrante.foto} />
          <h3 className="mt-4 font-semibold text-cream">{integrante.nombre}</h3>
          <p className="text-sm text-muted">{integrante.rol}</p>
        </li>
      ))}
    </ul>
  </section>
);

export default Nosotros;
