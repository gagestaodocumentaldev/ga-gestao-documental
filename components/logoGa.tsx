import { useId } from "react";
import { classNames } from "primereact/utils";
import styles from "./logo-ga.module.scss";

interface LogoGaProps {
  /** Altura do ícone em px; o texto acompanha a proporção da logo. */
  tamanho?: number;
  /** Só o ícone (ex.: espaço apertado). */
  semTexto?: boolean;
  /**
   * `tema`: o dourado do texto se ajusta ao tema (mais escuro no claro, para ler sobre o
   * branco). `marca`: o degradê original, para fundos sempre marinhos como o login.
   */
  variante?: "tema" | "marca";
  className?: string;
}

// Cada seta tem três hastes e aponta para o centro; as quatro saem da mesma forma girada.
const FORMA_SETA = "M 14 2 L 32 2 L 53 26 L 53 2 L 67 2 L 67 26 L 88 2 L 106 2 L 60 50 Z";
const PARADAS_OURO = [
  ["0%", "#6f4a24"],
  ["32%", "#b88440"],
  ["72%", "#f0ce6b"],
  ["100%", "#fff094"],
];
const PARADAS_AZUL = [
  ["0%", "#f4f7fb"],
  ["22%", "#c3d0e3"],
  ["48%", "#536b91"],
  ["78%", "#314566"],
  ["100%", "#273a59"],
];

const paradas = (lista: string[][]) =>
  lista.map(([offset, cor]) => <stop key={offset} offset={offset} stopColor={cor} />);

/** Logo da GA Soluções (ícone em SVG + nome), desenhada pela Hanny. */
export default function LogoGa({ tamanho = 40, semTexto = false, variante = "tema", className }: LogoGaProps) {
  // Topbar e rodapé ficam na mesma página: os ids dos degradês precisam ser únicos.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ids = { forma: `${id}-seta`, ouroCima: `${id}-oc`, ouroBaixo: `${id}-ob`, azulEsq: `${id}-ae`, azulDir: `${id}-ad` };

  return (
    <span
      className={classNames(styles.logo, styles[variante], className)}
      style={{ "--logo-tamanho": `${tamanho}px` } as React.CSSProperties}
    >
      <svg className={styles.icone} viewBox="0 0 120 120" fill="none" aria-hidden focusable="false">
        <defs>
          <linearGradient id={ids.ouroCima} x1="50%" y1="0%" x2="50%" y2="100%">
            {paradas(PARADAS_OURO)}
          </linearGradient>
          <linearGradient id={ids.ouroBaixo} x1="50%" y1="100%" x2="50%" y2="0%">
            {paradas(PARADAS_OURO)}
          </linearGradient>
          <radialGradient id={ids.azulEsq} cx="44%" cy="50%" r="48%" gradientUnits="userSpaceOnUse">
            {paradas(PARADAS_AZUL)}
          </radialGradient>
          <radialGradient id={ids.azulDir} cx="56%" cy="50%" r="48%" gradientUnits="userSpaceOnUse">
            {paradas(PARADAS_AZUL)}
          </radialGradient>
          <path id={ids.forma} d={FORMA_SETA} />
        </defs>
        <use href={`#${ids.forma}`} fill={`url(#${ids.ouroCima})`} />
        <use href={`#${ids.forma}`} fill={`url(#${ids.ouroBaixo})`} transform="rotate(180 60 60)" />
        <use href={`#${ids.forma}`} fill={`url(#${ids.azulEsq})`} transform="rotate(-90 60 60)" />
        <use href={`#${ids.forma}`} fill={`url(#${ids.azulDir})`} transform="rotate(90 60 60)" />
      </svg>
      {semTexto ? <span className="p-hidden-accessible">GA Soluções</span> : <span className={styles.texto}>GA Soluções</span>}
    </span>
  );
}
