-- Notificacoes "limpas" ficam ocultas (e nao sao apagadas) para as rotinas por prazo nao as recriarem.
-- Idempotente: bancos baselinados em V1 podem ja ter a coluna/indice (o V1 reflete o banco local).

SET @existe := (SELECT COUNT(*) FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notificacoes' AND COLUMN_NAME = 'oculta');
SET @sql := IF(@existe = 0,
               'ALTER TABLE notificacoes ADD COLUMN oculta tinyint(1) NOT NULL DEFAULT 0',
               'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- CNPJ unico por instituicao.
SET @existe := (SELECT COUNT(*) FROM information_schema.STATISTICS
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ongs' AND COLUMN_NAME = 'cnpj' AND NON_UNIQUE = 0);
SET @sql := IF(@existe = 0,
               'ALTER TABLE ongs ADD CONSTRAINT uk_ongs_cnpj UNIQUE (cnpj)',
               'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
