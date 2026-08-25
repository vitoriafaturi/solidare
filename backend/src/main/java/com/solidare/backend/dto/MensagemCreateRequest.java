package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MensagemCreateRequest(@NotBlank @Size(max = 2000) String texto) {}
