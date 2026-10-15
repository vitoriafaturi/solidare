-- Baseline do esquema (gerado do banco local em producao-equivalente). Bancos existentes usam baseline-on-migrate.
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE `atualizacoes_campanha` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `data` date NOT NULL,
  `imagem_url` longtext,
  `texto` varchar(1000) NOT NULL,
  `campanha_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKtp6yetd7wdmfn3uub49k1fmgq` (`campanha_id`),
  CONSTRAINT `FKtp6yetd7wdmfn3uub49k1fmgq` FOREIGN KEY (`campanha_id`) REFERENCES `campanhas` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `avaliacoes_inscricao` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `autor_tipo` varchar(20) NOT NULL,
  `comentario` varchar(1000) DEFAULT NULL,
  `criada_em` datetime(6) NOT NULL,
  `foto_url` longtext,
  `nota` int NOT NULL,
  `inscricao_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKr6qxsys5y2yfvr199bh1yhkqw` (`inscricao_id`,`autor_tipo`),
  CONSTRAINT `FKm34fe2nc6e2m98m5fw8vk8cm3` FOREIGN KEY (`inscricao_id`) REFERENCES `inscricoes` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `avaliacoes_instituicao` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `comentario` varchar(1000) DEFAULT NULL,
  `criada_em` datetime(6) NOT NULL,
  `foto_url` longtext,
  `nota` int NOT NULL,
  `autor_id` bigint NOT NULL,
  `ong_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK7c6f5pt9wm96sy1hl025mnsvo` (`ong_id`,`autor_id`),
  KEY `FKto0bqm1qcwgna6707l0njia6a` (`autor_id`),
  CONSTRAINT `FK26oto7ujhv3xuirnqv4uxh6uj` FOREIGN KEY (`ong_id`) REFERENCES `ongs` (`usuario_id`),
  CONSTRAINT `FKto0bqm1qcwgna6707l0njia6a` FOREIGN KEY (`autor_id`) REFERENCES `doadores` (`usuario_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `campanhas` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `codigo` varchar(12) DEFAULT NULL,
  `criada_em` datetime(6) NOT NULL,
  `descricao` varchar(4000) NOT NULL,
  `encerrada_em` date DEFAULT NULL,
  `imagem_url` longtext,
  `meta_valor` decimal(12,2) NOT NULL,
  `prazo` date DEFAULT NULL,
  `qr_code_pix_url` longtext,
  `titulo` varchar(180) NOT NULL,
  `valor_arrecadado` decimal(12,2) NOT NULL,
  `categoria_id` int NOT NULL,
  `ong_id` bigint NOT NULL,
  `status_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKrffq1pafrc4e3q9al27n9ri21` (`codigo`),
  KEY `FKtmlv8l3ese1tja6nrugsust94` (`categoria_id`),
  KEY `FK554acsferffyvl8w4qv2f6gkw` (`ong_id`),
  KEY `FKg4t2vm4k2yf3d2mv3481tc6cv` (`status_id`),
  CONSTRAINT `FK554acsferffyvl8w4qv2f6gkw` FOREIGN KEY (`ong_id`) REFERENCES `ongs` (`usuario_id`),
  CONSTRAINT `FKg4t2vm4k2yf3d2mv3481tc6cv` FOREIGN KEY (`status_id`) REFERENCES `status_campanha` (`id`),
  CONSTRAINT `FKtmlv8l3ese1tja6nrugsust94` FOREIGN KEY (`categoria_id`) REFERENCES `categorias_campanha` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `categorias_campanha` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(60) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKkl0mwf8uq2oktu18dgjw5sbly` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `categorias_vaga` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(60) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKpuyg6w1q3ahi9o0h7vw03rgk7` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `conversas` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `criada_em` datetime(6) NOT NULL,
  `doador_apagou_em` datetime(6) DEFAULT NULL,
  `doador_leu_em` datetime(6) DEFAULT NULL,
  `ong_apagou_em` datetime(6) DEFAULT NULL,
  `ong_leu_em` datetime(6) DEFAULT NULL,
  `doador_id` bigint NOT NULL,
  `ong_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKmiwm46qt7e9bm4nssxgkq82xq` (`doador_id`,`ong_id`),
  KEY `FKnefp4xvq8wpse3oey7g6bug2p` (`ong_id`),
  CONSTRAINT `FKlfxvrrpodpor6bjh34r1kr4ou` FOREIGN KEY (`doador_id`) REFERENCES `doadores` (`usuario_id`),
  CONSTRAINT `FKnefp4xvq8wpse3oey7g6bug2p` FOREIGN KEY (`ong_id`) REFERENCES `ongs` (`usuario_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `doacoes` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `analisada_em` datetime(6) DEFAULT NULL,
  `comprovante_url` longtext,
  `criada_em` datetime(6) NOT NULL,
  `justificativa_recusa` varchar(500) DEFAULT NULL,
  `valor` decimal(12,2) NOT NULL,
  `verificacao_ia_motivo` varchar(300) DEFAULT NULL,
  `verificacao_ia_status` varchar(20) DEFAULT NULL,
  `campanha_id` bigint NOT NULL,
  `doador_id` bigint NOT NULL,
  `status_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKryndrjavau2l0mied5wuwi9yw` (`campanha_id`),
  KEY `FK2vh0oo7oy62v56rmlaec128v` (`doador_id`),
  KEY `FKit0o64u2m3otle8y8mcmj7o9r` (`status_id`),
  CONSTRAINT `FK2vh0oo7oy62v56rmlaec128v` FOREIGN KEY (`doador_id`) REFERENCES `doadores` (`usuario_id`),
  CONSTRAINT `FKit0o64u2m3otle8y8mcmj7o9r` FOREIGN KEY (`status_id`) REFERENCES `status_doacao` (`id`),
  CONSTRAINT `FKryndrjavau2l0mied5wuwi9yw` FOREIGN KEY (`campanha_id`) REFERENCES `campanhas` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `doadores` (
  `usuario_id` bigint NOT NULL,
  `cpf` varchar(14) NOT NULL,
  PRIMARY KEY (`usuario_id`),
  UNIQUE KEY `UKc3sgi4gniwect88bl805y03pf` (`cpf`),
  CONSTRAINT `FKnfxdukdxqsk3vo0j3lirgb51v` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `documentos_prestacao_contas` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `data` date NOT NULL,
  `descricao` varchar(255) NOT NULL,
  `imagem_url` longtext,
  `valor` decimal(12,2) NOT NULL,
  `campanha_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK1qbqk8t4j3yjmf3stqvisf0nu` (`campanha_id`),
  CONSTRAINT `FK1qbqk8t4j3yjmf3stqvisf0nu` FOREIGN KEY (`campanha_id`) REFERENCES `campanhas` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `estados` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(50) NOT NULL,
  `sigla` varchar(2) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKgpr62p4hyhwuukt28h0vvaa4m` (`nome`),
  UNIQUE KEY `UKhp1wn5hlrqnflx53bef0ughdt` (`sigla`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `imagens_vaga` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `url` longtext NOT NULL,
  `vaga_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK453ke34ago6885cfnuuj02i3p` (`vaga_id`),
  CONSTRAINT `FK453ke34ago6885cfnuuj02i3p` FOREIGN KEY (`vaga_id`) REFERENCES `vagas_voluntariado` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `inscricoes` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `criada_em` datetime(6) NOT NULL,
  `horario_fim` datetime(6) DEFAULT NULL,
  `horario_inicio` datetime(6) DEFAULT NULL,
  `motivo_recusa` varchar(1000) DEFAULT NULL,
  `observacoes` varchar(1000) DEFAULT NULL,
  `status_id` int NOT NULL,
  `vaga_id` bigint NOT NULL,
  `voluntario_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKte5kas87afuvcvcx7m11spaev` (`voluntario_id`,`vaga_id`),
  KEY `FKdq4cegjmi3jei287sg099w77e` (`status_id`),
  KEY `FKor2e6hkpo1wx5n3a7tsr9emd9` (`vaga_id`),
  CONSTRAINT `FK1nmgs9xb0vkyqwp7hkxguikay` FOREIGN KEY (`voluntario_id`) REFERENCES `doadores` (`usuario_id`),
  CONSTRAINT `FKdq4cegjmi3jei287sg099w77e` FOREIGN KEY (`status_id`) REFERENCES `status_inscricao` (`id`),
  CONSTRAINT `FKor2e6hkpo1wx5n3a7tsr9emd9` FOREIGN KEY (`vaga_id`) REFERENCES `vagas_voluntariado` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `mensagens` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `enviada_em` datetime(6) NOT NULL,
  `imagem_url` longtext,
  `texto` varchar(2000) DEFAULT NULL,
  `autor_id` bigint NOT NULL,
  `conversa_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKt5m12ws7n9ukylispn5pc69a3` (`autor_id`),
  KEY `FK1ux8isua64el2b7mt76sgd6je` (`conversa_id`),
  CONSTRAINT `FK1ux8isua64el2b7mt76sgd6je` FOREIGN KEY (`conversa_id`) REFERENCES `conversas` (`id`),
  CONSTRAINT `FKt5m12ws7n9ukylispn5pc69a3` FOREIGN KEY (`autor_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `notificacoes` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `campanha_codigo` varchar(12) DEFAULT NULL,
  `categoria` varchar(20) NOT NULL,
  `criada_em` datetime(6) NOT NULL,
  `lida` bit(1) NOT NULL,
  `mensagem` varchar(500) NOT NULL,
  `oculta` tinyint(1) NOT NULL DEFAULT '0',
  `referencia_id` bigint DEFAULT NULL,
  `tipo` varchar(40) NOT NULL,
  `vaga_codigo` varchar(12) DEFAULT NULL,
  `usuario_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notificacao_usuario` (`usuario_id`,`categoria`),
  CONSTRAINT `FK3jcnk0ggmxklk5sjxm2plk5ml` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `ongs` (
  `usuario_id` bigint NOT NULL,
  `area_atuacao` varchar(300) DEFAULT NULL,
  `cnpj` varchar(18) NOT NULL,
  `codigo` varchar(12) DEFAULT NULL,
  `colaboradores` varchar(1000) DEFAULT NULL,
  `data_fundacao` date DEFAULT NULL,
  `facebook` varchar(200) DEFAULT NULL,
  `fotos_complementares` longtext,
  `instagram` varchar(200) DEFAULT NULL,
  `responsavel_cpf` varchar(14) NOT NULL,
  `responsavel_nome` varchar(150) NOT NULL,
  PRIMARY KEY (`usuario_id`),
  UNIQUE KEY `UKaymt3wilyn9x8376top4w03t` (`cnpj`),
  UNIQUE KEY `UKrxa985n6fwgbqx4x3uuj55nj8` (`codigo`),
  CONSTRAINT `FKaf0k0r3r6aw3dy67uxwtorr5g` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `status_campanha` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKdo5guy305mjor1y3029l0dywr` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `status_doacao` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKgp1dupsbtb3j8yx1jws2t6prs` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `status_inscricao` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKmvh9nqc7w4fj3uvyntdyf885v` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `tipos_usuario` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKl351wckfak2e50drulf9rn5ru` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `usuarios` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bairro` varchar(255) DEFAULT NULL,
  `celular` varchar(20) DEFAULT NULL,
  `cep` varchar(255) DEFAULT NULL,
  `cidade` varchar(255) DEFAULT NULL,
  `complemento` varchar(255) DEFAULT NULL,
  `criado_em` datetime(6) NOT NULL,
  `descricao` varchar(2000) DEFAULT NULL,
  `email` varchar(180) NOT NULL,
  `endereco` varchar(255) DEFAULT NULL,
  `foto_url` longtext,
  `nome` varchar(150) NOT NULL,
  `numero` varchar(255) DEFAULT NULL,
  `pergunta_seguranca` varchar(200) DEFAULT NULL,
  `resposta_seguranca_hash` varchar(255) DEFAULT NULL,
  `senha_hash` varchar(255) NOT NULL,
  `verificado` bit(1) NOT NULL,
  `estado_id` int DEFAULT NULL,
  `tipo_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKkfsp0s1tflm1cwlj8idhqsad0` (`email`),
  KEY `FKs06sbk9osq15ksdubyt45s1ix` (`estado_id`),
  KEY `FK3jvhdw90orqc9lrrrig14y295` (`tipo_id`),
  CONSTRAINT `FK3jvhdw90orqc9lrrrig14y295` FOREIGN KEY (`tipo_id`) REFERENCES `tipos_usuario` (`id`),
  CONSTRAINT `FKs06sbk9osq15ksdubyt45s1ix` FOREIGN KEY (`estado_id`) REFERENCES `estados` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `vagas_voluntariado` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bairro` varchar(255) DEFAULT NULL,
  `cep` varchar(255) DEFAULT NULL,
  `cidade` varchar(255) DEFAULT NULL,
  `codigo` varchar(12) DEFAULT NULL,
  `complemento` varchar(255) DEFAULT NULL,
  `descricao` varchar(2000) DEFAULT NULL,
  `numero` varchar(255) DEFAULT NULL,
  `periodo_fim` datetime(6) DEFAULT NULL,
  `periodo_inicio` datetime(6) DEFAULT NULL,
  `requisitos` varchar(500) DEFAULT NULL,
  `rua` varchar(255) DEFAULT NULL,
  `titulo` varchar(180) NOT NULL,
  `total_vagas` int NOT NULL,
  `categoria_id` int NOT NULL,
  `estado_id` int DEFAULT NULL,
  `ong_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK5ratedebjcxjbk3c7tsc6rkyj` (`codigo`),
  KEY `FKjvtahtj4916xlrpspe7f7pul8` (`categoria_id`),
  KEY `FKkbdccjkn6hqhr1de6m6pg9o91` (`estado_id`),
  KEY `FK2oi47gqil3bv3te1ohj8aoprp` (`ong_id`),
  CONSTRAINT `FK2oi47gqil3bv3te1ohj8aoprp` FOREIGN KEY (`ong_id`) REFERENCES `ongs` (`usuario_id`),
  CONSTRAINT `FKjvtahtj4916xlrpspe7f7pul8` FOREIGN KEY (`categoria_id`) REFERENCES `categorias_vaga` (`id`),
  CONSTRAINT `FKkbdccjkn6hqhr1de6m6pg9o91` FOREIGN KEY (`estado_id`) REFERENCES `estados` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

SET FOREIGN_KEY_CHECKS=1;
