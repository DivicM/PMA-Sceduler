export function opisiIzostanke(broj, dopusteno) {
  if (dopusteno === null) return { tekst: `Izostanci: ${broj}`, upozorenje: null };

  return {
    tekst: `Izostanci: ${broj} od dopuštenih ${dopusteno}`,
    upozorenje:
      broj > dopusteno
        ? 'Prekoračen je dopušteni broj izostanaka.'
        : broj === dopusteno && broj > 0
          ? 'Dosegnut je dopušteni broj izostanaka.'
          : null,
  };
}
