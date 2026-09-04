package com.solidare.backend.dto;

import java.time.LocalDate;

public record InstituicaoInfoUpdateRequest(
        String descricao,
        LocalDate dataFundacao,
        String colaboradores,
        String fotoCapaUrl
) {}
