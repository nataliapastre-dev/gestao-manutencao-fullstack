-- CreateTable
CREATE TABLE "Equipe" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Ativa',
    "coordenadorId" INTEGER,
    "supervisorId" INTEGER,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    CONSTRAINT "Equipe_coordenadorId_fkey" FOREIGN KEY ("coordenadorId") REFERENCES "Colaborador" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Equipe_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "Colaborador" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MembroEquipe" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "equipeId" INTEGER NOT NULL,
    "colaboradorId" INTEGER NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MembroEquipe_equipeId_fkey" FOREIGN KEY ("equipeId") REFERENCES "Equipe" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MembroEquipe_colaboradorId_fkey" FOREIGN KEY ("colaboradorId") REFERENCES "Colaborador" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Equipe_coordenadorId_idx" ON "Equipe"("coordenadorId");

-- CreateIndex
CREATE INDEX "Equipe_supervisorId_idx" ON "Equipe"("supervisorId");

-- CreateIndex
CREATE INDEX "MembroEquipe_colaboradorId_idx" ON "MembroEquipe"("colaboradorId");

-- CreateIndex
CREATE UNIQUE INDEX "MembroEquipe_equipeId_colaboradorId_key" ON "MembroEquipe"("equipeId", "colaboradorId");
