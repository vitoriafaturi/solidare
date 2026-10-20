package com.solidare.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContatoUpdateRequest(
        @NotBlank(message = "Informe o celular") @Size(max = 20, message = "Celular inválido") String celular,
        @NotBlank(message = "Informe o e-mail") @Email(message = "E-mail inválido")
        @Size(max = 180, message = "E-mail muito longo") String email
) {}
