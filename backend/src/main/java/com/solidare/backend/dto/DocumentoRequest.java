package com.solidare.backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DocumentoRequest(
        @NotBlank String descricao,
        @NotNull @DecimalMin(value = "0.01", message = "O valor do documento deve ser maior que zero")
        @Digits(integer = 10, fraction = 2, message = "O valor do documento deve ter no máximo 10 dígitos e 2 casas decimais") BigDecimal valor,
        @NotNull LocalDate data,
        String imagemUrl
) {}
