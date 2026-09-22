package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record VagaCreateRequest(
        @NotBlank String titulo,
        @NotBlank String categoria,
        @NotNull LocalDateTime periodoInicio,
        @NotNull LocalDateTime periodoFim,
        String cep,
        String rua,
        String numero,
        String complemento,
        String bairro,
        String cidade,
        String estado,
        @NotBlank String descricao,
        @NotBlank String requisitos,
        LocalDate inscricoesAte,
        Integer totalVagas,
        @NotEmpty List<String> imagens
) {}
