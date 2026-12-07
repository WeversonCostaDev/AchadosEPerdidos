USE achados_perdidos;

ALTER TABLE usuarios
  ADD COLUMN nome      VARCHAR(50) NULL,
  ADD COLUMN sobrenome VARCHAR(50) NULL,
  ADD COLUMN telefone  VARCHAR(20) NULL;