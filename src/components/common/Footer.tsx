import { Link } from "react-router-dom";
import { Clock, Flame, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const HORARIOS = [
  { dias: "Martes a jueves", horas: "12:00 a 16:00 · 20:00 a 00:00" },
  { dias: "Viernes y sábado", horas: "12:00 a 16:00 · 20:00 a 01:30" },
  { dias: "Domingo", horas: "12:00 a 17:00" },
  { dias: "Lunes", horas: "Cerrado" },
];

const ENLACES = [
  { to: "/", texto: "Carta" },
  { to: "/pedidos", texto: "Mi pedido" },
  { to: "/nosotros", texto: "Nosotros" },
  { to: "/contacto", texto: "Contacto" },
  { to: "/404", texto: "Preguntas frecuentes" },
  { to: "/404", texto: "Términos y condiciones" },
];

const Footer = () => {
  const { esAdmin } = useAuth();

  return (
    <footer className="border-t border-cream/10 bg-espresso">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-cream">
            <Flame className="h-6 w-6 text-ember" aria-hidden="true" /> La Brasa &amp; Mesa
          </Link>
          <p className="text-sm text-muted">
            Parrilla y cocina casera en el centro de Tucumán. Armá tu pedido desde la mesa y seguilo hasta que llega.
          </p>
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
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ember" aria-hidden="true" /> General Paz 576, San Miguel de Tucumán
            </p>
            <a href="tel:+543815550190" className="flex items-center gap-2 hover:text-cream">
              <Phone className="h-4 w-4 shrink-0 text-ember" aria-hidden="true" /> +54 381 555-0190
            </a>
            <a href="mailto:contacto@labrasaymesa.com" className="flex items-center gap-2 break-all hover:text-cream">
              <Mail className="h-4 w-4 shrink-0 text-ember" aria-hidden="true" /> contacto@labrasaymesa.com
            </a>
          </address>
        </div>

        <nav aria-label="Enlaces del pie de página">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gold">Enlaces</h2>
          <ul className="space-y-2 text-sm">
            {ENLACES.filter(({ to }) => !(esAdmin && to === "/pedidos")).map(({ to, texto }) => (
              <li key={texto}>
                <Link to={to} className="text-muted hover:text-cream">
                  {texto}
                </Link>
              </li>
            ))}
            {esAdmin && (
              <li>
                <Link to="/administrador" className="inline-flex items-center gap-1.5 font-medium text-gold hover:text-cream">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Panel de administración
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </div>
      <p className="border-t border-cream/10 px-4 py-4 text-center text-xs text-muted">
        © {new Date().getFullYear()} La Brasa &amp; Mesa · Proyecto final RollingCode
      </p>
    </footer>
  );
};

export default Footer;
