export function requireGob(session) {
  if (!session?.user?.gobPosition) return "Sem permissão.";
  return null;
}

export const COMMUNICATION_SECRETARY = "Secretário - Comunicação e Informática";

export function isCommunicationSecretary(session) {
  const positions =
    session?.user?.gobPositions ??
    (session?.user?.gobPosition ? [session.user.gobPosition] : []);
  return positions.includes(COMMUNICATION_SECRETARY);
}
