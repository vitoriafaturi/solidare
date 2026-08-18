package com.solidare.backend.dto;

public record EnderecoUpdateRequest(
        String cep,
        String endereco,
        String numero,
        String cidade,
        String estado
) {}
