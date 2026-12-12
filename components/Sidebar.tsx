import {
  Bookmark,
  Clock3,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
  ArrowDownUp,
} from "lucide-react";
import { color, Entry, status } from "@/lib/data";
import Portrait from "./Portrait";
import { tabs } from "./Tab";

type Props = {
  located: boolean;
  items: Entry[];
  tab: number;
  query: string;
  search: (s: string) => void;
  saved: string[];
  save: (s: string) => void;
  open: (e: Entry) => void;
  filter: () => void;
  filtered: boolean;
  near: boolean;
  sort: () => void;
  distance: (item: Entry) => number;
};
export default function Sidebar({
  located,
  items,
  tab,
  query,
  search,
  saved,
  save,
  open,
  filter,
  filtered,
  near,
  sort,
  distance,
}: Props) {
  return (
    <aside>
      <div className="tools">
        <div className="row">
          <label>
            <Search />
            <input
              type="search"
              placeholder="Buscar mascota, refugio o zona"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {query && (
              <button aria-label="Limpiar" onClick={() => search("")}>
                <X />
              </button>
            )}
          </label>
          <button
            className={"filter " + (filtered ? "chosen" : "")}
            onClick={filter}
            aria-label="Filtros"
          >
            <SlidersHorizontal />
          </button>
        </div>
        <div className="row heading">
          <h1>
            {tab ? tabs[tab] : "Cerca de ti"} <small>{items.length}</small>
          </h1>
          <button onClick={sort}>
            <ArrowDownUp />
            {near ? "Distancia" : "Recientes"}
          </button>
        </div>
        <div className="origin">
          <MapPin />
          {located ? "Desde tu ubicación" : "Desde Condesa, CDMX"}
          {tab !== 2 && " · Datos de ejemplo"}
        </div>
      </div>
      <div className="results">
        {items.map((item) => {
          const marked = saved.includes(item.id);
          return (
            <article key={item.id}>
              <button className="card" onClick={() => open(item)}>
                <span className="portrait">
                  <Portrait item={item} />
                </span>
                <span className="details">
                  <b
                    style={{
                      color: color(item),
                      background: color(item) + "16",
                    }}
                  >
                    {status(item)}
                  </b>
                  <strong>{item.name}</strong>
                  <span>
                    <MapPin />
                    {item.location}
                  </span>
                  <span>
                    {item.time && (
                      <>
                        <Clock3 />
                        {item.time} ·{" "}
                      </>
                    )}
                    {distance(item).toFixed(1)} km
                  </span>
                </span>
              </button>
              <button
                className="save"
                aria-label={
                  (marked ? "Quitar de guardados " : "Guardar ") + item.name
                }
                onClick={() => save(item.id)}
              >
                <Bookmark
                  fill={marked ? "currentColor" : "none"}
                  className={marked ? "marked" : ""}
                />
              </button>
            </article>
          );
        })}
        {!items.length && (
          <p>
            {tab === 1 && !saved.length
              ? "Guarda una ficha con el marcador para verla aquí."
              : tab === 2
                ? "No hay reportes que mostrar."
                : "No hay resultados. Prueba con otra zona o cambia los filtros."}
          </p>
        )}
      </div>
    </aside>
  );
}
