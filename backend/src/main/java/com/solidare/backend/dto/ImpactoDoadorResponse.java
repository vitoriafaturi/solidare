package com.solidare.backend.dto;

import java.math.BigDecimal;

public record ImpactoDoadorResponse(
        BigDecimal totalDoado,
        long campanhasApoiadas,
        long voluntariadosConcluidos
) {}
