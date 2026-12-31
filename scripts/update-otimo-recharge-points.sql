-- ============================================================================
-- Script de atualização e inserção dos pontos de recarga do Cartão ÓTIMO em Sabará
-- Banco de dados alvo: bus_system (MySQL 8+/9+)
-- Escopo: APENAS tabela `recharge_points` com `company_id = 4` (ÓTIMO / Metropolitano)
-- Comportamento: Idempotente e compatível com SQL_SAFE_UPDATES = 1.
--   - Atualiza o ponto se já existir para company_id = 4.
--   - Insere o ponto caso ainda não exista para company_id = 4.
--   - Preserva outros pontos existentes de company_id = 4 (ex: recarga online/app).
--
-- Fontes consultadas (divulgação oficial ÓTIMO/Prefeitura de Sabará + Google):
--   1. Drogaria Lucena: Rua Luís Cassiano, 80 - Centro, Sabará - MG, 34505-010
--      (otimoonline.com.br: parceiro comercial, venda de cartão e autoatendimento,
--       dinheiro/débito/crédito, seg a dom 07h-23h, tel (31) 3649-1800 / (31) 3672-1244)
--   2. Vianel: Rua Dois, 12 - Borba Gato, Sabará - MG, 34730-110
--      (otimoonline.com.br: POS PC Borba Gato - Garagem Linha 4900, dinheiro,
--       seg a sex 06h-20h, sáb e dom 06h-12h, tel (31) 99833-4531)
--   3. Drogaria Avante: Rua Comendador Viana, 372 - Centro, Sabará - MG, 34505-340
--      (avantefarma.com.br / fachada 3679-4800: Unidade Centro, seg a sex 07h-21h30,
--       sáb e dom 08h-20h, tel (31) 3679-4800 / (31) 3679-4820)
-- ============================================================================

USE `bus_system`;
SET NAMES utf8mb4;

START TRANSACTION;

-- ----------------------------------------------------------------------------
-- 1. Drogaria Lucena (Centro)
-- ----------------------------------------------------------------------------
SET @otimo_lucena_id = (
  SELECT `recharge_point_id`
  FROM `recharge_points`
  WHERE `company_id` = 4
    AND (
      LOWER(`point_name`) LIKE '%lucena%'
      OR LOWER(`address`) LIKE '%cassiano%'
    )
  ORDER BY `recharge_point_id` ASC
  LIMIT 1
);

UPDATE `recharge_points`
SET
  `point_name` = 'Drogaria Lucena',
  `address` = 'Rua Luís Cassiano, 80 - Centro, Sabará - MG, 34505-010',
  `link_google_maps` = 'https://www.google.com/maps/search/?api=1&query=Drogaria+Lucena,+Rua+Luis+Cassiano,+80,+Centro,+Sabara+-+MG',
  `observations` = 'Parceiro comercial oficial ÓTIMO (venda de cartão e máquina de autoatendimento). Pagamento em dinheiro, débito e crédito. Atendimento de segunda a domingo, das 07h às 23h. Telefone: (31) 3649-1800 / (31) 3672-1244.'
WHERE `recharge_point_id` = @otimo_lucena_id;

INSERT INTO `recharge_points` (`company_id`, `point_name`, `address`, `link_google_maps`, `observations`)
SELECT
  4,
  'Drogaria Lucena',
  'Rua Luís Cassiano, 80 - Centro, Sabará - MG, 34505-010',
  'https://www.google.com/maps/search/?api=1&query=Drogaria+Lucena,+Rua+Luis+Cassiano,+80,+Centro,+Sabara+-+MG',
  'Parceiro comercial oficial ÓTIMO (venda de cartão e máquina de autoatendimento). Pagamento em dinheiro, débito e crédito. Atendimento de segunda a domingo, das 07h às 23h. Telefone: (31) 3649-1800 / (31) 3672-1244.'
WHERE @otimo_lucena_id IS NULL;

-- ----------------------------------------------------------------------------
-- 2. Vianel (POS PC Borba Gato - Garagem / Ponto Final Linha 4900)
-- ----------------------------------------------------------------------------
SET @otimo_vianel_id = (
  SELECT `recharge_point_id`
  FROM `recharge_points`
  WHERE `company_id` = 4
    AND (
      LOWER(`point_name`) LIKE '%vianel%'
      OR LOWER(`point_name`) LIKE '%borba gato%'
      OR LOWER(`address`) LIKE '%borba gato%'
    )
  ORDER BY `recharge_point_id` ASC
  LIMIT 1
);

