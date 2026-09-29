package com.solidare.backend.dto;

import java.util.List;

public record AvaliacoesVoluntarioResponse(
        Double media,
        int total,
        List<AvaliacaoVoluntarioResponse> avaliacoes
) {}
