"use client";

import "leaflet/dist/leaflet.css";
import { DivIcon } from "leaflet";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { LocateFixed, Minus, Plus } from "lucide-react";
import { center, color, Entry, Point } from "./data";
import Portrait from "@/components/Portrait";

function Pin({ item, open }: { item: Entry; open: () => void }) {
  const [node] = useState(() => document.createElement("div"));
  const pet = item.kind === 1,
    size = pet ? 56 : 42;
  const [icon] = useState(
    () =>
      new DivIcon({
        html: node,
        className: "pin",
        iconSize: [size, size],
        iconAnchor: [size / 2, size + 5],
      }),
  );
  return (
    <Marker
      position={item.point}
      icon={icon}
      title={item.name}
      eventHandlers={{ click: open }}
    >
      {createPortal(
        <div
          className={pet ? "dot pet" : "dot"}
          style={{ background: color(item) }}
        >
          <Portrait item={item} />
        </div>,
        node,
      )}
    </Marker>
  );
}
type Props = {
  items: Entry[];
  open: (e: Entry) => void;
  focus: Point;
  pick?: (p: Point) => void;
  position: Point;
  locate: () => void;
};
function Controls({
  focus,
  pick,
  locate,
}: Pick<Props, "focus" | "pick" | "locate">) {
  const map = useMap();
  useMapEvents({
    click(e) {
      pick?.([e.latlng.lat, e.latlng.lng]);
    },
  });
  useEffect(() => {
    map.panTo(focus);
  }, [map, focus]);
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return (
    <div className="controls" onClick={(e) => e.stopPropagation()}>
      <button aria-label="Mi ubicación" onClick={locate}>
        <LocateFixed />
      </button>
      <div>
        <button aria-label="Acercar" onClick={() => map.zoomIn()}>
          <Plus />
        </button>
        <button aria-label="Alejar" onClick={() => map.zoomOut()}>
          <Minus />
        </button>
      </div>
    </div>
  );
}
export default function Map({ items, open, position, ...rest }: Props) {
  const [icon] = useState(
    () => new DivIcon({ className: "position", iconSize: [19, 19] }),
  );
  const [offline, setOffline] = useState(false);
  return (
    <MapContainer
      center={center}
      zoom={14}
      zoomControl={false}
      className="canvas"
    >
      <TileLayer
        url={`https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${process.env.NEXT_PUBLIC_CARTO_API_KEY}`}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        eventHandlers={{
          tileerror: () => setOffline(true),
          tileload: () => setOffline(false),
        }}
      />
      {offline && <div className="notice">No se pudo cargar el mapa base</div>}
      <Marker position={position} icon={icon} title="Punto de referencia" />
      {items.map((item) => (
        <Pin key={item.id} item={item} open={() => open(item)} />
      ))}
      <Controls {...rest} />
    </MapContainer>
  );
}
