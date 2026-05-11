import Link from "next/link";

export const metadata = {
  title: "Filhas de Jó",
  description:
    "Conheça as Filhas de Jó filiadas ao Grande Oriente do Brasil - Piauí.",
};

export default function FilhasDeJoPage() {
  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-20 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg, transparent, transparent 40px,
              rgba(197,151,58,0.5) 40px, rgba(197,151,58,0.5) 41px
            )`,
          }}
        />
        <div className="relative max-w-3xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Paramaçônicas
          </p>
          <h1 className="text-white font-serif text-5xl font-bold mb-4">
            Filhas de Jó
          </h1>
          <p className="text-gray-300 text-lg">
            Fé que ilumina, Esperança que guia, Caridade que transforma.
          </p>
        </div>
      </div>

      {/* História */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            História
          </p>
          <h2 className="section-title">Sobre as Filhas de Jó</h2>
          <div className="section-divider" />
          <p className="text-gray-500 italic text-sm text-justify mb-4">
            A Ordem Internacional das Filhas de Jó é uma Instituição
            Paramaçônica destinada à jovens do sexo feminino entre 10 e 20 anos
            (incompletos), visando aperfeiçoamento do Caráter. Esta Ordem é
            baseada nos ensinamentos Bíblicos sobre a vida de Jó, sua Paciência
            perante aos desafios e provações pelos quais teve de passar. O nome
            se refere às três filhas de Jó: Kézia, Jemima e Keren-Happouk, que
            são citadas na Bíblia como as “mulheres mais justas de toda a
            Terra”. Ela está presente em alguns países: Canadá, Austrália,
            Estados Unidos, Filipinas, e Brasil. A Ordem está em nosso país
            desde 1990, foi trazido pelo maçom Alberto Mansur e o Bethel #01 foi
            instalado na cidade do Rio de Janeiro é chamado “Mater do Brasil”.
            As reuniões são fechadas ao público em geral. Para ingresso em um
            Bethel de Filhas de Jó, é necessário que a candidata possua
            conhecimento com um Maçom e tenha menos de vinte (20) anos de idade.
            Estas reuniões também são acompanhadas por Maçons.
          </p>
          <p className="text-gray-500 italic text-sm text-justify mb-4">
            Criada no dia 20 de outubro de 1920, na cidade de Omaha, no Estado
            de Nebraska,Estados Unidos, pela senhora Ethel T. Wead Mick e possui
            como base o capítulo 42, versículo 15 do Livro de Jó: “Em toda a
            Terra não se encontraram mulheres mais justas que as filhas de Jó e
            seu pai lhes deu herança entre seus irmãos”. Foi organizada com o
            consentimento de J. B. Frademburg, Grão-Mestre da Grande Loja
            Maçônica de Nebraska, Estados Unidos, da Senhora Anna J. Davis, a
            Grande Mãe da Ordem da Estrela do Oriente, de Nebraska e James E.
            Bednar, o Grande Patrono. O primeiro Bethel (que significa “local
            sagrado”, onde os membros se reúnem) foi instalado no Templo
            Maçônico de Omaha,Nebraska. Desde então, os Bethéis se multiplicaram
            por estes países.
          </p>
          <p className="text-gray-500 italic text-sm text-justify mb-4">
            Ethel T. Wead Mick, nasceu no dia 9 de março de 1881, na cidade de
            Atlantic, Iowa, filha de William Henry Wead e Elizabeth Delight
            Hutchinson Wead, a mais nova dos filhos do casal. Sua mãe,
            religiosa, lia todas as noites trechos da Bíblia, fazendo sempre
            referência ao Livro de Jó, e Ethel alimentava a esperança de que
            tendo uma filha, esta seria: “Justa como uma Filha de Jó”. Fato este
            que influenciou, no futuro, a criação da Ordem.
          </p>
          <p className="text-gray-500 italic text-sm text-justify mb-4">
            Estudou Medicina no Creighton Medical College em Omaha, onde
            conheceu William Henry Mick, também estudante de Medicina, com o
            qual se casou em maio de 1904. Deste casamento nasceram duas filhas,
            chamadas: Ethel e Ruth.
          </p>
          <p className="text-gray-500 italic text-sm text-justify mb-4">
            Entre seus hobbies, a Senhora Mick se dedicava ao canto e à pintura
            a óleo em porcelana chinesa. Colaborava em diferentes clubes de
            amizades e cívicos. Um desses, a Maçonaria, o que culminou com a
            criação da Ordem Internacional das Filhas de Jó. Foi Suprema Guardiã
            da Ordem de 1921 a 1922, no Bethel #01 dos Estados Unidos, que hoje
            leva o seu nome, Bethel Wead Mick. Vindo à falecer em 21 de
            fevereiro de 1957.
          </p>
          <p className="text-gray-500 italic text-sm text-justify mb-4">
            A Senhora Ethel, recebeu de sua mãe, de religião cristã, lições de
            literatura e drama encontrados no Livro de Jó, decidindo assim doar
            parte do seu tempo e talento, para tornar possível a todas as moças
            compartilharem dos privilégios que ela possuía. Depois de diversos
            anos de estudos e considerações, com a participação de seu marido,
            Dr. William H. Mick, e outros colaboradores, ela fundou a Ordem, em
            memória à sua mãe, Sra. Elizabeth D. Wead. O principal objetivo da
            OIFJ, é reunir moças para aperfeiçoamento do seu caráter, através do
            desenvolvimento moral e espiritual, encontrado nos ensinamentos que
            destacam reverência a Deus e às Sagradas Escrituras, lealdade com a
            bandeira do País e às coisas que ela representa e Amor para com os
            pais e familiares.
          </p>
          <p className="text-gray-500 italic text-sm text-justify mb-4">
            O Bethel possui o Conselho Guardião, formado por maçons, suas
            esposas, mães e pais de Filhas de Jó, irmãs (maiores de 20 anos) de
            Filhas de Jó e Membros de Maioridade (são Filhas de Jó que possuem
            mais de 20 anos) da Ordem que ajudam as Filhas de Jó na realização
            de seus trabalhos e por esse Conselho passam todas as decisões que
            as moças venham tomar. Tem o dever de apoiar os membros e participar
            de todos os eventos e trabalhos ligados à área administrativa,
            constitucional e ritualística do Bethel, sem interferir nos mesmos.
          </p>
        </div>
      </section>

      {/* Betheis */}
      <section className="py-16 bg-cream">
        <div className="max-w-4xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Betheis
          </p>
          <h2 className="section-title">Unidades patrocinadas</h2>
          <div className="section-divider" />
          <div className="grid sm:grid-cols-2 gap-6">
            {["Presidente", "Vice-Presidente", "Secretária", "Tesoureira"].map(
              (cargo) => (
                <div
                  key={cargo}
                  className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-gold"
                >
                  <p className="text-xs text-gold font-semibold uppercase tracking-wide mb-1">
                    {cargo}
                  </p>
                  <p className="text-primary font-medium">A informar</p>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="py-12 bg-primary text-center">
        <div className="max-w-xl mx-auto px-4">
          <h2 className="text-white font-serif text-2xl font-bold mb-4">
            Quer participar?
          </h2>
          <p className="text-gray-400 text-sm mb-6">
            Entre em contato com o GOB-PI para mais informações.
          </p>
          <Link
            href="/contato"
            className="bg-gold hover:bg-gold-dark text-white px-8 py-3 rounded font-semibold transition-colors"
          >
            Entre em Contato
          </Link>
        </div>
      </section>
    </>
  );
}
