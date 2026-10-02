package com.solidare.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank @Email(message = "E-mail inválido") @Size(max = 180) String email,
        @NotBlank @Size(max = 72) String senha
) {}
