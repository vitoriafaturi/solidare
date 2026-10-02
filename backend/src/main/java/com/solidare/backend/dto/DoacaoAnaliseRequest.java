package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DoacaoAnaliseRequest(
        @NotBlank @Pattern(regexp = "(?i)APROVAR|RECUSAR", message = "Decisão inválida") String decisao,
        @Size(max = 500, message = "A justificativa deve ter no máximo 500 caracteres") String justificativa
) {}
