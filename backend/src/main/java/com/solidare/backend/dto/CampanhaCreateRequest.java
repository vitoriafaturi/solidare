package com.solidare.backend.dto;

import com.solidare.backend.validation.ImagemValida;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CampanhaCreateRequest(
        @NotBlank @Size(max = 180, message = "O título deve ter no máximo 180 caracteres") String titulo,
        @NotBlank @Size(max = 4000, message = "A descrição deve ter no máximo 4000 caracteres") String descricao,
        @NotBlank @Size(max = 100) String categoria,
        @NotNull @DecimalMin(value = "1.0", message = "A meta deve ser maior que zero")
        @Digits(integer = 10, fraction = 2, message = "A meta deve ter no máximo 10 dígitos e 2 casas decimais") BigDecimal metaValor,
        @ImagemValida String imagemUrl,
        @NotBlank(message = "Anexe o QR Code Pix da instituição") @ImagemValida String qrCodePixUrl,
        LocalDate prazo
) {}
