import { conveniosRepository } from "infra/repository";

async function createConvenio({ addresses, ...data }) {
  const convenio = await conveniosRepository.create(data);
  if (addresses?.length) {
    await conveniosRepository.replaceAddresses(convenio.id, addresses);
  }
  return convenio;
}

async function updateConvenio(id, { addresses, ...data }) {
  const existing = await conveniosRepository.findById(id);
  if (!existing) throw new Error("Convênio não encontrado");

  const updated = await conveniosRepository.update(id, data);
  if (addresses) {
    await conveniosRepository.replaceAddresses(id, addresses);
  }
  return updated;
}

export default { createConvenio, updateConvenio };
