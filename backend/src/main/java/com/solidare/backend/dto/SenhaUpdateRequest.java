package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SenhaUpdateRequest(
        @NotBlank @Size(min = 8, message = "A senha deve ter ao menos 8 caracteres") String senha,
        @NotBlank String confirmacaoSenha
) {}
