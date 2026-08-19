package com.solidare.backend.dto;

import com.solidare.backend.model.ModalidadeVaga;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record VagaCreateRequest(
        @NotBlank String titulo,
        @NotBlank String categoria,
        @NotNull ModalidadeVaga modalidade,
        @NotBlank String horario,
        @NotNull LocalDateTime periodoInicio,
        @NotNull LocalDateTime periodoFim,
        String cep,
        String rua,
        String numero,
        String complemento,
        String bairro,
        String cidade,
        String estado,
        String descricao,
        String requisitos,
        LocalDate inscricoesAte,
        Integer totalVagas,
        List<String> imagens
) {}
