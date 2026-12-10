import { Link } from "react-router-dom";
import { Clock, Flame, Mail, MapPin, Phone } from "lucide-react";

const HORARIOS = [
  { dias: "Martes a jueves", horas: "12:00 a 16:00 · 20:00 a 00:00" },
  { dias: "Viernes y sábado", horas: "12:00 a 16:00 · 20:00 a 01:30" },
  { dias: "Domingo", horas: "12:00 a 17:00" },
  { dias: "Lunes", horas: "Cerrado" },
];

const Footer = () => (
  <footer className="border-t border-cream/10 bg-espresso">
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-3">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-cream">
          <Flame className="h-6 w-6 text-ember" aria-hidden="true" /> La Brasa & Mesa
        </Link>
        <p className="text-sm text-muted">Parrilla y cocina casera en el centro de Tucumán. Armá tu pedido desde la mesa y seguilo hasta que llega.</p>
      </div>

      <div>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-gold">
          <Clock className="h-4 w-4" aria-hidden="true" /> Horarios
        </h2>
        <dl className="space-y-2 text-sm">
          {HORARIOS.map(({ dias, horas }) => (
            <div key={dias}>
              <dt className="text-cream">{dias}</dt>
              <dd className="text-muted">{horas}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gold">Contacto</h2>
        <address className="space-y-2.5 text-sm not-italic text-muted">
          <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ember" aria-hidden="true" /> General Paz 576, San Miguel de Tucumán</p>
          <a href="tel:+543815550190" className="flex items-center gap-2 hover:text-cream"><Phone className="h-4 w-4 shrink-0 text-ember" aria-hidden="true" /> +54 381 555-0190</a>
          <a href="mailto:contacto@labrasaymesa.com" className="flex items-center gap-2 break-all hover:text-cream"><Mail className="h-4 w-4 shrink-0 text-ember" aria-hidden="true" /> contacto@labrasaymesa.com</a>
        </address>
      </div>
    </div>
  </footer>
);

export default Footer;
