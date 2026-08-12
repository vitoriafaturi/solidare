package com.solidare.backend.dto;

import com.solidare.backend.model.ModalidadeVaga;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record VagaCreateRequest(
        @NotBlank String titulo,
        @NotBlank String categoria,
        @NotNull ModalidadeVaga modalidade,
        @NotBlank String horario,
        String local,
        String descricao
) {}
