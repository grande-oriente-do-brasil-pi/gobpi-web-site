import { membersRepository } from "infra/repository";
import { hashPassword } from "@/lib/password";

async function getAllMembers() {
  return await membersRepository.getAll();
}

async function createMember(memberData) {
  const { password } = memberData;
  const hashedPassword = password ? await hashPassword(password) : null;
  return await membersRepository.create({
    ...memberData,
    password: hashedPassword,
  });
}

async function getMemberById(id) {
  const result = await membersRepository.findById(id);
  return result;
}

async function updateMember(id, memberData) {
  const existingMember = await membersRepository.findById(id);
  if (!existingMember) {
    throw new Error("Membro não encontrado");
  }
  if (memberData.password) {
    memberData.password = await hashPassword(memberData.password);
  }
  return await membersRepository.update(id, memberData);
}

export default {
  getAllMembers,
  createMember,
  getMemberById,
  updateMember,
};
