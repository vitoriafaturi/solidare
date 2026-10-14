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
        LocalDateTime ultimaMensagemEm,
        long naoLidas
) {
    public static ConversaResponse from(Conversa c, Mensagem ultima) {
        return from(c, ultima, 0);
    }

    public static ConversaResponse from(Conversa c, Mensagem ultima, long naoLidas) {
        String preview = null;
        if (ultima != null) {
            preview = (ultima.getTexto() != null && !ultima.getTexto().isBlank())
                    ? ultima.getTexto()
                    : (ultima.getImagemUrl() != null ? "📷 Imagem" : null);
        }
        return new ConversaResponse(
                c.getId(),
                c.getDoador().getId(), c.getDoador().getUsuario().getNome(), c.getDoador().getUsuario().getFotoUrl(),
                c.getOng().getId(), c.getOng().getUsuario().getNome(), c.getOng().getUsuario().getFotoUrl(),
                preview,
                ultima != null ? ultima.getEnviadaEm() : null,
                naoLidas
        );
    }
}
