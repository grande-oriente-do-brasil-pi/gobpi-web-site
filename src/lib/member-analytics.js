const DEGREES = [
  "Aprendiz Maçom",
  "Companheiro Maçom",
  "Mestre Maçom",
  "Mestre Instalado",
];

function filterMembers(members, { lodgeId, degree, status } = {}) {
  return members.filter((m) => {
    if (status && m.status !== status) return false;
    if (degree && m.degree !== degree) return false;
    if (lodgeId && !m.lodges?.some((l) => String(l.id) === String(lodgeId))) return false;
    return true;
  });
}

function countByDegree(members) {
  const counts = new Map(DEGREES.map((d) => [d, 0]));
  for (const m of members) {
    if (counts.has(m.degree)) counts.set(m.degree, counts.get(m.degree) + 1);
  }
  return DEGREES.map((degree) => ({ degree, count: counts.get(degree) }));
}

function countByLodge(members, lodges, { onlyPrimary = false } = {}) {
  const counts = new Map(lodges.map((l) => [l.id, 0]));
  for (const m of members) {
    for (const l of m.lodges ?? []) {
      if (onlyPrimary && !l.is_primary) continue;
      if (counts.has(l.id)) counts.set(l.id, counts.get(l.id) + 1);
    }
  }
  return lodges
    .map((l) => ({ lodgeId: l.id, name: l.name, count: counts.get(l.id) ?? 0 }))
    .sort((a, b) => b.count - a.count);
}

function distinctMemberCount(rows) {
  return new Set(rows.map((r) => r.member_id)).size;
}

const MONTH_LABELS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// Último dia do mês "YYYY-MM", como string "YYYY-MM-DD" (comparável com
// created_at/left_at, que também são texto ISO).
function monthEnd(monthStr) {
  const [y, m] = monthStr.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

function monthRange(fromMonth, toMonth) {
  const [fy, fm] = fromMonth.split("-").map(Number);
  const [ty, tm] = toMonth.split("-").map(Number);
  const months = [];
  let y = fy;
  let m = fm;
  while (y < ty || (y === ty && m <= tm)) {
    months.push(`${y}-${String(m).padStart(2, "0")}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return months;
}

function formatMonthLabel(monthStr) {
  const [y, m] = monthStr.split("-").map(Number);
  return `${MONTH_LABELS[m - 1]}/${String(y).slice(2)}`;
}

function minCreatedMonth(history) {
  const months = history.map((r) => r.created_at?.slice(0, 7)).filter(Boolean);
  if (months.length === 0) {
    return new Date().toISOString().slice(0, 7);
  }
  return months.reduce((min, m) => (m < min ? m : min));
}

// Conta, por mês, quantos obreiros distintos tinham vínculo de loja ativo
// (created_at <= fim do mês e left_at nulo ou posterior). Usa created_at (o
// momento em que o vínculo foi de fato registrado) em vez de joined_at, que
// fica sem uso aqui. O total é a contagem de member_id distintos entre as
// lojas consideradas, nunca a soma das lojas — um obreiro em duas lojas não
// pode ser contado duas vezes no total geral.
function buildEvolutionSeries(history, lodges, { lodgeIds, fromMonth, toMonth } = {}) {
  const periods = monthRange(fromMonth, toMonth);

  const selectedLodges = Array.isArray(lodgeIds)
    ? lodges.filter((l) => lodgeIds.includes(l.id))
    : lodges;
  const selectedLodgeIds = new Set(selectedLodges.map((l) => l.id));
  const relevantRows = history.filter((r) => selectedLodgeIds.has(r.lodge_id));

  function activeAt(rows, cutoff) {
    return rows.filter((r) => r.created_at <= cutoff && (!r.left_at || r.left_at > cutoff));
  }

  const series = selectedLodges.map((lodge) => {
    const rows = relevantRows.filter((r) => r.lodge_id === lodge.id);
    const values = periods.map((month) => distinctMemberCount(activeAt(rows, monthEnd(month))));
    return { id: lodge.id, name: lodge.name, values };
  });

  const total = periods.map((month) => distinctMemberCount(activeAt(relevantRows, monthEnd(month))));

  return { periods, series, total };
}

export {
  DEGREES,
  filterMembers,
  countByDegree,
  countByLodge,
  buildEvolutionSeries,
  minCreatedMonth,
  formatMonthLabel,
};
