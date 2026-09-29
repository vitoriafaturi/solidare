package com.solidare.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SuporteRequest(
        @NotBlank(message = "Informe um e-mail valido.") @Email(message = "Informe um e-mail valido.")
        @Size(max = 150) String email,
        @Size(max = 2000, message = "A mensagem deve ter no maximo 2000 caracteres.") String mensagem
) {}
