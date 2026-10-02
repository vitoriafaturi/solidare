package com.solidare.backend.dto;

import com.solidare.backend.validation.ImagemValida;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record DoacaoCreateRequest(
        @NotNull Long campanhaId,
        @NotNull @DecimalMin(value = "1.0", message = "O valor mínimo de doação é R$ 1,00")
        @Digits(integer = 10, fraction = 2, message = "O valor da doação deve ter no máximo 10 dígitos e 2 casas decimais") BigDecimal valor,
        @NotBlank @Size(max = 30) String frequencia,
        @NotBlank(message = "Anexe o comprovante do banco") @ImagemValida String comprovanteUrl
) {}
