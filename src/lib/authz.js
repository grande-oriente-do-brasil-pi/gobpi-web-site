export function requireGob(session) {
  if (!session?.user?.gobPosition) return "Sem permissão.";
  return null;
}
