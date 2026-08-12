package com.solidare.backend.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record DashboardStatsResponse(
        BigDecimal totalArrecadado,
        long doadoresAtivos,
        long campanhasAtivas,
        double taxaConversao,
        List<BigDecimal> arrecadacaoMensal,
        List<String> mesesLabel,
        Map<String, Double> doacoesPorCategoria,
        List<DoacaoResponse> doacoesRecentes
) {}
