"use client";

import { useContext, useEffect, useState } from "react";
import type { ChartOptions } from "chart.js";
import { LayoutContext } from "@/layout/context/layoutcontext";

/**
 * Cores e opções base dos gráficos lidas das CSS variables do tema ativo: trocar o tema
 * na topbar repinta os gráficos sem mexer em componente.
 */
export interface TemaGraficos {
  sucesso: string;
  perigo: string;
  destaque: string;
  fonte: string;
  opcoesBase: ChartOptions<"bar">;
}

function montarTema(ler: (nome: string) => string): TemaGraficos {
  const texto = ler("--text-color");
  const textoSuave = ler("--text-color-secondary");
  const grade = ler("--surface-border");
  const fonte = ler("--font-family");
  const eixo = {
    ticks: { color: textoSuave, font: { family: fonte } },
    grid: { color: grade },
    border: { color: grade },
  };

  return {
    sucesso: ler("--green-500"),
    perigo: ler("--red-500"),
    destaque: ler("--primary-color"),
    fonte,
    opcoesBase: {
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          labels: { color: texto, font: { family: fonte }, usePointStyle: true, boxWidth: 10 },
        },
        tooltip: {
          backgroundColor: ler("--surface-overlay"),
          titleColor: texto,
          bodyColor: textoSuave,
          borderColor: grade,
          borderWidth: 1,
          padding: 10,
          titleFont: { family: fonte },
          bodyFont: { family: fonte },
        },
      },
      scales: { x: eixo, y: eixo },
    },
  };
}

export function useTemaGraficos(): TemaGraficos | undefined {
  const [tema, setTema] = useState<TemaGraficos>();
  const { layoutConfig } = useContext(LayoutContext);

  useEffect(() => {
    const estilo = getComputedStyle(document.documentElement);
    // As CSS variables só existem no navegador, depois do mount: não há como lê-las antes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTema(montarTema((nome) => estilo.getPropertyValue(nome).trim()));
  }, [layoutConfig.theme]);

  return tema;
}
