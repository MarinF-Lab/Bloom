import { CON_PESTANAS, SEASONS } from "../data/tienda";
import { clp } from "../core/money";
import { useEffect, useState } from "react";
import { Bag, Calendar, Chat, Clock, Instagram, Sparkle, Truck } from "../ui/icons";
import { Logo } from "../ui/Logo";
import { Eyebrow, externo } from "./comun";
import { instagramUrl, textoAnticipacion, useTienda, whatsappUrl } from "./contexto";

export function AvisoTemporada() {
  const { config } = useTienda();
  if (!config.abierta) {
    return (
      <div role="status" className="bg-cocoa text-cream">
        <div className="mx-auto max-w-[1180px] px-6 py-3 text-center text-[14px]">
          <strong className="font-semibold">Por ahora no estamos recibiendo pedidos.</strong> Puedes ver el catálogo y escribirnos por WhatsApp.
        </div>
      </div>
    );
  }
  if (config.temporada === "Ninguna") return null;
  const s = SEASONS[config.temporada];
  return (
    <div style={{ background: s.bg, color: s.fg }}>
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 px-6 py-3 text-center text-[14px]">
        <Sparkle size={16} />
        <strong className="font-semibold">{s.title}</strong>
        <span>{s.text}</span>
      </div>
    </div>
  );
}

export type Pestana = "inicio" | "catalogo";

/** Cabecera fija: logo grande al centro, WhatsApp a la izquierda, "Mi pedido" a la derecha y, abajo, las pestañas. */
export function Cabecera({ cartCount, pestana, onPedido }: { cartCount: number; pestana: Pestana; onPedido: () => void }) {
  const { config } = useTienda();
  const [abajo, setAbajo] = useState(false);

  // Al bajar, la cabecera se achica (la sombra va en index.css).
  useEffect(() => {
    const revisar = () => setAbajo(window.scrollY > 60);
    revisar();
    addEventListener("scroll", revisar, { passive: true });
    return () => removeEventListener("scroll", revisar);
  }, []);

  const redondo = "flex size-12 items-center justify-center rounded-full transition-colors";
  return (
    <header data-abajo={abajo} className="cabecera sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur">
      <div className={"mx-auto grid max-w-[1180px] grid-cols-[1fr_auto_1fr] items-center px-5 transition-[padding] " + (abajo ? "py-1.5" : "py-3")}>
        <a href={whatsappUrl(config.whatsapp)} {...externo} aria-label="Escríbenos por WhatsApp" className={redondo + " justify-self-start border border-line bg-paper text-cocoa"}>
          <Chat size={22} />
        </a>
        <a href="#inicio" aria-label={`${config.nombre} · inicio`} className="block">
          <Logo
            className={
              "rounded-full border border-line bg-paper shadow-[0_2px_10px_rgba(78,52,36,0.12)] transition-[width,height] duration-200 " +
              (abajo ? "size-[60px] sm:size-[68px]" : "size-[84px] sm:size-[104px]")
            }
          />
        </a>
        <button type="button" onClick={onPedido} aria-label={`Mi pedido (${cartCount})`} className={redondo + " relative justify-self-end border-none bg-cocoa p-0 text-cream"}>
          <Bag size={22} />
          {cartCount > 0 && (
            <span aria-hidden="true" className="absolute -top-1 -right-1 flex h-[22px] min-w-[22px] items-center justify-center rounded-full border-2 border-cream bg-rose-deep px-1 text-[11px] font-semibold text-paper">
              {cartCount}
            </span>
          )}
        </button>
      </div>
      {CON_PESTANAS && <nav aria-label="Secciones de la tienda" className="mx-auto flex max-w-[1180px] justify-center gap-1 px-5 pb-2.5">
        {([["inicio", "Inicio"], ["catalogo", "Catálogo"]] as const).map(([k, t]) => {
          const on = pestana === k;
          return (
            <a
              key={k}
              href={"#" + k}
              aria-current={on ? "page" : undefined}
              className={"flex min-h-11 min-w-[128px] items-center justify-center rounded-[22px] px-5 text-[15px] font-medium transition-colors " + (on ? "bg-cocoa text-cream" : "text-cocoa")}
            >
              {t}
            </a>
          );
        })}
      </nav>}
    </header>
  );
}

