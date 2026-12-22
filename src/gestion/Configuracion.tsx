import { useState } from "react";
import { TEMPORADAS, limpiarPasos, nuevoId, soloDigitos, telefonoLegible, type Config, type PasoTorta } from "../core/modelo";
import { WEB_TIENDA } from "../store/firebase";
import type { Sesion } from "../store/useCuenta";
import { Area, Fila, Interruptor, Numero, Selector, Texto } from "../ui/Campos";
import { BOTON_PRINCIPAL, BOTON_SECUNDARIO, Hoja, Seccion } from "../ui/Hoja";
import { ChevronDown, Trash } from "../ui/icons";

const MINI = "flex size-11 flex-none items-center justify-center rounded-[14px] border border-line-2 bg-paper p-0 text-[16px] text-cocoa disabled:opacity-35";

/** Configuración compartida: se edita aquí y la tienda la muestra. */
export function Configuracion({ config, sesion, onGuardar, onSalir, onCerrar }: {
  config: Config;
  sesion: Extract<Sesion, { modo: "cuenta" | "prueba" }>;
  onGuardar: (c: Config) => Promise<void>;
  onSalir: () => void;
  onCerrar: () => void;
}) {
  const [c, setC] = useState<Config>(config);
  const [guardando, setGuardando] = useState(false);
  const set = <K extends keyof Config>(k: K, v: Config[K]) => setC((x) => ({ ...x, [k]: v }));
  const cambiado = JSON.stringify(c) !== JSON.stringify(config);
  const pasos = c.torta.pasos;
  /** Los pasos recién agregados parten abiertos; los demás, plegados. */
  const [nuevos, setNuevos] = useState<string[]>([]);
  const setPasos = (ps: PasoTorta[]) => set("torta", { ...c.torta, pasos: ps });
  const setPaso = (key: string, cambio: Partial<PasoTorta>) => setPasos(pasos.map((p) => (p.key === key ? { ...p, ...cambio } : p)));
  const agregarPaso = () => {
    const key = nuevoId("paso");
    setNuevos((n) => [...n, key]);
    setPasos([...pasos, { key, titulo: "", opciones: [""] }]);
  };
  const mover = (i: number, d: number) => {
    const ps = [...pasos];
    [ps[i], ps[i + d]] = [ps[i + d]!, ps[i]!];
    setPasos(ps);
  };

  async function guardar() {
    setGuardando(true);
    await onGuardar({ ...c, whatsapp: soloDigitos(c.whatsapp), instagram: c.instagram.replace(/^@/, "").trim(), zonas: c.zonas.filter((z) => z.label.trim()), torta: { ...c.torta, pasos: limpiarPasos(c.torta.pasos) } });
    setGuardando(false);
    onCerrar();
  }

  return (
    <Hoja
      titulo="Configuración"
      onCerrar={onCerrar}
      pie={
        <>
          <button type="button" onClick={onCerrar} className={BOTON_SECUNDARIO}>Cancelar</button>
          <button type="button" onClick={guardar} disabled={!cambiado || guardando} className={BOTON_PRINCIPAL}>{guardando ? "Guardando…" : "Guardar"}</button>
        </>
      }
    >
      <p className="m-0 text-[13px] text-muted">Lo que cambies aquí se ve en la tienda.</p>

      <Seccion titulo="Perfil y contacto">
        <Texto label="Nombre de la tienda" value={c.nombre} onChange={(v) => set("nombre", v)} />
        <Area label="Texto de bienvenida" value={c.texto} onChange={(v) => set("texto", v)} />
        <Texto label="WhatsApp" value={c.whatsapp} onChange={(v) => set("whatsapp", v)} inputMode="tel" placeholder="56912345678" nota={c.whatsapp ? `Se muestra como ${telefonoLegible(c.whatsapp)}. Con código de país, sin +.` : "Con código de país, sin +."} />
        <Texto label="Instagram" value={c.instagram} onChange={(v) => set("instagram", v)} placeholder="_bloompasteleria.cl" nota="Solo el usuario, sin @." />
        <Texto label="Horario" value={c.horario} onChange={(v) => set("horario", v)} />
        <Texto label="Ubicación" value={c.ubicacion} onChange={(v) => set("ubicacion", v)} />
      </Seccion>

      <Seccion titulo="Despacho" nota="Una zona con costo $0 es retiro sin costo.">
        {c.zonas.map((z, i) => (
          <div key={z.key} className="flex flex-col gap-2 border-b border-dashed border-line pb-3">
            <Texto label={`Zona ${i + 1}`} value={z.label} onChange={(v) => set("zonas", c.zonas.map((x) => (x.key === z.key ? { ...x, label: v } : x)))} />
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Numero label="Costo" prefijo="$" value={z.fee} onChange={(v) => set("zonas", c.zonas.map((x) => (x.key === z.key ? { ...x, fee: v } : x)))} />
              </div>
              <button type="button" aria-label={`Quitar ${z.label || "zona"}`} onClick={() => set("zonas", c.zonas.filter((x) => x.key !== z.key))} className="flex min-h-11 flex-none items-center gap-1.5 rounded-[14px] border border-line-2 bg-transparent px-3 text-[13px] text-muted">
                <Trash size={16} /> Quitar
              </button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => set("zonas", [...c.zonas, { key: nuevoId("z"), label: "", fee: 0 }])} className="min-h-11 rounded-2xl border-[1.5px] border-dashed border-[#C9B79F] bg-transparent text-[14px] font-medium text-cocoa">
          + Agregar zona
        </button>
        <Numero label="Despacho gratis desde" prefijo="$" value={c.envioGratisDesde} onChange={(v) => set("envioGratisDesde", v)} nota="0 = el despacho nunca es gratis." />
      </Seccion>

      <Seccion titulo="Tienda y pedidos">
        <Interruptor label="Tienda abierta" nota={c.abierta ? "Recibe pedidos." : "Muestra el catálogo, pero no recibe pedidos."} on={c.abierta} onChange={(v) => set("abierta", v)} />
        <Fila>
          <Numero label="Anticipación (horas)" value={c.horasMinimas} onChange={(v) => set("horasMinimas", v)} />
          <Numero label="Abono (%)" value={c.abonoPct} max={100} onChange={(v) => set("abonoPct", Math.min(100, v))} />
        </Fila>
        <Numero label="Pedidos por día" value={c.cuposPorDia} min={1} onChange={(v) => set("cuposPorDia", Math.max(1, v))} nota="Para los cupos de Pedidos y Agenda." />
        <Selector label="Aviso de temporada" value={c.temporada} opciones={TEMPORADAS} onChange={(v) => set("temporada", v)} />
      </Seccion>

      <Seccion titulo="Arma tu torta" nota="Los pasos y opciones que elige el cliente en la tienda. Sin precio: Bloom cotiza por WhatsApp.">
        <Interruptor label="Mostrar en la tienda" nota={c.torta.activa ? "Se ve debajo del catálogo." : "La tienda no muestra Arma tu torta."} on={c.torta.activa} onChange={(v) => set("torta", { ...c.torta, activa: v })} />
        {pasos.map((p, i) => (
          <details key={p.key} open={nuevos.includes(p.key)} className="rounded-2xl border border-line bg-cream">
            <summary className="flex min-h-14 items-center gap-2.5 rounded-2xl px-3.5 py-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{i + 1}. {p.titulo || "Paso nuevo"}</span>
                <span className="block text-[12px] text-muted">{p.opciones.length} {p.opciones.length === 1 ? "opción" : "opciones"}</span>
              </span>
              <span className="flecha flex-none text-cocoa"><ChevronDown size={18} /></span>
            </summary>
            <div className="flex flex-col gap-2.5 px-3 pb-3">
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Texto label={`Paso ${i + 1}`} value={p.titulo} placeholder="Ej: Tamaño" onChange={(v) => setPaso(p.key, { titulo: v })} />
              </div>
              <button type="button" aria-label={`Subir ${p.titulo || "paso"}`} disabled={i === 0} onClick={() => mover(i, -1)} className={MINI}>↑</button>
              <button type="button" aria-label={`Bajar ${p.titulo || "paso"}`} disabled={i === pasos.length - 1} onClick={() => mover(i, 1)} className={MINI}>↓</button>
            </div>
            <div className="flex flex-col gap-2 pl-2">
              <span className="text-[13px] font-medium text-muted">Opciones</span>
              {p.opciones.map((o, j) => (
                <div key={j} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={o}
                    aria-label={`Opción ${j + 1} de ${p.titulo || "este paso"}`}
                    onChange={(e) => setPaso(p.key, { opciones: p.opciones.map((x, k) => (k === j ? e.target.value : x)) })}
                    className="min-h-11 min-w-0 flex-1 rounded-[14px] border border-line-2 bg-paper px-3 text-[16px] text-ink"
                  />
                  <button type="button" aria-label={`Quitar ${o || "opción"}`} onClick={() => setPaso(p.key, { opciones: p.opciones.filter((_, k) => k !== j) })} className={MINI}>
                    <Trash size={16} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => setPaso(p.key, { opciones: [...p.opciones, ""] })} className="min-h-11 self-start rounded-[14px] border border-dashed border-[#C9B79F] bg-transparent px-3.5 text-[14px] text-cocoa">
                + Agregar opción
              </button>
            </div>
            <button type="button" onClick={() => setPasos(pasos.filter((x) => x.key !== p.key))} className="flex min-h-11 items-center justify-center gap-1.5 self-end rounded-[14px] border border-line-2 bg-transparent px-3 text-[13px] text-muted">
              <Trash size={16} /> Quitar paso
            </button>
            </div>
          </details>
        ))}
        <button type="button" onClick={agregarPaso} className="min-h-11 rounded-2xl border-[1.5px] border-dashed border-[#C9B79F] bg-transparent text-[14px] font-medium text-cocoa">
          + Agregar paso
        </button>
        <p className="m-0 text-[12px] text-muted">Al final siempre va «Decoración y mensaje», para que el cliente escriba su idea. Los pasos sin título u opciones no se guardan.</p>
      </Seccion>

      <Seccion titulo="Cuenta">
        {sesion.modo === "cuenta" ? (
          <p className="m-0 text-[14px]">Entraste como <strong className="font-semibold">{sesion.usuario.email ?? sesion.usuario.displayName}</strong>. Solo esta cuenta puede abrir la gestión.</p>
        ) : (
          <p className="m-0 text-[14px]">Modo de prueba local: los cambios se pierden al recargar.</p>
        )}
        <a href={WEB_TIENDA} target="_blank" rel="noopener noreferrer" className="text-[14px] font-medium underline">Ver la tienda</a>
        <button type="button" onClick={onSalir} className={BOTON_SECUNDARIO}>Cerrar sesión</button>
      </Seccion>
    </Hoja>
  );
}
