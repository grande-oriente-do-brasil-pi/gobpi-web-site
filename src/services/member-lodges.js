import {
  memberLodgesRepository,
  membersRepository,
  lodgesRepository,
} from "infra/repository";

async function getMemberLodges(filters) {
  return await memberLodgesRepository.findMembers(filters);
}

async function createMemberLodge(memberLodgeData) {
  const existingMember = await membersRepository.findById(
    memberLodgeData.member_id,
  );
  if (!existingMember) {
    throw new Error("Membro não cadastrado previamente");
  }

  const existingLodge = await lodgesRepository.findById(
    memberLodgeData.lodge_id,
  );
  if (!existingLodge) {
    throw new Error("Loja não encontrada");
  }
  return await memberLodgesRepository.create(memberLodgeData);
}

async function updateMemberLodge(id, lodgeId, memberLodgeData) {
  const existingMemberLodge = await memberLodgesRepository.getById(id, lodgeId);
  if (!existingMemberLodge) {
    throw new Error("Membro da loja não encontrado");
  }
  return await memberLodgesRepository.update(id, lodgeId, memberLodgeData);
}

async function deleteMemberLodge(id, lodgeId) {
  const existingMemberLodge = await memberLodgesRepository.getById(id, lodgeId);
  if (!existingMemberLodge) {
    throw new Error("Membro da loja não encontrado");
  }
  return await memberLodgesRepository.deleteMemberLodge(id, lodgeId);
}

export default {
  getMemberLodges,
  createMemberLodge,
  deleteMemberLodge,
  updateMemberLodge,
};
