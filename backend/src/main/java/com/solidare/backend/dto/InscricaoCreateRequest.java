package com.solidare.backend.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record InscricaoCreateRequest(@NotNull LocalDateTime horarioInicio, @NotNull LocalDateTime horarioFim, String observacoes) {}
