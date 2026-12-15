"use client";

import { useRouter } from "next/navigation";

export function StateSelect({ states }: { states: { uf: string; name: string }[] }) {
  const router = useRouter();
  return (
    <>
      <label htmlFor="state-select" className="sr-only">
        Abrir painel de um estado
      </label>
      <select
        id="state-select"
        defaultValue=""
        onChange={(event) => event.target.value && router.push(`/estados/${event.target.value}/`)}
        className="rounded-sm border border-line bg-surface px-2.5 py-1.5 text-sm"
      >
        <option value="">Escolha um estado</option>
        {states.map((state) => (
          <option key={state.uf} value={state.uf}>
            {state.name}
          </option>
        ))}
      </select>
    </>
  );
}
