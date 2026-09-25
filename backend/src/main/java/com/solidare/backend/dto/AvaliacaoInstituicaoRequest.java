package com.solidare.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AvaliacaoInstituicaoRequest(
        @NotNull(message = "Selecione uma nota de 1 a 5.") @Min(1) @Max(5) Integer nota,
        @Size(max = 1000, message = "O comentario deve ter no maximo 1000 caracteres.") String comentario,
        String fotoUrl
) {}
