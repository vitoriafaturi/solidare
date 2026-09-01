package com.solidare.backend.dto;

import jakarta.validation.constraints.Size;

public record MensagemCreateRequest(@Size(max = 2000) String texto, String imagemUrl) {}
