package com.solidare.backend.dto;

import jakarta.validation.constraints.Size;

public record EnderecoUpdateRequest(
        @Size(max = 10, message = "CEP inválido") String cep,
        @Size(max = 255) String endereco,
        @Size(max = 255) String bairro,
        @Size(max = 20) String numero,
        @Size(max = 255) String complemento,
        @Size(max = 255) String cidade,
        @Size(max = 2) String estado
) {}
