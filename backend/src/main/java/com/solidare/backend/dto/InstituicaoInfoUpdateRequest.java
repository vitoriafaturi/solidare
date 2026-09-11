package com.solidare.backend.dto;

import java.time.LocalDate;
import java.util.List;

public record InstituicaoInfoUpdateRequest(
        String areaAtuacao,
        String descricao,
        LocalDate dataFundacao,
        String colaboradores,
        List<String> fotosComplementares
) {}
