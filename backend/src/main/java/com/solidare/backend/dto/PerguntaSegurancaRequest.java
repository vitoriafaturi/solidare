package com.solidare.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PerguntaSegurancaRequest(
        @NotBlank(message = "Informe a senha atual") @Size(max = 72) String senhaAtual,
        @NotBlank(message = "Escolha uma pergunta") @Size(max = 200) String pergunta,
        @NotBlank(message = "Informe a resposta") @Size(min = 2, max = 100, message = "A resposta deve ter entre 2 e 100 caracteres") String resposta
) {}
