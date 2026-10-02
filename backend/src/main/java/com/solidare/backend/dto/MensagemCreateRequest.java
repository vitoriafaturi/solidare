package com.solidare.backend.dto;

import com.solidare.backend.validation.ImagemValida;
import jakarta.validation.constraints.Size;

public record MensagemCreateRequest(
        @Size(max = 2000, message = "A mensagem deve ter no máximo 2000 caracteres") String texto,
        @ImagemValida String imagemUrl
) {}
