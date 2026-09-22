package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record InscricaoAnaliseRequest(@NotBlank String decisao, String motivo) {}
