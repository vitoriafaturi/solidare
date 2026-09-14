package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record DoacaoAnaliseRequest(@NotBlank String decisao, String justificativa) {}
