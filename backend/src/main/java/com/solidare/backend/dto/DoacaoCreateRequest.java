package com.solidare.backend.dto;

import com.solidare.backend.model.FrequenciaDoacao;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record DoacaoCreateRequest(
        @NotNull Long campanhaId,
        @NotNull @DecimalMin(value = "1.0", message = "O valor minimo de doacao e R$ 1,00") BigDecimal valor,
        @NotNull FrequenciaDoacao frequencia,
        @NotBlank(message = "Anexe o comprovante do banco") String comprovanteUrl
) {}
