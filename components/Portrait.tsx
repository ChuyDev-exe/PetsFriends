import { categories, Entry } from "@/lib/data";
import Image from "next/image";

const coats = [
  ["#ffdfaa", "#efac4e", "#ba6529", "#fff1cb"],
  ["#ccdfed", "#999ba8", "#555563", "#fff9ee"],
  ["#c9e6d8", "#c7773d", "#593c36", "#fff9ea"],
  ["#f6d1cc", "#494253", "#e58a46", "#ffe9c6"],
  ["#c9d0ff", "#f8efe0", "#bd7346", "#fff"],
  ["#ffdcbe", "#ffb05d", "#db6d31", "#fff2d9"],
];
export default function Portrait({ item }: { item: Entry }) {
  if (item.photo)
    return (
      <Image unoptimized width={120} height={120} src={item.photo} alt="" />
    );
  if (item.portrait === undefined) {
    const { icon: Icon, color } = categories[item.kind];
    return (
      <span className="symbol" style={{ color, background: color + "19" }}>
        <Icon size="48%" />
      </span>
    );
  }
  const i = item.portrait,
    cat = i % 2 === 1;
  const [bg, fur, dark, cream] = coats[i];
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <rect width="120" height="120" fill={bg} />
      <ellipse cx="60" cy="123" rx="38" ry="41" fill={fur} />
      <path fill={cream} d="M39 95 Q60 115 81 95 L71 120H49Z" />
      <path
        stroke={cat ? "#dc5952" : "#318779"}
        strokeWidth="9"
        d="M31 92Q60 106 89 92"
      />
      <circle cx="60" cy="107" r="6" fill="#ffca4f" />
      <g transform={i % 3 === 0 ? "rotate(-8 60 60)" : "rotate(6 60 60)"}>
        {[0, 1].map((n) => (
          <g key={n} transform={n ? "translate(120 0) scale(-1 1)" : ""}>
            {cat ? (
              <>
                <path fill={fur} d="M18 62Q12 30 18 11Q23 8 50 33Z" />
                <path fill="#ed9992" d="M23 49L22 21L42 36Z" />
              </>
            ) : (
              <path fill={dark} d="M42 29Q17 22 8 53T14 88Q29 92 37 61Z" />
            )}
          </g>
        ))}
        <path
          fill={fur}
          d="M21 67Q19 26 60 26Q101 26 99 67Q108 99 60 99Q12 99 21 67"
        />
        {cat ? (
          <path
            fill={dark}
            d="M43 29L51 47L52 27L61 45L66 26L69 46L79 30Q61 22 43 29M21 58L37 63L20 65L34 72L20 72M99 58L83 63L100 65L86 72L100 72"
          />
        ) : (
          <path
            fill={cream}
            d="M55 26L49 66Q21 84 46 96Q60 103 78 95Q96 80 70 66L65 26Z"
          />
        )}
        {i === 4 || i === 3 ? (
          <ellipse cx="39" cy="55" rx="17" ry="20" fill={dark} />
        ) : null}
        {[40, 80].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="60" rx="6" ry="7" fill="#30252a" />
            <circle cx={x - 2} cy="57" r="2.2" fill="white" />
          </g>
        ))}
        <ellipse cx="60" cy="81" rx="23" ry="16" fill={cream} />
        {!cat && (
          <rect x="53" y="81" width="14" height="15" rx="7" fill="#f07878" />
        )}
        <path
          fill="none"
          stroke="#473136"
          strokeWidth="2.3"
          strokeLinecap="round"
          d="M60 74V80Q54 88 48 81M60 80Q66 88 72 81"
        />
        <path
          fill={cat ? "#c97374" : "#31262a"}
          d="M51 71Q60 66 69 71Q68 77 60 78Q52 77 51 71"
        />
        {cat && (
          <path
            stroke="#544449"
            strokeWidth="1.6"
            d="M39 76L9 71M39 81L11 87M81 76L111 71M81 81L109 87"
          />
        )}
      </g>
    </svg>
  );
}
