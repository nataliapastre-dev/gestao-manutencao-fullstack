-- CreateTable
CREATE TABLE "MetaDesenvolvimento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "meta" TEXT NOT NULL,
    "competencia" TEXT NOT NULL,
    "prazo" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'Pendente',
    "observacoes" TEXT,
    "criadaEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    "colaboradorId" INTEGER NOT NULL,
    CONSTRAINT "MetaDesenvolvimento_colaboradorId_fkey" FOREIGN KEY ("colaboradorId") REFERENCES "Colaborador" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ReuniaoUmAUm" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "dataHora" DATETIME NOT NULL,
    "duracaoMinutos" INTEGER NOT NULL DEFAULT 30,
    "tipo" TEXT NOT NULL DEFAULT 'Acompanhamento',
    "local" TEXT,
    "pauta" TEXT,
    "assuntos" TEXT,
    "preparacao" TEXT,
    "lembreteMinutos" INTEGER NOT NULL DEFAULT 15,
    "anotacoes" TEXT,
    "pontosPositivos" TEXT,
    "pontosMelhoria" TEXT,
    "combinados" TEXT,
    "statusAcao" TEXT NOT NULL DEFAULT 'Pendente',
    "responsavelAcao" TEXT,
    "prazoAcao" DATETIME,
    "proximaReuniao" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'Agendada',
    "gestorId" INTEGER NOT NULL,
    "colaboradorId" INTEGER NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    CONSTRAINT "ReuniaoUmAUm_gestorId_fkey" FOREIGN KEY ("gestorId") REFERENCES "Colaborador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ReuniaoUmAUm_colaboradorId_fkey" FOREIGN KEY ("colaboradorId") REFERENCES "Colaborador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_ReuniaoUmAUm" ("anotacoes", "atualizadoEm", "colaboradorId", "criadoEm", "dataHora", "duracaoMinutos", "gestorId", "id", "pauta", "status", "titulo") SELECT "anotacoes", "atualizadoEm", "colaboradorId", "criadoEm", "dataHora", "duracaoMinutos", "gestorId", "id", "pauta", "status", "titulo" FROM "ReuniaoUmAUm";
DROP TABLE "ReuniaoUmAUm";
ALTER TABLE "new_ReuniaoUmAUm" RENAME TO "ReuniaoUmAUm";
CREATE INDEX "ReuniaoUmAUm_dataHora_idx" ON "ReuniaoUmAUm"("dataHora");
CREATE INDEX "ReuniaoUmAUm_status_idx" ON "ReuniaoUmAUm"("status");
CREATE INDEX "ReuniaoUmAUm_gestorId_idx" ON "ReuniaoUmAUm"("gestorId");
CREATE INDEX "ReuniaoUmAUm_colaboradorId_idx" ON "ReuniaoUmAUm"("colaboradorId");
CREATE INDEX "ReuniaoUmAUm_statusAcao_idx" ON "ReuniaoUmAUm"("statusAcao");
CREATE INDEX "ReuniaoUmAUm_prazoAcao_idx" ON "ReuniaoUmAUm"("prazoAcao");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "MetaDesenvolvimento_colaboradorId_idx" ON "MetaDesenvolvimento"("colaboradorId");

-- CreateIndex
CREATE INDEX "MetaDesenvolvimento_status_idx" ON "MetaDesenvolvimento"("status");

-- CreateIndex
CREATE INDEX "MetaDesenvolvimento_prazo_idx" ON "MetaDesenvolvimento"("prazo");
