package com.solidare.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record InscricaoCreateRequest(
        @NotNull LocalDateTime horarioInicio,
        @NotNull LocalDateTime horarioFim,
        @Size(max = 1000, message = "As observações devem ter no máximo 1000 caracteres") String observacoes
) {}
