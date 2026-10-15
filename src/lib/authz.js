export function requireGob(session) {
  if (!session?.user?.gobPosition) return "Sem permissão.";
  return null;
}

export const COMMUNICATION_SECRETARY = "Secretário - Comunicação e Informática";

export function isCommunicationSecretary(session) {
  return session?.user?.gobPosition === COMMUNICATION_SECRETARY;
}
