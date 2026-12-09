-- --------------------------------------------------------
-- Servidor:                     127.0.0.1
-- Versão do servidor:           10.4.32-MariaDB - mariadb.org binary distribution
-- OS do Servidor:               Win64
-- HeidiSQL Versão:              12.10.0.7000
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Copiando estrutura do banco de dados para TCC
CREATE DATABASE IF NOT EXISTS `TCC` /*!40100 DEFAULT CHARACTER SET utf8 COLLATE utf8_general_ci */;
USE `TCC`;

-- Copiando estrutura para tabela TCC.tblItens
CREATE TABLE IF NOT EXISTS `tblItens` (
  `idtblItens` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `strNome` varchar(50) NOT NULL,
  `intTamanho` tinyint(3) DEFAULT NULL,
  `strCodigoRastreio` varchar(255) DEFAULT NULL,
  `intQuantidade` int(11) NOT NULL,
  `datDataUltimaAlteracao` datetime DEFAULT current_timestamp(),
  `datDataCadastro` datetime DEFAULT current_timestamp(),
  `intLixeira` tinyint(1) DEFAULT NULL,
  `tblPrateleiras_idtblPrateleiras` int(10) unsigned NOT NULL,
  PRIMARY KEY (`idtblItens`,`tblPrateleiras_idtblPrateleiras`),
  UNIQUE KEY `idtblItens_UNIQUE` (`idtblItens`),
  KEY `fk_tblItens_tblPrateleiras1_idx` (`tblPrateleiras_idtblPrateleiras`),
  CONSTRAINT `fk_tblItens_tblPrateleiras1` FOREIGN KEY (`tblPrateleiras_idtblPrateleiras`) REFERENCES `tblPrateleiras` (`idtblPrateleiras`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;


-- Copiando estrutura para tabela TCC.tblOperacoes
CREATE TABLE IF NOT EXISTS `tblOperacoes` (
  `idtblOperacoes` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `tblItens_idtblItens` int(10) unsigned NOT NULL,
  `datDataCadastro` datetime DEFAULT NULL,
  `tblUsuarios_idTblUsuario` int(10) unsigned NOT NULL,
  `datDataOperacao` datetime DEFAULT NULL,
  `strCodigoEvento` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`idtblOperacoes`),
  KEY `FK__tblItens` (`tblItens_idtblItens`),
  KEY `FK__tblUsuarios` (`tblUsuarios_idTblUsuario`),
  CONSTRAINT `FK__tblItens` FOREIGN KEY (`tblItens_idtblItens`) REFERENCES `tblItens` (`idtblItens`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT `FK__tblUsuarios` FOREIGN KEY (`tblUsuarios_idTblUsuario`) REFERENCES `tblUsuarios` (`idTblUsuario`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;


-- Copiando estrutura para tabela TCC.tblOperacoes2
CREATE TABLE IF NOT EXISTS `tblOperacoes2` (
  `idtblOperacoes` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `datDataOperacao` datetime DEFAULT NULL,
  `strCodigoEvento` varchar(32) DEFAULT NULL,
  `datDataCadastro` timestamp NULL DEFAULT current_timestamp(),
  `tblItens_idtblItens` int(10) unsigned NOT NULL,
  `tblItens_tblPrateleiras_idtblPrateleiras` int(10) unsigned NOT NULL,
  `tblUsuarios_idTblUsuario` int(10) unsigned NOT NULL,
  `tblUsuarios_tblTipoUsuarios_idtblTipoUsuarios` tinyint(1) NOT NULL,
  PRIMARY KEY (`idtblOperacoes`,`tblUsuarios_idTblUsuario`,`tblUsuarios_tblTipoUsuarios_idtblTipoUsuarios`),
  UNIQUE KEY `idtblOperacoes_UNIQUE` (`idtblOperacoes`),
  KEY `fk_tblOperacoes_tblItens1_idx` (`tblItens_idtblItens`,`tblItens_tblPrateleiras_idtblPrateleiras`),
  KEY `fk_tblOperacoes_tblUsuarios1_idx` (`tblUsuarios_idTblUsuario`,`tblUsuarios_tblTipoUsuarios_idtblTipoUsuarios`),
  CONSTRAINT `fk_tblOperacoes_tblItens1` FOREIGN KEY (`tblItens_idtblItens`, `tblItens_tblPrateleiras_idtblPrateleiras`) REFERENCES `tblItens` (`idtblItens`, `tblPrateleiras_idtblPrateleiras`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT `fk_tblOperacoes_tblUsuarios1` FOREIGN KEY (`tblUsuarios_idTblUsuario`) REFERENCES `tblUsuarios` (`idTblUsuario`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;


-- Copiando estrutura para tabela TCC.tblPrateleiras
CREATE TABLE IF NOT EXISTS `tblPrateleiras` (
  `idtblPrateleiras` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `strDescricao` varchar(50) NOT NULL,
  `intQuadra` tinyint(3) unsigned NOT NULL,
  `intLote` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `datDataCadastro` datetime DEFAULT current_timestamp(),
  `intLixeira` tinyint(1) DEFAULT NULL,
  `datDataUltimaAlteracao` datetime DEFAULT NULL,
  PRIMARY KEY (`idtblPrateleiras`),
  UNIQUE KEY `idtblPrateleiras_UNIQUE` (`idtblPrateleiras`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;


-- Copiando estrutura para tabela TCC.tblTipoUsuarios
CREATE TABLE IF NOT EXISTS `tblTipoUsuarios` (
  `idtblTipoUsuarios` tinyint(1) unsigned NOT NULL AUTO_INCREMENT,
  `strDescricao` varchar(50) NOT NULL,
  PRIMARY KEY (`idtblTipoUsuarios`),
  UNIQUE KEY `idtblTipoUsuarios_UNIQUE` (`idtblTipoUsuarios`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;


-- Copiando estrutura para tabela TCC.tblUsuarios
CREATE TABLE IF NOT EXISTS `tblUsuarios` (
  `idTblUsuario` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `strNome` varchar(100) NOT NULL,
  `strEmail` varchar(100) NOT NULL,
  `strCPF` varchar(11) NOT NULL DEFAULT '',
  `strSenha` varchar(32) DEFAULT NULL,
  `datDataCadastro` datetime DEFAULT current_timestamp(),
  `datDataUltimaAltercao` datetime DEFAULT current_timestamp(),
  `intLixeira` tinyint(1) DEFAULT NULL,
  `tblTipoUsuarios_idtblTipoUsuarios` tinyint(1) unsigned NOT NULL,
  PRIMARY KEY (`idTblUsuario`),
  UNIQUE KEY `idTblUsuario_UNIQUE` (`idTblUsuario`),
  UNIQUE KEY `strCPF_UNIQUE` (`strCPF`),
  KEY `fk_tblUsuarios_tblTipoUsuarios1_idx` (`tblTipoUsuarios_idtblTipoUsuarios`),
  CONSTRAINT `fk_tblUsuarios_tblTipoUsuarios1` FOREIGN KEY (`tblTipoUsuarios_idtblTipoUsuarios`) REFERENCES `tblTipoUsuarios` (`idtblTipoUsuarios`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;



-- Dados fictícios para o primeiro acesso (admin@exemplo.com / 123456)
INSERT INTO `tblTipoUsuarios` (`idtblTipoUsuarios`, `strDescricao`) VALUES (1, 'administrador');
INSERT INTO `tblUsuarios` (`strNome`, `strEmail`, `strCPF`, `strSenha`, `intLixeira`, `tblTipoUsuarios_idtblTipoUsuarios`)
VALUES ('Administrador', 'admin@exemplo.com', '00000000000', MD5('123456'), 0, 1);

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
