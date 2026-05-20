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

export default {
  getAllMembers,
  createMember,
};
