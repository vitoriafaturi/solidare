package com.solidare.backend.dto;

import java.util.List;

public record AvaliacoesInstituicaoResponse(
        Double media,
        int total,
        List<AvaliacaoInstituicaoResponse> avaliacoes
) {}
