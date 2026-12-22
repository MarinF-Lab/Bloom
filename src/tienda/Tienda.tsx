import { useCallback, useEffect, useState } from "react";
import { CON_PESTANAS } from "../data/tienda";
import { setCantidad, totalUnidades, type Cantidades } from "../core/cart";
import type { Producto } from "../core/modelo";
import { useTiendaPublica } from "../store/useTiendaPublica";
import { ArmaTorta } from "./ArmaTorta";
import { AvisoTemporada, Cabecera, Portada, Urgente, type Pestana } from "./Cabecera";
import { Catalogo } from "./Catalogo";
import { DetalleProducto } from "./DetalleProducto";
import { TiendaCtx } from "./contexto";
import { Pedido } from "./Pedido";
import { Encargos, Pie, Preguntas, Sobre } from "./Secciones";
import { clp } from "../core/money";
import { Bag } from "../ui/icons";

/** Qué pestaña muestra cada "#": el catálogo y "Arma tu torta" van en Catálogo; lo demás, en Inicio. */
const EN_CATALOGO = new Set(["#catalogo", "#arma"]);
const pestanaDe = (hash: string): Pestana => (EN_CATALOGO.has(hash) ? "catalogo" : "inicio");

/** Tienda pública. Con CON_PESTANAS (src/data/tienda.ts) va en dos pestañas: Inicio (portada, encargos, sobre mí, preguntas) y Catálogo (productos y "Arma tu torta"); sin eso, todo en una página.
 *  El pedido se abre en una hoja. Lo pedido llega a la gestión y por WhatsApp. */
export function Tienda() {
  const datos = useTiendaPublica();
  const [cat, setCat] = useState("Todo");
  const [qty, setQty] = useState<Cantidades>({});
  const [cake, setCake] = useState<Record<string, string>>({});
  const [pestana, setPestana] = useState<Pestana>(() => pestanaDe(location.hash));
  const [verPedido, setVerPedido] = useState(false);
  const [zone, setZone] = useState("");
  const [abierto, setAbierto] = useState<Producto | null>(null);
  const [aviso, setAviso] = useState("");

  // Zona por defecto: el primer despacho con costo (o la primera zona).
  useEffect(() => {
    if (!datos.config.zonas.some((z) => z.key === zone)) setZone((datos.config.zonas.find((z) => z.fee > 0) ?? datos.config.zonas[0])?.key ?? "");
  }, [datos.config.zonas, zone]);

  // Sin pestañas la cabecera es más baja: las secciones quedan justo debajo al saltar a ellas.
  useEffect(() => {
    if (!CON_PESTANAS) document.documentElement.style.setProperty("--alto-cabecera", "73px");
  }, []);

  useEffect(() => {
    document.title = datos.config.nombre;
  }, [datos.config.nombre]);

  // La pestaña sigue al "#": los enlaces internos y el botón atrás cambian de pestaña y bajan a su sección.
  useEffect(() => {
    const ir = () => {
      const h = location.hash;
      setPestana(pestanaDe(h));
      requestAnimationFrame(() => {
        const el = h && h !== "#inicio" && !(CON_PESTANAS && h === "#catalogo") ? document.getElementById(h.slice(1)) : null;
        if (el) el.scrollIntoView({ behavior: "instant" });
        else scrollTo({ top: 0, behavior: "instant" });
      });
    };
    if (location.hash) ir();
    addEventListener("hashchange", ir);
    return () => removeEventListener("hashchange", ir);
  }, []);

  const cambiar = (id: string, n: number) => setQty((q) => setCantidad(q, id, n));
  const cerrarFicha = useCallback(() => setAbierto(null), []);
  const cerrarPedido = useCallback(() => setVerPedido(false), []);
  const unidades = totalUnidades(qty);
  const subtotal = datos.productos.reduce((s, p) => s + p.price * (qty[p.id] ?? 0), 0);
  const verInicio = !CON_PESTANAS || pestana === "inicio";
  const verCatalogo = !CON_PESTANAS || pestana === "catalogo";
  const conBarra = unidades > 0 && !verPedido && !abierto;

  // El aviso de "agregado" se va solo.
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 5000);
    return () => clearTimeout(t);
  }, [aviso]);

  function confirmar(p: Producto, n: number) {
    const antes = qty[p.id] ?? 0;
    cambiar(p.id, n);
    setAbierto(null);
    setAviso(n === 0 ? `Quitaste ${p.name} de tu pedido` : antes > 0 ? `Pedido actualizado: ${n} × ${p.name}` : `Agregado a tu pedido: ${n} × ${p.name}`);
  }

  return (
    <TiendaCtx.Provider value={datos}>
      <div className={"min-h-screen bg-cream font-sans text-ink " + (conBarra ? "pb-24" : "")}>
        <AvisoTemporada />
        <Cabecera cartCount={unidades} pestana={pestana} onPedido={() => setVerPedido(true)} />
        <main>
          {verInicio && <><Portada /><Urgente /></>}
          {verCatalogo && (
            <>
              <Catalogo cat={cat} onCat={setCat} qty={qty} onAbrir={setAbierto} />
              <ArmaTorta cake={cake} onCake={setCake} />
            </>
          )}
          {verInicio && <><Encargos /><Sobre /><Preguntas /></>}
        </main>
        <Pie />
      </div>
      {abierto && <DetalleProducto producto={abierto} enCaja={qty[abierto.id] ?? 0} onConfirmar={(n) => confirmar(abierto, n)} onCerrar={cerrarFicha} />}
      {verPedido && <Pedido qty={qty} onQty={cambiar} zone={zone} onZone={setZone} onEnviado={() => setQty({})} onCerrar={cerrarPedido} />}
      {aviso && !verPedido && (
        <div role="status" className={"asoma fixed inset-x-4 z-40 mx-auto max-w-[520px] rounded-2xl bg-ink px-4 py-3 text-[14px] text-cream shadow-[0_6px_24px_rgba(78,52,36,0.35)] " + (conBarra ? "bottom-[calc(max(16px,env(safe-area-inset-bottom))+68px)]" : "bottom-[max(16px,env(safe-area-inset-bottom))]")}>
          {aviso}
        </div>
      )}
      {conBarra && (
        <button
          type="button"
          onClick={() => { setAviso(""); setVerPedido(true); }}
          className="asoma fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-40 mx-auto flex min-h-14 max-w-[520px] items-center gap-3 rounded-[28px] border-none bg-cocoa px-5 text-cream shadow-[0_6px_24px_rgba(78,52,36,0.35)]"
        >
          <Bag size={20} />
          <span className="flex-1 text-left text-[15px] font-medium">Ver mi pedido · {unidades} {unidades === 1 ? "producto" : "productos"}</span>
          <span className="text-[15px] font-semibold">{clp(subtotal)}</span>
        </button>
      )}
    </TiendaCtx.Provider>
  );
}
