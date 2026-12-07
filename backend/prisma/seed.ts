import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: "file:./dev.db",
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("Iniciando seed dos colaboradores...");

  // ATENÇÃO: remove os registros existentes antes de recriá-los.
  await prisma.colaborador.deleteMany();

  console.log("Registros anteriores removidos.");

  // 1. Gerente principal
  const joao = await prisma.colaborador.create({
    data: {
      nome: "João Lucas Forti Mazziero",
      cargo: "Gerente de Manutenção",
      nivel: "Admin / Master",
      email: "joaomazziero@lets.com.br",
      setor: "Manutenção",
      centroCusto: "CC-MANUTENCAO",
      unidade: "Unidade Principal",
      status: "Ativo",
    },
  });

  console.log(`Gerente cadastrado: ${joao.nome} (ID: ${joao.id})`);

  // 2. Coordenador vinculado ao gerente
  const marivaldo = await prisma.colaborador.create({
    data: {
      nome: "Marivaldo Claudio Claro",
      cargo: "Coordenador de Manutenção",
      nivel: "Coordenador",
      email: "marivaldoc@lets.com.br",
      setor: "Manutenção",
      centroCusto: "CC-MANUTENCAO",
      unidade: "Unidade Principal",
      status: "Ativo",
      gestorId: joao.id,
    },
  });

  console.log(
    `Coordenador cadastrado: ${marivaldo.nome} (ID: ${marivaldo.id})`
  );

  // 3. Colaboradores
  const colaboradores = [
    {
      nome: "Alana de Lima",
      cargo: "Auxiliar Administrativo II",
      nivel: "Colaborador",
      email: "alanal@lets.com.br",
    },
    {
      nome: "Ana Carolina Cabrera",
      cargo: "Supervisor de Ocorrência",
      nivel: "Supervisor",
      email: "ana.cabrera@lets.com.br",
    },
    {
      nome: "Ana Carolina Forte",
      cargo: "Aux. Tec. Manutenção",
      nivel: "Colaborador",
      email: "anaforte@lets.com.br",
    },
    {
      nome: "Ana Livia Trindade Oliveira da Silva",
      cargo: "Aprendiz - Assistente Administrativo",
      nivel: "Colaborador",
      email: "analt@lets.com.br",
    },
    {
      nome: "Ana Paula da Silva Gouvea",
      cargo: "Aux. de Processos de Manutenção II",
      nivel: "Colaborador",
      email: "anag@lets.com.br",
    },
    {
      nome: "Ana Paula Fernandes Barbosa",
      cargo: "Aux. Tec. Manutenção II",
      nivel: "Colaborador",
      email: "anabarbosa@lets.com.br",
    },
    {
      nome: "Ana Paula Zanardi Quadros",
      cargo: "Supervisor de Manutenção",
      nivel: "Supervisor",
      email: "ana.quadros@lets.com.br",
    },
    {
      nome: "Ariane Ferrari de Oliveira",
      cargo: "Aprendiz - Assistente Administrativo",
      nivel: "Colaborador",
      email: "arianef@lets.com.br",
    },
    {
      nome: "Azencloves Teodoro Ferreira",
      cargo: "Controlador de Frota",
      nivel: "Colaborador",
      email: null,
    },
    {
      nome: "Barbara Borras",
      cargo: "Analista de Ocorrência Jr",
      nivel: "Colaborador",
      email: "barbara.borras@lets.com.br",
    },
    {
      nome: "Bruna Nataly Bezerra",
      cargo: "Aux. Tec. Manutenção II",
      nivel: "Colaborador",
      email: "BrunaNataly@lets.com.br",
    },
    {
      nome: "Caio Vallino Pelegrini",
      cargo: "Coordenador de Manutenção",
      nivel: "Coordenador",
      email: "caiov@lets.com.br",
    },
    {
      nome: "Caio de Aguiar Monje",
      cargo: "Aux. Tec. Manutenção",
      nivel: "Colaborador",
      email: "caioa@lets.com.br",
    },
    {
      nome: "Carolina Porto Donatelli",
      cargo: "Assistente de Processos de Manutenção II",
      nivel: "Colaborador",
      email: "carolinad@lets.com.br",
    },
    {
      nome: "Da Vitor Lopes Fernandes",
      cargo: "Assistente Tec. Manutenção I",
      nivel: "Colaborador",
      email: "DaVitor@lets.com.br",
    },
    {
      nome: "Davi Picoli de Oliveira Niederberger",
      cargo: "Supervisor de Manutenção",
      nivel: "Supervisor",
      email: "davin@lets.com.br",
    },
    {
      nome: "Diogo Damaceno Simoes",
      cargo: "Supervisor de Manutenção",
      nivel: "Supervisor",
      email: "diogo.simoes@lets.com.br",
    },
    {
      nome: "Eduardo Luiz Lemos de Souza",
      cargo: "Assistente de Frotas II",
      nivel: "Colaborador",
      email: "eduardols@vix.com.br",
    },
    {
      nome: "Eduardo Luiz de Freitas",
      cargo: "Assistente Tec. Manutenção I",
      nivel: "Colaborador",
      email: "eduardof@lets.com.br",
    },
    {
      nome: "Fabricia Pereira Lima Fernandes",
      cargo: "Assistente Tec. Manutenção II",
      nivel: "Colaborador",
      email: "fabriciafernandes@lets.com.br",
    },
    {
      nome: "Felipe Augusto de Outeiro Rigo",
      cargo: "Assistente Técnico de Ocorrências I",
      nivel: "Colaborador",
      email: "feliper@lets.com.br",
    },
    {
      nome: "Flavio Santos Souza",
      cargo: "Auxiliar de Reembolso I",
      nivel: "Colaborador",
      email: "flavioss@lets.com.br",
    },
    {
      nome: "Gabriela de Paula Teixeira dos Santos",
      cargo: "Aux. Tec. Manutenção I",
      nivel: "Colaborador",
      email: "gabrielad@lets.com.br",
    },
    {
      nome: "Gabriela Francisco",
      cargo: "Assistente Tec. Manutenção II",
      nivel: "Colaborador",
      email: "gabriela.francisco@lets.com.br",
    },
    {
      nome: "Gislaine Pinheiro da Silva",
      cargo: "Aux. Tec. Manutenção",
      nivel: "Colaborador",
      email: "gislaineps@lets.com.br",
    },
    {
      nome: "Ivana Cristina de Figueiredo",
      cargo: "Aux. Tec. Manutenção",
      nivel: "Colaborador",
      email: "ivanac@lets.com.br",
    },
    {
      nome: "Jeferson de Moraes",
      cargo: "Supervisor de Manutenção",
      nivel: "Supervisor",
      email: "jefersonmo@lets.com.br",
    },
    {
      nome: "Jeferson Firmiano Costa",
      cargo: "Assistente Tec. Manutenção I",
      nivel: "Colaborador",
      email: "JefersonCosta@lets.com.br",
    },
    {
      nome: "João Vitor de Almeida Santos",
      cargo: "Assistente Tec. Manutenção I",
      nivel: "Colaborador",
      email: "joao.santos@lets.com.br",
    },
    {
      nome: "Josinaldo Jose de Santana",
      cargo: "Assistente Tec. Manutenção II",
      nivel: "Colaborador",
      email: "josinaldos@lets.com.br",
    },
    {
      nome: "Juliana de Souza Pontes",
      cargo: "Analista Adm. de Frota Jr",
      nivel: "Colaborador",
      email: "JulianaPontes@lets.com.br",
    },
    {
      nome: "Keli Cristina dos Santos Santana",
      cargo: "Assistente Técnico de Ocorrências II",
      nivel: "Colaborador",
      email: "kelis@lets.com.br",
    },
    {
      nome: "Larissa Rubia Gimenez Barreto",
      cargo: "Assistente Tec. Manutenção I",
      nivel: "Colaborador",
      email: "larissabarreto@lets.com.br",
    },
    {
      nome: "Laura Cristina dos Santos Galvao",
      cargo: "Auxiliar de Ocorrência II",
      nivel: "Colaborador",
      email: "lauracs@lets.com.br",
    },
    {
      nome: "Lenivan da Conceicao Barbosa",
      cargo: "Aux. Tec. Manutenção",
      nivel: "Colaborador",
      email: "lenivan@lets.com.br",
    },
    {
      nome: "Lucas Felipe Marconi",
      cargo: "Assistente Tec. Manutenção II",
      nivel: "Colaborador",
      email: "lucasmarconi@lets.com.br",
    },
    {
      nome: "Luis Felipe Amaro de Oliveira",
      cargo: "Assistente Tec. Manutenção II",
      nivel: "Colaborador",
      email: "luis.oliveira@lets.com.br",
    },
    {
      nome: "Lupercio Romao da Silva",
      cargo: "Assistente Tec. Manutenção II",
      nivel: "Colaborador",
      email: "lupercio@lets.com.br",
    },
    {
      nome: "Maria Gabriela da Conceicao",
      cargo: "Assistente Tec. Manutenção I",
      nivel: "Colaborador",
      email: "mariagabriela@lets.com.br",
    },
    {
      nome: "Miguel Tavares Nunes",
      cargo: "Aprendiz - Assistente Administrativo",
      nivel: "Colaborador",
      email: "miguelt@lets.com.br",
    },
    {
      nome: "Natalia Baptista Pastre",
      cargo: "Aux. Tec. Manutenção II",
      nivel: "Colaborador",
      email: "nataliapastre@lets.com.br",
    },
    {
      nome: "Otavio Augusto Galvao dos Santos",
      cargo: "Analista de Dados de Manutenção PL",
      nivel: "Colaborador",
      email: "otavios@lets.com.br",
    },
    {
      nome: "Paulo Henrique Marcelino",
      cargo: "Aux. Tec. Manutenção II",
      nivel: "Colaborador",
      email: "paulomarcelino@lets.com.br",
    },
    {
      nome: "Pedro Hiram Alves dos Santos",
      cargo: "Preposto",
      nivel: "Colaborador",
      email: "PedroAlves@lets.com.br",
    },
    {
      nome: "Rafael Fernandes Pereira de Souza",
      cargo: "Aux. Tec. Manutenção II",
      nivel: "Colaborador",
      email: "rafaelfs@lets.com.br",
    },
    {
      nome: "Rafael Pedroso Dias",
      cargo: "Supervisor de Manutenção",
      nivel: "Supervisor",
      email: "rafaeld@lets.com.br",
    },
    {
      nome: "Sara Gonzaga de Jesus",
      cargo: "Analista de Ocorrência Jr",
      nivel: "Colaborador",
      email: "saraj@lets.com.br",
    },
    {
      nome: "Thiago Luiz Polonine da Silva",
      cargo: "Analista Adm. de Frota Jr",
      nivel: "Colaborador",
      email: "ThiagoPolonine@lets.com.br",
    },
    {
      nome: "Tiago Aparecido Rumbutis",
      cargo: "Supervisor de Manutenção",
      nivel: "Supervisor",
      email: "tiagor@lets.com.br",
    },
    {
      nome: "Wendy Damasceno Rodrigues de Souza",
      cargo: "Aux. Tec. Manutenção I",
      nivel: "Colaborador",
      email: "wendy@lets.com.br",
    },
    {
      nome: "Willian Canhamero",
      cargo: "Aux. Tec. Manutenção I",
      nivel: "Colaborador",
      email: "WillianCanhamero@lets.com.br",
    },
  ];

  // 4. Cadastra todos os colaboradores com seus gestores.
  // Ana Paula responde ao Marivaldo; os demais respondem ao João.
  await prisma.colaborador.createMany({
    data: colaboradores.map((colaborador) => ({
      ...colaborador,
      setor: "Manutenção",
      centroCusto: "CC-MANUTENCAO",
      unidade: "Unidade Principal",
      status: "Ativo",
      gestorId:
        colaborador.nome === "Ana Paula Zanardi Quadros"
          ? marivaldo.id
          : joao.id,
    })),
  });

  console.log(
    `${colaboradores.length + 2} colaboradores cadastrados com sucesso.`
  );

  console.log("Banco pronto para uso.");
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });