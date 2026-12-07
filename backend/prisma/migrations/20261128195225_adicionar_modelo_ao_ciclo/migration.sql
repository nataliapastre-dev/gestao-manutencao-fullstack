-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_CicloAvaliacao" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "dataInicio" DATETIME NOT NULL,
    "dataFim" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Planejado',
    "criadorId" INTEGER,
    "modeloId" INTEGER,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    CONSTRAINT "CicloAvaliacao_criadorId_fkey" FOREIGN KEY ("criadorId") REFERENCES "Colaborador" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "CicloAvaliacao_modeloId_fkey" FOREIGN KEY ("modeloId") REFERENCES "ModeloAvaliacao" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_CicloAvaliacao" ("atualizadoEm", "criadoEm", "criadorId", "dataFim", "dataInicio", "descricao", "id", "nome", "status") SELECT "atualizadoEm", "criadoEm", "criadorId", "dataFim", "dataInicio", "descricao", "id", "nome", "status" FROM "CicloAvaliacao";
DROP TABLE "CicloAvaliacao";
ALTER TABLE "new_CicloAvaliacao" RENAME TO "CicloAvaliacao";
CREATE INDEX "CicloAvaliacao_modeloId_idx" ON "CicloAvaliacao"("modeloId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "Avaliacao_avaliadorId_idx" ON "Avaliacao"("avaliadorId");

-- CreateIndex
CREATE INDEX "Avaliacao_modeloId_idx" ON "Avaliacao"("modeloId");
