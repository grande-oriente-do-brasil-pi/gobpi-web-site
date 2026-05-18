import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { createHash } from "node:crypto";
import { verifyPassword } from "@/lib/password";
import {
  membersRepository,
  semiannualWordsRepository,
  gobPositionsRepository,
} from "infra/repository";

function hashWord(word) {
  return createHash("sha256").update(word.trim().toLowerCase()).digest("hex");
}

export const authOptions = {
  providers: [
    Credentials({
      credentials: {
        cim: { label: "CIM", type: "text" },
        password: { label: "Senha", type: "password" },
        palavra: { label: "Palavra Semestral", type: "password" },
      },
      async authorize(credentials) {
        const cim = credentials?.cim?.toString().trim();
        const password = credentials?.password?.toString();
        const palavra = credentials?.palavra?.toString().trim();

        if (!cim || !password || !palavra)
          throw new Error("Preencha todos os campos.");

        let member, validWords, lodges, gobPosition;
        try {
          [member, validWords, lodges, gobPosition] = await Promise.all([
            membersRepository.findById(cim),
            semiannualWordsRepository.getTwoMostRecent(),
            membersRepository.getMemberLodges(cim),
            gobPositionsRepository.getGobPosition(cim),
          ]);
        } catch {
          throw new Error("Erro ao conectar ao servidor. Tente novamente.");
        }

        if (!member || !member.password)
          throw new Error("Cadastro não encontrado.");
        if (member.status !== "active")
          throw new Error("Cadastro inativo. Contate o GOB-PI.");

        const passwordOk = await verifyPassword(password, member.password);
        if (!passwordOk) throw new Error("Senha incorreta.");

        const inputHash = hashWord(palavra);
        if (!validWords.some((w) => w.word_hash === inputHash)) {
          throw new Error("Palavra semestral incorreta.");
        }

        return {
          id: member.id,
          name: member.name,
          lodges: lodges.map((l) => ({
            id: l.id,
            name: l.name,
            position: l.position,
          })),
          gobPosition: gobPosition ?? null,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.cim = user.id;
        token.lodges = user.lodges;
        token.gobPosition = user.gobPosition;
      }
      return token;
    },
    session({ session, token }) {
      session.user.cim = token.cim;
      session.user.lodges = token.lodges;
      session.user.gobPosition = token.gobPosition;
      return session;
    },
  },
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
