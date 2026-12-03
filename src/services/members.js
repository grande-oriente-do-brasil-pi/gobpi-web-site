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

async function createMember({
  password,
  mustChangePassword,
  lodges,
  gob_positions,
  ...memberData
}) {
  const hashedPassword = password ? await hashPassword(password) : null;

  const member = await membersRepository.create({
    ...memberData,
    password: hashedPassword,
    must_change_password: mustChangePassword ?? false,
  });

  if (lodges?.length > 0) {
    await membersRepository.setMemberLodges(memberData.id, lodges);
  }
  if (gob_positions !== undefined) {
    await gobPositionsRepository.setPositions(memberData.id, gob_positions);
  }

  return member;
}

// Política de onboarding do portal: a senha inicial do maçom é gerada a
// partir do primeiro nome + CIM, para ser comunicada verbalmente na loja.
async function createMemberWithDefaultPassword(memberData) {
  const password = defaultPassword(memberData.name, memberData.id);
  return createMember({ ...memberData, password, mustChangePassword: true });
}

async function updateMember(id, { password, lodges, gob_positions, ...memberData }) {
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
  if (gob_positions !== undefined) {
    await gobPositionsRepository.setPositions(id, gob_positions);
  }

  return member;
}

// Reset administrativo: reaplica a senha determinística — por isso volta a
// forçar troca no próximo login, senão o reset reabriria a mesma brecha.
async function resetPassword(id) {
  const member = await membersRepository.findByIdFull(id);
  if (!member) throw new Error("Membro não encontrado");

  const hash = await hashPassword(defaultPassword(member.name, id));
  await membersRepository.updatePassword(id, hash, true);
}

// Autoatendimento: o próprio membro troca a senha informando a atual.
async function changeOwnPassword(id, currentPassword, newPassword) {
  const member = await membersRepository.findById(id);
  if (!member?.password) throw new Error("Membro não encontrado");

  const ok = await verifyPassword(currentPassword, member.password);
  if (!ok) throw new Error("Senha atual incorreta");

  const hash = await hashPassword(newPassword);
  await membersRepository.updatePassword(id, hash, false);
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
