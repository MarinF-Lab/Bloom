import { useState } from "react";
import { linkWhatsApp } from "../core/cart";
import { Gatito } from "../ui/Logo";
import { Eyebrow, externo } from "./comun";
import { useTienda } from "./contexto";

const NUMERO = "flex size-[30px] flex-none items-center justify-center rounded-full bg-rose text-[13px] font-semibold text-rose-ink";

/** Lo elegido en cada paso; si no eligió (o la opción ya no existe), la primera opción. */
const elegida = (cake: Record<string, string>, st: { key: string; opciones: string[] }) => (st.opciones.includes(cake[st.key] ?? "") ? cake[st.key]! : st.opciones[0]!);

/** "Arma tu torta": los pasos y opciones vienen de la Configuración (se editan en la gestión). */
export function ArmaTorta({ cake, onCake }: { cake: Record<string, string>; onCake: (c: Record<string, string>) => void }) {
  const [deco, setDeco] = useState("");
  const { config } = useTienda();
  const STEPS = config.torta.pasos;
  if (!config.torta.activa || STEPS.length === 0) return null;
  const partes = STEPS.map((st) => `${st.titulo}: ${elegida(cake, st)}`);
  if (deco.trim()) partes.push(`Decoración: ${deco.trim()}`);
  const href = linkWhatsApp(config.whatsapp, "Hola Bloom, quiero cotizar una torta: " + partes.join(" · "));

  return (
    <section id="arma" className="mx-auto flex max-w-[1180px] flex-col gap-[26px] px-6 py-[72px]">
      <div>
        <Eyebrow>ARMA TU TORTA</Eyebrow>
        <h2 className="mt-1.5 mb-0 font-display text-[38px] font-semibold leading-[1.05] sm:text-[46px]">Tu torta, paso a paso</h2>
        <p className="mt-2 mb-0 max-w-[560px] text-[15px] text-muted">Elige cada parte y envíanos tu idea. Te confirmamos precio y disponibilidad por mensaje.</p>
      </div>
      <div className="flex flex-wrap items-start gap-[26px]">
        <div className="flex min-w-0 flex-[1.5_1_480px] flex-col gap-[22px]">
          {STEPS.map((st, i) => (
            <div key={st.key} className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className={NUMERO}>{i + 1}</span>
                <span className="text-[16px] font-semibold">{st.titulo}</span>
              </div>
              <div role="group" aria-label={st.titulo} className="flex flex-wrap gap-2">
                {st.opciones.map((o) => {
                  const on = elegida(cake, st) === o;
                  return (
                    <button
                      key={o}
                      type="button"
                      onClick={() => onCake({ ...cake, [st.key]: o })}
                      aria-pressed={on}
                      className="min-h-11 rounded-[22px] border px-4 text-[14px]"
                      style={on ? { background: "#A84F68", color: "#FFFDF8", borderColor: "#A84F68" } : { background: "#FFFDF8", color: "#6B4A33", borderColor: "#DCCDB8" }}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <label htmlFor="arma-deco" className="flex items-center gap-2.5 text-[16px] font-semibold">
              <span className={NUMERO}>{STEPS.length + 1}</span>
              Decoración y mensaje
            </label>
            <textarea
              id="arma-deco"
              rows={3}
              value={deco}
              onChange={(e) => setDeco(e.target.value)}
              placeholder="Colores, temática, mensaje en la torta…"
              className="resize-y rounded-[14px] border border-line-2 bg-paper px-3.5 py-3 text-[14px] text-ink"
            />
          </div>
        </div>
        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-3.5 rounded-[28px] border border-line bg-paper p-[22px]">
          <Gatito width={160} className="self-center rounded-[20px]" />
          <div className="text-center font-display text-[26px] font-semibold">Tu torta</div>
          {STEPS.map((st) => (
            <div key={st.key} className="flex justify-between gap-3 border-b border-dashed border-line pb-2 text-[14px]">
              <span className="text-muted">{st.titulo}</span>
              <span className="text-right font-semibold">{elegida(cake, st)}</span>
            </div>
          ))}
          <a href={href} {...externo} className="flex min-h-[50px] items-center justify-center gap-2 rounded-[25px] bg-rose-deep font-medium text-paper">
            Cotizar mi torta por WhatsApp
          </a>
          <div className="text-center text-[12px] text-muted">Bloom te confirma el precio y la fecha de entrega.</div>
        </aside>
      </div>
    </section>
  );
}
