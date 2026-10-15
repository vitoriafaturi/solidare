package com.solidare.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RecuperacaoSenhaRequest(
        @NotBlank @Email(message = "E-mail inválido") @Size(max = 180) String email,
        @NotBlank(message = "Informe a resposta") @Size(max = 100) String resposta,
        @NotBlank @Size(min = 8, max = 72, message = "A senha deve ter entre 8 e 72 caracteres") String senha,
        @NotBlank String confirmacaoSenha
) {}
