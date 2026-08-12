package com.solidare.backend.dto;

public record AuthResponse(
        String token,
        UsuarioResponse usuario
) {}
