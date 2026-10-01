package com.solidare.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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
        @Min(value = 1, message = "A vaga deve ter ao menos 1 voluntário")
        @Max(value = 1000, message = "A vaga pode ter no máximo 1000 voluntários") Integer totalVagas,
        @NotEmpty List<String> imagens
) {}
