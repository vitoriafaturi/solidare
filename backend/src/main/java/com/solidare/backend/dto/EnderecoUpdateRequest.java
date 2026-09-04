package com.solidare.backend.dto;

public record EnderecoUpdateRequest(
        String cep,
        String endereco,
        String bairro,
        String numero,
        String complemento,
        String cidade,
        String estado
) {}
