/*
  Warnings:

  - Added the required column `atualizadoEm` to the `CriterioAvaliacao` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "OpcaoResposta" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rotulo" TEXT NOT NULL,
    "valor" REAL,
    "descricao" TEXT,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "criterioId" INTEGER NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    CONSTRAINT "OpcaoResposta_criterioId_fkey" FOREIGN KEY ("criterioId") REFERENCES "CriterioAvaliacao" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_CriterioAvaliacao" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "tipoResposta" TEXT NOT NULL DEFAULT 'Escala',
    "obrigatorio" BOOLEAN NOT NULL DEFAULT true,
    "peso" REAL NOT NULL DEFAULT 1,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "modeloId" INTEGER NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    CONSTRAINT "CriterioAvaliacao_modeloId_fkey" FOREIGN KEY ("modeloId") REFERENCES "ModeloAvaliacao" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_CriterioAvaliacao" ("criadoEm", "descricao", "id", "modeloId", "nome", "ordem", "peso") SELECT "criadoEm", "descricao", "id", "modeloId", "nome", "ordem", "peso" FROM "CriterioAvaliacao";
DROP TABLE "CriterioAvaliacao";
ALTER TABLE "new_CriterioAvaliacao" RENAME TO "CriterioAvaliacao";
CREATE TABLE "new_ModeloAvaliacao" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "tipo" TEXT NOT NULL DEFAULT 'Desempenho',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL
);
INSERT INTO "new_ModeloAvaliacao" ("ativo", "atualizadoEm", "criadoEm", "descricao", "id", "nome") SELECT "ativo", "atualizadoEm", "criadoEm", "descricao", "id", "nome" FROM "ModeloAvaliacao";
DROP TABLE "ModeloAvaliacao";
ALTER TABLE "new_ModeloAvaliacao" RENAME TO "ModeloAvaliacao";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
