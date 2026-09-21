package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record AtualizacaoRequest(
        @NotNull LocalDate data,
        @NotBlank String texto,
        String imagemUrl
) {}
