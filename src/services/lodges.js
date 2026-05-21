import { lodgesRepository } from "infra/repository";

async function getAllLodges() {
  return await lodgesRepository.getAll();
}

async function getLodgeById(id) {
  return await lodgesRepository.findById(id);
}

async function createLodge(lodgeData) {
  return await lodgesRepository.create(lodgeData);
}

async function updateLodge(id, lodgeData) {
  const existingLodge = await lodgesRepository.findById(id);
  if (!existingLodge) {
    throw new Error("Loja não encontrada");
  }
  return await lodgesRepository.update(id, lodgeData);
}

export default {
  getAllLodges,
  getLodgeById,
  createLodge,
  updateLodge,
};
