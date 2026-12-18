import { ReactNode } from "react";
import { Skeleton } from "primereact/skeleton";
import { classNames } from "primereact/utils";
import styles from "./cartao-resumo.module.scss";

export type SeveridadeCartao = "primary" | "danger" | "warning" | "info" | "success" | "secondary";

interface CartaoResumoProps {
  rotulo: string;
  /** `undefined` = carregando: mostra skeleton no lugar do valor. */
  valor: ReactNode | undefined;
  icone: string;
  severidade?: SeveridadeCartao;
  descricao?: string;
  /** Com `onClick`, o card vira botão (teclado e leitor de tela inclusos). */
  onClick?: () => void;
  ativo?: boolean;
}

export default function CartaoResumo({
  rotulo,
  valor,
  icone,
  severidade = "primary",
  descricao,
  onClick,
  ativo = false,
}: CartaoResumoProps) {
  const conteudo = (
    <>
      <div className={styles.topo}>
        <div className="flex flex-column gap-2">
          <span className={styles.rotulo}>{rotulo}</span>
          <span className={styles.valor}>
            {valor === undefined ? <Skeleton width="4rem" height="2.2rem" /> : valor}
          </span>
        </div>
        <span
          className={classNames("p-tag", severidade !== "primary" && `p-tag-${severidade}`, styles.icone)}
          aria-hidden
        >
          <i className={icone} />
        </span>
      </div>
      {descricao && <span className={styles.descricao}>{descricao}</span>}
    </>
  );

  const classe = classNames("card mb-0", styles.cartao, styles[severidade], {
    [styles.clicavel]: onClick,
    [styles.ativo]: ativo,
  });

  if (!onClick) return <div className={classe}>{conteudo}</div>;

  return (
    <button type="button" className={classe} onClick={onClick} aria-pressed={ativo}>
      {conteudo}
    </button>
  );
}
