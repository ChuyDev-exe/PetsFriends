import { Bookmark, ClipboardList, Map, PawPrint, Plus } from "lucide-react";

export const tabs = ["Explorar", "Guardados", "Mis reportes"];
export default function Tab({
  tab,
  change,
  report,
}: {
  tab: number;
  change: (i: number) => void;
  report: () => void;
}) {
  return (
    <header>
      <button className="brand" onClick={() => change(0)}>
        <span>
          <PawPrint fill="currentColor" />
        </span>
        Pets<span>Friends</span>
      </button>
      <nav>
        {[Map, Bookmark, ClipboardList].map((Icon, i) => (
          <button
            key={i}
            className={tab === i ? "active" : ""}
            onClick={() => change(i)}
          >
            <Icon />
            {tabs[i]}
          </button>
        ))}
      </nav>
      <button className="primary" onClick={report}>
        <Plus />
        Reportar<span> mascota</span>
      </button>
    </header>
  );
}
