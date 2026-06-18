import { gobPositionsRepository } from "infra/repository";

async function getGobPosition(id) {
  return await gobPositionsRepository.getGobPosition(id);
}

async function createGobPosition(gobPositionData) {
  return await gobPositionsRepository.create(
    gobPositionData.member_id,
    gobPositionData.position,
  );
}

async function deleteGobPosition(id) {
  return await gobPositionsRepository.deletePosition(id);
}

export default {
  getGobPosition,
  createGobPosition,
  deleteGobPosition,
};
