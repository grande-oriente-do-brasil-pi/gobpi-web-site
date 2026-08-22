import { membersRepository, gobPositionsRepository } from "infra/repository";
import { hashPassword, verifyPassword } from "@/lib/password";

function normalizeFirstName(name) {
  return name
    .split(" ")[0]
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "");
}

function defaultPassword(name, id) {
  return `${normalizeFirstName(name)}${id}`.toLowerCase();
}

async function getAllMembers() {
  return await membersRepository.getAll();
}

async function getMemberById(id) {
  const member = await membersRepository.findById(id);
  if (!member) return null;
  const { password, ...safeMember } = member;
  return safeMember;
}

async function createMember({ password, lodges, gob_position, ...memberData }) {
  const hashedPassword = password ? await hashPassword(password) : null;

  const member = await membersRepository.create({
    ...memberData,
    password: hashedPassword,
  });

  if (lodges?.length > 0) {
    await membersRepository.setMemberLodges(memberData.id, lodges);
  }
  if (gob_position !== undefined) {
    await gobPositionsRepository.create(memberData.id, gob_position);
  }

  return member;
}

// Política de onboarding do portal: a senha inicial do maçom é gerada a
// partir do primeiro nome + CIM, para ser comunicada verbalmente na loja.
async function createMemberWithDefaultPassword(memberData) {
  const password = defaultPassword(memberData.name, memberData.id);
  return createMember({ ...memberData, password });
}

async function updateMember(id, { password, lodges, gob_position, ...memberData }) {
  const existingMember = await membersRepository.findByIdFull(id);
  if (!existingMember) {
    throw new Error("Membro não encontrado");
  }

  if (password) {
    memberData.password = await hashPassword(password);
  }

  const member = await membersRepository.update(id, memberData);

  if (lodges !== undefined) {
    await membersRepository.setMemberLodges(id, lodges);
  }
  if (gob_position !== undefined) {
    await gobPositionsRepository.create(id, gob_position);
  }

  return member;
}

async function resetPassword(id) {
  const member = await membersRepository.findByIdFull(id);
  if (!member) throw new Error("Membro não encontrado");

  const hash = await hashPassword(defaultPassword(member.name, id));
  await membersRepository.updatePassword(id, hash);
}

// Autoatendimento: o próprio membro troca a senha informando a atual.
async function changeOwnPassword(id, currentPassword, newPassword) {
  const member = await membersRepository.findById(id);
  if (!member?.password) throw new Error("Membro não encontrado");

  const ok = await verifyPassword(currentPassword, member.password);
  if (!ok) throw new Error("Senha atual incorreta");

  const hash = await hashPassword(newPassword);
  await membersRepository.updatePassword(id, hash);
}

export default {
  getAllMembers,
  getMemberById,
  createMember,
  createMemberWithDefaultPassword,
  updateMember,
  resetPassword,
  changeOwnPassword,
};
