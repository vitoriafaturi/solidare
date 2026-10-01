package com.solidare.backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CampanhaCreateRequest(
        @NotBlank String titulo,
        @NotBlank String descricao,
        @NotBlank String categoria,
        @NotNull @DecimalMin(value = "1.0", message = "A meta deve ser maior que zero")
        @Digits(integer = 10, fraction = 2, message = "A meta deve ter no máximo 10 dígitos e 2 casas decimais") BigDecimal metaValor,
        String imagemUrl,
        @NotBlank(message = "Anexe o QR Code Pix da instituição") String qrCodePixUrl,
        LocalDate prazo
) {}