UPDATE `recharge_points`
SET
  `point_name` = 'Vianel',
  `address` = 'Rua Dois, 12 - Borba Gato, Sabará - MG, 34730-110',
  `link_google_maps` = 'https://www.google.com/maps/search/?api=1&query=Vianel+Transportes,+Rua+Dois,+12,+Borba+Gato,+Sabara+-+MG',
  `observations` = 'Ponto oficial de venda e recarga ÓTIMO (POS PC Borba Gato - Garagem / Ponto Final da linha 4900). Pagamento em dinheiro. Atendimento de segunda a sexta-feira, das 06h às 20h; sábados e domingos, das 06h às 12h. Telefone: (31) 99833-4531.'
WHERE `recharge_point_id` = @otimo_vianel_id;

INSERT INTO `recharge_points` (`company_id`, `point_name`, `address`, `link_google_maps`, `observations`)
SELECT
  4,
  'Vianel',
  'Rua Dois, 12 - Borba Gato, Sabará - MG, 34730-110',
  'https://www.google.com/maps/search/?api=1&query=Vianel+Transportes,+Rua+Dois,+12,+Borba+Gato,+Sabara+-+MG',
  'Ponto oficial de venda e recarga ÓTIMO (POS PC Borba Gato - Garagem / Ponto Final da linha 4900). Pagamento em dinheiro. Atendimento de segunda a sexta-feira, das 06h às 20h; sábados e domingos, das 06h às 12h. Telefone: (31) 99833-4531.'
WHERE @otimo_vianel_id IS NULL;

-- ----------------------------------------------------------------------------
-- 3. Drogaria Avante (Avante Farma - Unidade Centro)
-- ----------------------------------------------------------------------------
SET @otimo_avante_id = (
  SELECT `recharge_point_id`
  FROM `recharge_points`
  WHERE `company_id` = 4
    AND (
      LOWER(`point_name`) LIKE '%avante%'
      OR (
        LOWER(`address`) LIKE '%comendador vian%'
        AND LOWER(`address`) LIKE '%372%'
      )
    )
  ORDER BY `recharge_point_id` ASC
  LIMIT 1
);

UPDATE `recharge_points`
SET
  `point_name` = 'Drogaria Avante',
  `address` = 'Rua Comendador Viana, 372 - Centro, Sabará - MG, 34505-340',
  `link_google_maps` = 'https://www.google.com/maps/search/?api=1&query=Drogaria+Avante,+Rua+Comendador+Viana,+372,+Centro,+Sabara+-+MG',
  `observations` = 'Ponto oficial de recarga do Cartão ÓTIMO (Avante Farma - Unidade Centro). Atendimento de segunda a sexta-feira, das 07h às 21h30; sábados e domingos, das 08h às 20h. Telefone: (31) 3679-4800 / (31) 3679-4820. Consulte formas de pagamento no local.'
WHERE `recharge_point_id` = @otimo_avante_id;

INSERT INTO `recharge_points` (`company_id`, `point_name`, `address`, `link_google_maps`, `observations`)
SELECT
  4,
  'Drogaria Avante',
  'Rua Comendador Viana, 372 - Centro, Sabará - MG, 34505-340',
  'https://www.google.com/maps/search/?api=1&query=Drogaria+Avante,+Rua+Comendador+Viana,+372,+Centro,+Sabara+-+MG',
  'Ponto oficial de recarga do Cartão ÓTIMO (Avante Farma - Unidade Centro). Atendimento de segunda a sexta-feira, das 07h às 21h30; sábados e domingos, das 08h às 20h. Telefone: (31) 3679-4800 / (31) 3679-4820. Consulte formas de pagamento no local.'
WHERE @otimo_avante_id IS NULL;

COMMIT;

-- ----------------------------------------------------------------------------
-- 4. Conferência dos pontos de recarga cadastrados para o ÓTIMO (company_id = 4)
-- ----------------------------------------------------------------------------
SELECT `recharge_point_id`, `company_id`, `point_name`, `address`, `link_google_maps`, `observations`
FROM `recharge_points`
WHERE `company_id` = 4
ORDER BY `point_name`, `address`;

-- ----------------------------------------------------------------------------
-- 5. (Opcional) Remoção de pontos físicos antigos de Sabará para company_id = 4
--    Execute apenas após conferir o SELECT acima e confirmar que o ponto não
--    opera mais (ex: antigo Posto Sabará / Loja do Nicolau na Rua Comendador Viana, 271).
-- ----------------------------------------------------------------------------
-- DELETE FROM `recharge_points`
-- WHERE `company_id` = 4
--   AND `recharge_point_id` IN (/* informar IDs a remover */);
