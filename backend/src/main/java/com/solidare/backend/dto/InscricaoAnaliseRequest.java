package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record InscricaoAnaliseRequest(
        @NotBlank @Pattern(regexp = "(?i)APROVAR|RECUSAR", message = "Decisão inválida") String decisao,
        @Size(max = 1000, message = "O motivo deve ter no máximo 1000 caracteres") String motivo
) {}
