package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EnderecoUpdateRequest(
        @NotBlank(message = "Informe o CEP") @Size(max = 10, message = "CEP inválido") String cep,
        @NotBlank(message = "Informe o endereço") @Size(max = 255) String endereco,
        @NotBlank(message = "Informe o bairro") @Size(max = 255) String bairro,
        @NotBlank(message = "Informe o número") @Size(max = 20) String numero,
        @Size(max = 255) String complemento,
        @NotBlank(message = "Informe a cidade") @Size(max = 255) String cidade,
        @NotBlank(message = "Informe o estado") @Size(max = 2) String estado
) {}
