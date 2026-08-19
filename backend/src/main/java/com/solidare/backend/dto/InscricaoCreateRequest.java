package com.solidare.backend.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record InscricaoCreateRequest(@NotNull LocalDateTime horarioEscolhido) {}
