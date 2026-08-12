package com.solidare.backend.dto;

import com.solidare.backend.model.StatusInscricao;
import jakarta.validation.constraints.NotNull;

public record InscricaoStatusRequest(@NotNull StatusInscricao status) {}
