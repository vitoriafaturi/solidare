package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SenhaUpdateRequest(
        @NotBlank(message = "Informe a senha atual") @Size(max = 72) String senhaAtual,
        @NotBlank @Size(min = 8, max = 72, message = "A senha deve ter entre 8 e 72 caracteres") String senha,
        @NotBlank String confirmacaoSenha
) {}
