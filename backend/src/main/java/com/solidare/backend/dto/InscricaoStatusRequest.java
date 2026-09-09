package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record InscricaoStatusRequest(@NotBlank String status) {}
