package com.solidare.backend.dto;

import java.math.BigDecimal;

public record EstatisticasPublicasResponse(
        long campanhasAtivas,
        BigDecimal totalArrecadado,
        long totalOngs,
        long totalVagasVoluntariado
) {}