export function Portada() {
  const { config } = useTienda();
  return (
    <section id="inicio" className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-11 px-6 pt-14 pb-[60px]">
      <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-5">
        <Eyebrow>PASTELERÍA CASERA · RETIRO</Eyebrow>
        <h1 className="m-0 font-display text-[clamp(44px,6vw,70px)] font-semibold leading-none text-ink">
          Dulces momentos que <span className="italic text-rose-deep">florecen</span>
        </h1>
        <p className="m-0 max-w-[520px] text-[17px] leading-[1.65] text-muted">
          {config.texto}
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="#catalogo" className="flex min-h-12 items-center rounded-3xl bg-cocoa px-[26px] font-medium text-cream">
            Ver catálogo
          </a>
          {config.torta.activa && config.torta.pasos.length > 0 && (
            <a href="#arma" className="flex min-h-12 items-center rounded-3xl bg-rose px-[26px] font-medium text-rose-ink">
              Arma tu torta
            </a>
          )}
        </div>
        <div className="flex flex-wrap gap-2 text-[13px] font-medium">
          <span className="flex items-center gap-1.5 rounded-[14px] bg-olive-soft px-3 py-2 text-olive-ink">
            <Clock size={14} />
            Pedidos con {textoAnticipacion(config.horasMinimas)} de anticipación
          </span>
          {config.envioGratisDesde > 0 && (
            <span className="flex items-center gap-1.5 rounded-[14px] bg-honey px-3 py-2 text-honey-ink">
              <Truck size={14} />
              Despacho gratis sobre {clp(config.envioGratisDesde)}
            </span>
          )}
          <span className="flex items-center gap-1.5 rounded-[14px] bg-rose-soft px-3 py-2 text-rose-ink">
            <Calendar size={14} sw={2} />
            {config.horario}
          </span>
        </div>
      </div>
      <div className="relative mx-auto max-w-[460px] flex-[1_1_340px]">
        <div className="absolute inset-[8%_-4%_-4%_8%] rounded-[40px] bg-rose" />
        <Logo
          alt="Logo de Bloom Pastelería: un gato blanco dormido rodeado de una rama de flores de cerezo"
          className="relative block aspect-square w-full rounded-[36px] border border-line"
        />
      </div>
    </section>
  );
}

export function Urgente() {
  const { config } = useTienda();
  const boton = "flex min-h-[46px] items-center gap-2 rounded-[23px] px-5 text-[14px] font-medium";
  return (
    <section aria-labelledby="urgente-t" className="bg-rose-deep text-paper">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-7 gap-y-3.5 px-6 py-[22px]">
        <div className="min-w-0 flex-[1_1_420px]">
          <h2 id="urgente-t" className="m-0 font-display text-[30px] font-semibold leading-[1.1]">
            ¿Necesitas un pedido urgente?
          </h2>
          <p className="mt-1 mb-0 text-[14.5px] text-[#FBE3EA]">
            Si tenemos los insumos, te hacemos un espacio. Escríbenos directamente por cualquiera de estos medios.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a href={whatsappUrl(config.whatsapp)} {...externo} className={boton + " bg-paper text-rose-ink"}>
            <Chat size={17} />
            WhatsApp
          </a>
          <a href={instagramUrl(config.instagram)} {...externo} className={boton + " bg-paper text-rose-ink"}>
            <Instagram size={17} />
            Instagram
          </a>
          <a href="#encargos" className={boton + " border-[1.5px] border-[#FBE3EA] text-paper"}>
            Formulario
          </a>
        </div>
      </div>
    </section>
  );
}
