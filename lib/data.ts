import {
  HouseHeart,
  Hospital,
  ShieldPlus,
  PawPrint,
  LayoutGrid,
} from "lucide-react";

export const categories = [
  { label: "Todo", icon: LayoutGrid, color: "#6644d7" },
  { label: "Mascotas", icon: PawPrint, color: "#f07350" },
  { label: "Refugios", icon: Hospital, color: "#13876f" },
  { label: "Casas hogar", icon: HouseHeart, color: "#8755d7" },
  { label: "Emergencias", icon: ShieldPlus, color: "#dc405d" },
];
export type Point = [number, number];
export const center: Point = [19.415, -99.169];
export type Entry = {
  id: string;
  name: string;
  kind: number;
  location: string;
  point: Point;
  detail: string;
  portrait?: number;
  found?: boolean;
  time?: string;
  photo?: string;
};
export const entries: Entry[] = [
  {
    id: "1",
    name: "Milo",
    kind: 1,
    location: "Parque México, Condesa",
    point: [19.412, -99.1698],
    detail: "Golden retriever · Macho",
    portrait: 0,
    time: "Hace 25 min",
  },
  {
    id: "2",
    name: "Luna",
    kind: 1,
    location: "Roma Norte",
    point: [19.419, -99.16],
    detail: "Gata atigrada · Hembra",
    portrait: 1,
    time: "Hace 1 h",
  },
  {
    id: "3",
    name: "Bruno",
    kind: 1,
    location: "Parque España, Condesa",
    point: [19.4167, -99.1747],
    detail: "Beagle · Macho",
    portrait: 2,
    time: "Hace 2 h",
    found: true,
  },
  {
    id: "4",
    name: "Nala",
    kind: 1,
    location: "Hipódromo",
    point: [19.405, -99.178],
    detail: "Gata carey · Hembra",
    portrait: 3,
    time: "Hace 3 h",
  },
  {
    id: "5",
    name: "Coco",
    kind: 1,
    location: "Juárez",
    point: [19.426, -99.171],
    detail: "Mestizo · Macho",
    portrait: 4,
    time: "Hace 5 h",
  },
  {
    id: "6",
    name: "Simba",
    kind: 1,
    location: "Roma Sur",
    point: [19.406, -99.159],
    detail: "Gato naranja · Macho",
    portrait: 5,
    time: "Hace 6 h",
    found: true,
  },
  {
    id: "7",
    name: "Huellas amigas",
    kind: 2,
    location: "Condesa",
    point: [19.413, -99.183],
    detail: "Refugio para perros y gatos",
  },
  {
    id: "8",
    name: "Patitas del Sur",
    kind: 2,
    location: "Roma Sur",
    point: [19.411, -99.155],
    detail: "Rescate y adopción",
  },
  {
    id: "9",
    name: "Casa Canela",
    kind: 3,
    location: "Roma Norte",
    point: [19.422, -99.166],
    detail: "Hogar temporal para gatos",
  },
  {
    id: "10",
    name: "Hogar de paso",
    kind: 3,
    location: "Hipódromo",
    point: [19.404, -99.168],
    detail: "Alojamiento temporal para perros",
  },
  {
    id: "11",
    name: "Red de rescate",
    kind: 4,
    location: "Juárez",
    point: [19.422, -99.18],
    detail: "Brigada de apoyo animal",
  },
  {
    id: "12",
    name: "Apoyo veterinario",
    kind: 4,
    location: "Roma Norte",
    point: [19.424, -99.155],
    detail: "Red de atención veterinaria",
  },
];
export function status(item: Entry) {
  return item.kind === 1
    ? item.found
      ? "Encontrado"
      : "Se busca"
    : categories[item.kind].label;
}
export function color(item: Entry) {
  return item.found ? "#119a88" : categories[item.kind].color;
}
