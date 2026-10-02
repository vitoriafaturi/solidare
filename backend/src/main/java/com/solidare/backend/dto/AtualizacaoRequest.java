package com.solidare.backend.dto;

import com.solidare.backend.validation.ImagemValida;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record AtualizacaoRequest(
        @NotNull LocalDate data,
        @NotBlank @Size(max = 1000, message = "O texto deve ter no máximo 1000 caracteres") String texto,
        @ImagemValida String imagemUrl
) {}
