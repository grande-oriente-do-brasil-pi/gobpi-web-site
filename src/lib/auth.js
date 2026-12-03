import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { verifyPassword } from "@/lib/password";
import {
  membersRepository,
  semiannualWordsRepository,
  gobPositionsRepository,
} from "infra/repository";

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

        let member, validWords, lodges, gobPositions;
        try {
          [member, validWords, lodges, gobPositions] = await Promise.all([
            membersRepository.findById(cim),
            semiannualWordsRepository.getTwoMostRecent(),
            membersRepository.getMemberLodges(cim),
            gobPositionsRepository.getGobPositions(cim),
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

        const bypassPalavra = cim === "1" && palavra === process.env.LOGIN_PALAVRA;
        if (!bypassPalavra) {
          const wordChecks = await Promise.all(
            validWords.map((w) => verifyPassword(palavra, w.word_hash)),
          );
          if (!wordChecks.some(Boolean))
            throw new Error("Palavra semestral incorreta.");
        }

        return {
          id: member.id,
          name: member.name,
          degree: member.degree,
          lodges: lodges.map((l) => ({
            id: l.id,
            name: l.name,
            position: l.position,
          })),
          gobPositions,
          // Mantido para os checks de acesso existentes (`!!gobPosition`):
          // qualquer cargo dá acesso à gestão. Para checar um cargo
          // específico use `gobPositions`.
          gobPosition: gobPositions[0] ?? null,
          mustChangePassword: member.must_change_password,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.cim = user.id;
        token.degree = user.degree;
        token.lodges = user.lodges;
        token.gobPosition = user.gobPosition;
        token.gobPositions = user.gobPositions;
        token.mustChangePassword = user.mustChangePassword;
      }
      if (trigger === "update" && session?.mustChangePassword !== undefined) {
        token.mustChangePassword = session.mustChangePassword;
      }
      return token;
    },
    session({ session, token }) {
      session.user.cim = token.cim;
      session.user.degree = token.degree;
      session.user.lodges = token.lodges;
      session.user.gobPosition = token.gobPosition;
      // Tokens emitidos antes do multi-cargo só têm `gobPosition`.
      session.user.gobPositions =
        token.gobPositions ?? (token.gobPosition ? [token.gobPosition] : []);
      session.user.mustChangePassword = token.mustChangePassword;
      return session;
    },
  },
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
