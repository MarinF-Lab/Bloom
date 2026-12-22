import { useEffect, useRef, useState } from "react";
import { fechaMinima, linkWhatsApp, mensajePedido, resumen, type Cantidades } from "../core/cart";
import { soloDigitos } from "../core/modelo";
import { clp } from "../core/money";
import { enviarPedidoTienda } from "../store/useTiendaPublica";
import { Chat } from "../ui/icons";
import { Gatito } from "../ui/Logo";
import { area, campo, externo } from "./comun";
import { instagramUrl, textoAnticipacion, useTienda } from "./contexto";

/** El pedido (la "caja"): hoja que sube desde abajo en el celular y ventana al centro en el computador. */
export function Pedido({ qty, onQty, zone, onZone, onEnviado, onCerrar }: { qty: Cantidades; onQty: (id: string, n: number) => void; zone: string; onZone: (z: string) => void; onEnviado: () => void; onCerrar: () => void }) {
  const { config, productos, conCuenta } = useTienda();
  const caja = useRef<HTMLDivElement>(null);

  // Esc cierra; el fondo no se mueve mientras está abierta.
  useEffect(() => {
    caja.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    addEventListener("keydown", esc);
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", esc);
      document.body.style.overflow = antes;
    };
  }, [onCerrar]);
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [fecha, setFecha] = useState("");
  const [codigo, setCodigo] = useState("");
  const [codigoListo, setCodigoListo] = useState(false);
  const [dedicatoria, setDedicatoria] = useState("");
  const [estado, setEstado] = useState<"" | "falta" | "enviado" | "soloWhatsapp">("");

  const reglas = { gratisDesde: config.envioGratisDesde, abonoPct: config.abonoPct };
  const z = config.zonas.find((x) => x.key === zone) ?? config.zonas[0]!;
  const r = resumen(productos, qty, z, reglas);
  const cart = productos.filter((p) => qty[p.id]);
  const vacio = cart.length === 0;
  const minima = fechaMinima(new Date(), config.horasMinimas);
  const fechaMala = fecha !== "" && fecha < minima;
  const texto = mensajePedido(productos, qty, z, { nombre, fecha, codigo: codigoListo ? codigo : "", dedicatoria }, reglas);

  function enviar() {
    if (!nombre.trim() || soloDigitos(telefono).length < 8 || fechaMala) {
      setEstado("falta");
      return;
    }
    // WhatsApp se abre al tiro (si se espera a la red, el navegador bloquea la ventana).
    window.open(linkWhatsApp(config.whatsapp, texto), "_blank", "noopener");
    const notas = [codigoListo && codigo.trim() ? `Código: ${codigo.trim().toUpperCase()}` : "", dedicatoria.trim() ? `Dedicatoria: ${dedicatoria.trim()}` : ""].filter(Boolean).join(" · ");
    void enviarPedidoTienda({
      cliente: nombre.trim().slice(0, 120),
      whatsapp: soloDigitos(telefono).slice(0, 40),
      items: cart.map((p) => ({ nombre: p.name, cant: qty[p.id] ?? 1, precio: p.price })),
      producto: cart.map((p) => `${(qty[p.id] ?? 1) > 1 ? qty[p.id] + " x " : ""}${p.name}`).join(", ").slice(0, 300),
      precio: r.total,
      abono: r.abono,
      fecha,
      entrega: z.label.slice(0, 200),
      notas: notas.slice(0, 300),
    }).then((ok) => {
      setEstado(ok ? "enviado" : "soloWhatsapp");
      if (ok) onEnviado();
    });
  }

  return (
    <div className="velo fixed inset-0 z-50 flex items-end justify-center bg-[rgba(78,52,36,0.45)] sm:items-center sm:p-6" onClick={onCerrar}>
      <div
        ref={caja}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pedido-titulo"
        onClick={(e) => e.stopPropagation()}
        className="sube flex max-h-[94dvh] w-full max-w-[1000px] flex-col overflow-hidden rounded-t-[28px] bg-paper outline-none sm:max-h-[90vh] sm:rounded-[28px]"
      >
        <header className="flex flex-none items-center justify-between gap-3 border-b border-line px-6 py-3.5">
          <h2 id="pedido-titulo" className="m-0 font-display text-[30px] font-semibold leading-none">Tu pedido</h2>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="flex size-11 items-center justify-center rounded-full border border-line bg-cream p-0 text-cocoa">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
      <div className="flex flex-wrap items-start gap-7 overflow-y-auto px-6 pt-5 pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="flex min-w-0 flex-[1.3_1_440px] flex-col gap-4">
          {vacio && (
            <div className="flex flex-col items-center gap-2.5 rounded-[22px] bg-cream p-[26px] text-center">
              <Gatito width={96} />
              <div className="text-[15px] text-muted">{estado === "enviado" ? "¡Gracias! Recibimos tu pedido y te escribiremos para confirmarlo." : "Tu caja está vacía. El gatito está esperando algo dulce."}</div>
              <a href="#catalogo" onClick={onCerrar} className="text-[14px] font-medium underline">Ir al catálogo</a>
            </div>
          )}
          {cart.map((p) => {
            const q = qty[p.id] ?? 0;
            return (
              <div key={p.id} className="flex items-center gap-3 border-b border-sand py-3.5">
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[21px] font-semibold leading-[1.15]">{p.name}</div>
                  <div className="text-[13px] text-muted">{clp(p.price)} c/u</div>
                </div>
                <div className="flex items-center rounded-[22px] border border-line">
                  <button type="button" onClick={() => onQty(p.id, q - 1)} aria-label={`Quitar uno de ${p.name}`} className="size-11 border-none bg-transparent p-0 text-[20px] text-cocoa">−</button>
                  <span className="min-w-[22px] text-center font-semibold">{q}</span>
                  <button type="button" onClick={() => onQty(p.id, q + 1)} aria-label={`Agregar otro ${p.name}`} className="size-11 border-none bg-transparent p-0 text-[20px] text-cocoa">+</button>
                </div>
                <div className="w-[90px] text-right font-semibold">{clp(p.price * q)}</div>
              </div>
            );
          })}
          <div className="mt-1.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ped-nombre" className="text-[13px] font-medium">Tu nombre</label>
              <input id="ped-nombre" type="text" autoComplete="name" value={nombre} onChange={(e) => { setNombre(e.target.value); if (estado === "falta") setEstado(""); }} aria-invalid={estado === "falta" && !nombre.trim()} className={campo} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ped-tel" className="text-[13px] font-medium">Tu WhatsApp</label>
              <input id="ped-tel" type="tel" autoComplete="tel" placeholder="+56 9" value={telefono} onChange={(e) => { setTelefono(e.target.value); if (estado === "falta") setEstado(""); }} aria-invalid={estado === "falta" && soloDigitos(telefono).length < 8} className={campo} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ped-fecha" className="text-[13px] font-medium">Fecha de entrega</label>
              <input id="ped-fecha" type="date" min={minima} value={fecha} onChange={(e) => { setFecha(e.target.value); if (estado === "falta") setEstado(""); }} aria-invalid={fechaMala} className={campo} />
              <span className={"text-[12px] " + (fechaMala ? "text-rose-deep" : "text-muted")}>Mínimo {textoAnticipacion(config.horasMinimas)} de anticipación.</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ped-codigo" className="text-[13px] font-medium">Código de descuento</label>
              <div className="flex gap-2">
                <input id="ped-codigo" type="text" placeholder="Ej: BLOOM10" value={codigo} onChange={(e) => { setCodigo(e.target.value); setCodigoListo(false); }} className={campo + " min-w-0 flex-1 uppercase"} />
                <button type="button" onClick={() => setCodigoListo(codigo.trim() !== "")} className="min-h-[46px] rounded-[14px] border border-cocoa bg-transparent px-3.5 text-[13px] font-medium text-cocoa">Aplicar</button>
              </div>
              {codigoListo && <span role="status" className="text-[12px] text-olive-ink">Código recibido: se aplica al confirmar tu pedido.</span>}
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="ped-regalo" className="text-[13px] font-medium">Mensaje de regalo o dedicatoria (opcional)</label>
              <textarea id="ped-regalo" rows={2} placeholder="Para: … De: … Mensaje: …" value={dedicatoria} onChange={(e) => setDedicatoria(e.target.value)} className={area} />
            </div>
          </div>
        </div>
        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-3.5 rounded-[28px] border border-line bg-cream p-6">
          <div className="text-[15px] font-semibold">Entrega</div>
          <div role="group" aria-label="Forma de entrega" className="flex flex-col gap-2">
            {config.zonas.map((x) => {
              const on = x.key === z.key;
              return (
                <button key={x.key} type="button" onClick={() => onZone(x.key)} aria-pressed={on} className="flex min-h-12 items-center justify-between gap-2.5 rounded-2xl border-[1.5px] px-4 text-left text-[14px] text-ink" style={{ background: on ? "#FBEAEE" : "#FFFDF8", borderColor: on ? "#A84F68" : "#EADFCB" }}>
                  <span>{x.label}</span>
                  <span className="font-semibold">{x.fee === 0 || r.gratis ? "Gratis" : clp(x.fee)}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-col gap-2 pt-1.5">
            <div className="flex justify-between text-[14px]"><span className="text-muted">Subtotal</span><span>{clp(r.subtotal)}</span></div>
            <div className="flex justify-between text-[14px]"><span className="text-muted">Despacho</span><span>{r.despacho === 0 ? "Gratis" : clp(r.despacho)}</span></div>
            {r.subtotal > 0 && config.envioGratisDesde > 0 && (
              <div className="rounded-[10px] bg-olive-soft px-2.5 py-2 text-[12px] text-olive-ink">
                {r.gratis ? "Tu pedido tiene despacho gratis." : `Te faltan ${clp(r.faltaParaGratis)} para el despacho gratis.`}
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-line pt-2.5">
              <span className="font-semibold">Total</span>
              <span className="font-display text-[34px] font-semibold">{clp(r.total)}</span>
            </div>
            {config.abonoPct > 0 && (
              <div className="flex justify-between rounded-xl bg-rose px-3 py-2.5 text-[14px] text-rose-ink">
                <span>Abono para reservar ({config.abonoPct}%)</span>
                <span className="font-semibold">{clp(r.abono)}</span>
              </div>
            )}
            <div className="text-[12px] text-muted">Pagos por transferencia o en efectivo.</div>
          </div>
          {!config.abierta ? (
            <div className="rounded-2xl bg-sand px-4 py-3 text-center text-[14px] text-muted">Por ahora no estamos recibiendo pedidos.</div>
          ) : vacio ? (
            <a href="#catalogo" onClick={onCerrar} className="flex min-h-[50px] items-center justify-center gap-2 rounded-[25px] bg-sand font-medium text-muted">Agrega productos para pedir</a>
          ) : (
            <button type="button" onClick={enviar} className="flex min-h-[50px] items-center justify-center gap-2 rounded-[25px] border-none bg-cocoa font-medium text-cream">
              <Chat size={18} />
              Enviar pedido
            </button>
          )}
          {estado === "falta" && <div role="alert" className="text-[13px] text-rose-deep">{fechaMala ? `Elige una fecha desde el ${minima.split("-").reverse().join("/")}.` : "Escribe tu nombre y tu WhatsApp para enviar el pedido."}</div>}
          {estado === "soloWhatsapp" && <div role="status" className="text-[13px] text-muted">Tu pedido salió por WhatsApp. {conCuenta ? "No pudimos guardarlo en la tienda; con el mensaje basta." : ""}</div>}
          {!vacio && config.abierta && <div className="text-[12px] text-muted">Te llega a Bloom y se abre WhatsApp con el detalle, para que lo confirmes.</div>}
          <a href={instagramUrl(config.instagram)} {...externo} className="flex min-h-12 items-center justify-center rounded-3xl border-[1.5px] border-cocoa text-[14px] font-medium text-cocoa">Pedir por Instagram</a>
        </aside>
      </div>
      </div>
    </div>
  );
}
