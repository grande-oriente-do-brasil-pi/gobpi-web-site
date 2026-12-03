import { gobPositionsRepository } from "infra/repository";

async function getGobPositions(id) {
  return await gobPositionsRepository.getGobPositions(id);
}

async function createGobPosition(gobPositionData) {
  return await gobPositionsRepository.create(
    gobPositionData.member_id,
    gobPositionData.position,
  );
}

async function deleteGobPosition(id, position) {
  return await gobPositionsRepository.deletePosition(id, position);
}

export default {
  getGobPositions,
  createGobPosition,
  deleteGobPosition,
};
