package com.solidare.backend.dto;

import java.time.LocalDate;

public record InstituicaoInfoUpdateRequest(
        String areaAtuacao,
        String descricao,
        LocalDate dataFundacao,
        String colaboradores,
        String fotoCapaUrl
) {}
