package com.solidare.backend.dto;

import com.solidare.backend.model.Mensagem;

import java.time.LocalDateTime;

public record MensagemResponse(
        Long id,
        Long conversaId,
        Long autorId,
        String autorNome,
        String texto,
        LocalDateTime enviadaEm
) {
    public static MensagemResponse from(Mensagem m) {
        return new MensagemResponse(
                m.getId(), m.getConversa().getId(),
                m.getAutor().getId(), m.getAutor().getNome(),
                m.getTexto(), m.getEnviadaEm()
        );
    }
}
