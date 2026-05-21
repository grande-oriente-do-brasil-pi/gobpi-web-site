import { exGreatMastersRepository } from "infra/repository";

async function getAllExGreatMasters() {
  return await exGreatMastersRepository.getAll();
}

async function createExGreatMaster(exGreatMasterData) {
  return await exGreatMastersRepository.create(exGreatMasterData);
}

async function updateExGreatMaster(id, exGreatMasterData) {
  return await exGreatMastersRepository.update(id, exGreatMasterData);
}

export default {
  getAllExGreatMasters,
  createExGreatMaster,
  updateExGreatMaster,
};
