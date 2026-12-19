"use client";

import { Skeleton } from "primereact/skeleton";

export default function Loading() {
  return (
    <div className="card" aria-busy="true" aria-label="Carregando">
      <div className="flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <Skeleton width="14rem" height="2rem" />
        <div className="flex gap-2">
          <Skeleton width="8rem" height="2.5rem" />
          <Skeleton width="12rem" height="2.5rem" />
        </div>
      </div>

      <div className="flex flex-column gap-3">
        <Skeleton width="100%" height="3rem" />
        {Array.from({ length: 6 }).map((_, indice) => (
          <Skeleton key={indice} width="100%" height="2.75rem" />
        ))}
      </div>
    </div>
  );
}
