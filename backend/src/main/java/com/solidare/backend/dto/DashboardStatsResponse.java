package com.solidare.backend.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DashboardStatsResponse(
        BigDecimal totalArrecadado,
        long doadoresAtivos,
        long campanhasAtivas,
        long campanhasEncerradas,
        long vagasEncerradas,
        long vagasAtivas,
        List<BigDecimal> arrecadacaoMensal,
        List<String> mesesLabel,
        Map<String, Double> doacoesPorCategoria,
        List<DoacaoResponse> doacoesRecentes,
        Double variacaoMensal,
        long doadoresRecorrentes,
        List<Long> doacoesPorMes,
        Map<String, Long> doacoesPorStatus,
        Map<String, Long> campanhasPorStatus,
        List<CampanhaDesempenho> topCampanhas,
        long vagasPublicadas,
        long totalInscricoes,
        Map<String, Long> inscricoesPorStatus,
        List<InscricaoRecente> inscricoesRecentes
) {
    public record InscricaoRecente(
            Long id,
            String voluntarioNome,
            String vagaTitulo,
            java.time.LocalDateTime horarioInicio,
            java.time.LocalDateTime criadaEm,
            String status
    ) {}

    public record CampanhaDesempenho(
            String codigo,
            String titulo,
            BigDecimal arrecadado,
            BigDecimal meta,
            double percentualMeta,
            long doacoes
    ) {}
}
