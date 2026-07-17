export function sortUnidadesByNumber(unidades) {
  return [...unidades].sort(
    (a, b) => Number(a.number) - Number(b.number),
  );
}
