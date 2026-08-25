package com.solidare.backend.dto;

import com.solidare.backend.model.Conversa;
import com.solidare.backend.model.Mensagem;

import java.time.LocalDateTime;

public record ConversaResponse(
        Long id,
        Long doadorId,
        String doadorNome,
        String doadorFotoUrl,
        Long ongId,
        String ongNome,
        String ongFotoUrl,
        String ultimaMensagem,
        LocalDateTime ultimaMensagemEm
) {
    public static ConversaResponse from(Conversa c, Mensagem ultima) {
        return new ConversaResponse(
                c.getId(),
                c.getDoador().getId(), c.getDoador().getNome(), c.getDoador().getFotoUrl(),
                c.getOng().getId(), c.getOng().getNome(), c.getOng().getFotoUrl(),
                ultima != null ? ultima.getTexto() : null,
                ultima != null ? ultima.getEnviadaEm() : null
        );
    }
}
