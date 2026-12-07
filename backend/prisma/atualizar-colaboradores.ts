
import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Iniciando atualização dos colaboradores...");

  const resultado = await prisma.colaborador.updateMany({
    where: {
      OR: [
        { centroCusto: null },
        { unidade: null },
      ],
    },
    data: {
      centroCusto: "CC-MANUTENCAO",
      unidade: "Unidade Principal",
    },
  });

  console.log(
    `${resultado.count} colaborador(es) atualizado(s).`,
  );
  console.log("Atualização concluída!");
}

main()
  .catch((erro) => {
    console.error("Erro ao atualizar colaboradores:", erro);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
