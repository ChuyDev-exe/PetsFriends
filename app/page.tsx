"use client";

import dynamic from "next/dynamic";
import { useState, useSyncExternalStore, useRef } from "react";
import { Bookmark, List, Map, MapPin, X } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import Tab from "@/components/Tab";
import Portrait from "@/components/Portrait";
import { categories, center, entries, Entry, Point, status } from "@/lib/data";

const AnimalMap = dynamic(() => import("@/lib/Map"), { ssr: false });
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  return () => window.removeEventListener("storage", refresh);
}
function useLocal<T>(key: string, initial: T) {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  let value = initial;
  if (raw) {
    try {
      value = JSON.parse(raw);
    } catch {
      value = initial;
    }
  }
  function update(next: T) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event("storage"));
      return true;
    } catch {
      alert(
        "No se pudo guardar. Revisa el espacio disponible en tu navegador.",
      );
      return false;
    }
  }
  return [value, update] as const;
}

export default function Home() {
  const [saved, setSaved] = useLocal<string[]>("pets.saved", []);
  const [reports, setReports] = useLocal<Entry[]>("pets.reports", []);
  const [tab, setTab] = useState(0),
    [kind, setKind] = useState(0);
  const [query, search] = useState(""),
    [filter, setFilter] = useState("");
  const [near, sort] = useState(false),
    [mobileMap, showMap] = useState(false);
  const [focus, pan] = useState(center),
    [position, move] = useState(center);
  const [selected, select] = useState<Entry>();
  const [mode, setMode] = useState<"details" | "filters" | "report">("details");
  const [picking, pick] = useState(false),
    [point, mark] = useState<Point>(center);
  const dialog = useRef<HTMLDialogElement>(null);
  function modal(next: typeof mode) {
    setMode(next);
    dialog.current?.showModal();
  }
  function change(i: number) {
    if (i === 0) pan([...center]);
    setTab(i);
    setKind(0);
    search("");
    setFilter("");
    showMap(false);
    pick(false);
  }
  function save(id: string) {
    setSaved(
      saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id],
    );
  }
  function open(item: Entry) {
    select(item);
    pan(item.point);
    modal("details");
  }
  function locate() {
    if (!navigator.geolocation) {
      alert("Ubicación no disponible");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const p: Point = [coords.latitude, coords.longitude];
        move(p);
        pan(p);
        sort(true);
      },
      () =>
        alert(
          "No pudimos obtener tu ubicación. Revisa los permisos del navegador.",
        ),
    );
  }
  function distance({ point: [lat, lng] }: Entry) {
    const rad = Math.PI / 180;
    const a =
      Math.sin(((lat - position[0]) * rad) / 2) ** 2 +
      Math.cos(lat * rad) *
        Math.cos(position[0] * rad) *
        Math.sin(((lng - position[1]) * rad) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(a));
  }
  const items = [...reports, ...entries].filter(
    (e) =>
      (tab === 0 || (tab === 1 ? saved.includes(e.id) : reports.includes(e))) &&
      (!kind || kind === e.kind) &&
      (!filter || status(e) === filter) &&
      normalize([e.name, e.location, e.detail, status(e)].join(" ")).includes(
        normalize(query.trim()),
      ),
  );
  if (near) items.sort((a, b) => distance(a) - distance(b));
  async function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    const file = data.get("photo") as File;
    let photo = "";
    if (file.size) {
      try {
        const bitmap = await createImageBitmap(file);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 360;
        const side = Math.min(bitmap.width, bitmap.height);
        canvas
          .getContext("2d")!
          .drawImage(
            bitmap,
            (bitmap.width - side) / 2,
            (bitmap.height - side) / 2,
            side,
            side,
            0,
            0,
            360,
            360,
          );
        photo = canvas.toDataURL("image/jpeg", 0.82);
        bitmap.close();
      } catch {
        alert("Elige otra imagen");
        return;
      }
    }
    const entry: Entry = {
      id: crypto.randomUUID(),
      name: String(data.get("name")),
      location: String(data.get("location")),
      detail: String(data.get("detail")),
      found: data.get("type") === "found",
      point,
      kind: 1,
      time: "Reporte local",
      photo,
    };
    if (setReports([entry, ...reports])) {
      dialog.current?.close();
      form.reset();
      change(2);
      pan(point);
    }
  }
  return (
    <>
      <Tab
        tab={tab}
        change={change}
        report={() => {
          mark(position);
          pick(false);
          modal("report");
        }}
      />
      <main className={mobileMap ? "map-mode" : ""}>
        <Sidebar
          located={position !== center}
          {...{ items, tab, query, search, saved, save, open, near, distance }}
          filter={() => modal("filters")}
          filtered={!!filter}
          sort={() => sort(!near)}
        />
        <section>
          <AnimalMap
            {...{ focus, position, locate, open }}
            items={picking ? [] : items}
            pick={
              picking
                ? (p) => {
                    mark(p);
                    pick(false);
                    modal("report");
                  }
                : undefined
            }
          />
          {picking ? (
            <button
              className="pick"
              onClick={() => {
                pick(false);
                modal("report");
              }}
            >
              Toca el lugar en el mapa · Cancelar
            </button>
          ) : (
            <div className="categories">
              {categories.map(({ icon: Icon, label, color }, i) => (
                <button
                  key={i}
                  className={kind === i ? "chosen" : ""}
                  onClick={() => {
                    setKind(i);
                    setFilter("");
                    if (tab === 0) pan([...center]);
                  }}
                >
                  <Icon style={{ color: kind === i ? "white" : color }} />
                  {label}
                </button>
              ))}
            </div>
          )}
          <div className="legend">
            <span />
            Se busca
            <span />
            Encontrado
          </div>
        </section>
        {!picking && (
          <button
            className="switch primary"
            onClick={() => showMap(!mobileMap)}
          >
            {mobileMap ? (
              <>
                <List />
                Lista
              </>
            ) : (
              <>
                <Map />
                Mapa
              </>
            )}
          </button>
        )}
      </main>
      <dialog ref={dialog} aria-label="Opciones">
        <button
          className="close"
          aria-label="Cerrar"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        {mode === "filters" && (
          <>
            <h2>Filtrar por estado</h2>
            {["", "Se busca", "Encontrado"].map((s) => (
              <button
                key={s}
                className={"option " + (filter === s ? "chosen" : "")}
                onClick={() => {
                  setFilter(s);
                  setKind(s ? 1 : 0);
                  dialog.current?.close();
                }}
              >
                {s || "Todos los resultados"}
              </button>
            ))}
          </>
        )}
        {mode === "details" && selected && (
          <>
            <div className="preview">
              <Portrait item={selected} />
            </div>
            <h2>{selected.name}</h2>
            <p>
              {status(selected)} · {selected.detail}
            </p>
            <p>
              {selected.location} · {distance(selected).toFixed(1)} km
            </p>
            <p>
              {entries.includes(selected)
                ? "Datos de ejemplo. Ubicación y datos sin verificar."
                : "Reporte privado en este navegador."}
            </p>
            <button
              className="primary"
              onClick={() => {
                showMap(true);
                pan([...selected.point]);
                dialog.current?.close();
              }}
            >
              <MapPin />
              Ver en el mapa
            </button>
            <button className="option" onClick={() => save(selected.id)}>
              <Bookmark />
              {saved.includes(selected.id) ? "Quitar de guardados" : "Guardar"}
            </button>
            {!entries.includes(selected) && (
              <button
                className="option"
                onClick={() => {
                  if (
                    confirm("¿Eliminar este reporte?") &&
                    setReports(reports.filter((r) => r.id !== selected.id))
                  ) {
                    if (saved.includes(selected.id)) save(selected.id);
                    dialog.current?.close();
                  }
                }}
              >
                Eliminar reporte
              </button>
            )}
          </>
        )}
        {mode === "report" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(e.currentTarget);
            }}
          >
            <h2>Reportar mascota</h2>
            <p>Solo se guardará en este navegador.</p>
            <select name="type" aria-label="Estado">
              <option value="lost">Busco a mi mascota</option>
              <option value="found">Encontré una mascota</option>
            </select>
            <input
              name="name"
              required
              placeholder="Nombre o especie"
              maxLength={36}
            />
            <input
              name="detail"
              required
              placeholder="Características y señas particulares"
              maxLength={180}
            />
            <input
              name="location"
              required
              placeholder="Colonia o lugar"
              maxLength={60}
            />
            <label>
              Foto opcional
              <input type="file" accept="image/*" name="photo" />
            </label>
            <button
              type="button"
              className="option"
              onClick={() => {
                dialog.current?.close();
                pick(true);
                showMap(true);
              }}
            >
              <MapPin />
              Elegir punto · {point.map((n) => n.toFixed(4)).join(", ")}
            </button>
            <button className="primary">Guardar reporte</button>
          </form>
        )}
      </dialog>
    </>
  );
}
