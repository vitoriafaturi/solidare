package com.solidare.backend.dto;

import com.solidare.backend.validation.ImagemValida;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record VagaCreateRequest(
        @NotBlank @Size(max = 180, message = "O título deve ter no máximo 180 caracteres") String titulo,
        @NotBlank @Size(max = 100) String categoria,
        @NotNull LocalDateTime periodoInicio,
        @NotNull LocalDateTime periodoFim,
        @Size(max = 10, message = "CEP inválido") String cep,
        @Size(max = 255) String rua,
        @Size(max = 20) String numero,
        @Size(max = 255) String complemento,
        @Size(max = 255) String bairro,
        @Size(max = 255) String cidade,
        @Size(max = 2) String estado,
        @NotBlank @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres") String descricao,
        @NotBlank @Size(max = 500, message = "Os requisitos devem ter no máximo 500 caracteres") String requisitos,
        LocalDate inscricoesAte,
        @Min(value = 1, message = "A vaga deve ter ao menos 1 voluntário")
        @Max(value = 1000, message = "A vaga pode ter no máximo 1000 voluntários") Integer totalVagas,
        @NotEmpty @Size(max = 10, message = "Envie no máximo 10 imagens") List<@ImagemValida String> imagens
) {}
