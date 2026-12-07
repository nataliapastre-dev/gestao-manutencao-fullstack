/*
  Warnings:

  - You are about to drop the column `cargoGestor` on the `Colaborador` table. All the data in the column will be lost.
  - You are about to drop the column `gestor` on the `Colaborador` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Colaborador" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "cargo" TEXT NOT NULL,
    "nivel" TEXT,
    "email" TEXT,
    "setor" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Ativo',
    "gestorId" INTEGER,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    CONSTRAINT "Colaborador_gestorId_fkey" FOREIGN KEY ("gestorId") REFERENCES "Colaborador" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Colaborador" ("atualizadoEm", "cargo", "criadoEm", "email", "id", "nivel", "nome", "setor", "status") SELECT "atualizadoEm", "cargo", "criadoEm", "email", "id", "nivel", "nome", "setor", "status" FROM "Colaborador";
DROP TABLE "Colaborador";
ALTER TABLE "new_Colaborador" RENAME TO "Colaborador";
CREATE UNIQUE INDEX "Colaborador_email_key" ON "Colaborador"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
