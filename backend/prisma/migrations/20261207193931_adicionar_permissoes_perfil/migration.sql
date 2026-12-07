-- CreateTable
CREATE TABLE "PermissaoPerfil" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "perfil" TEXT NOT NULL,
    "modulo" TEXT NOT NULL,
    "habilitado" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "PermissaoPerfil_perfil_idx" ON "PermissaoPerfil"("perfil");

-- CreateIndex
CREATE INDEX "PermissaoPerfil_modulo_idx" ON "PermissaoPerfil"("modulo");

-- CreateIndex
CREATE UNIQUE INDEX "PermissaoPerfil_perfil_modulo_key" ON "PermissaoPerfil"("perfil", "modulo");
