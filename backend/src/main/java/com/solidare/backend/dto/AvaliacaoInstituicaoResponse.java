package com.solidare.backend.dto;

import com.solidare.backend.model.AvaliacaoInstituicao;

import java.time.LocalDateTime;

public record AvaliacaoInstituicaoResponse(
        Long id,
        Long autorId,
        String autorNome,
        String autorFotoUrl,
        Integer nota,
        String comentario,
        String fotoUrl,
        LocalDateTime criadaEm
) {
    public static AvaliacaoInstituicaoResponse from(AvaliacaoInstituicao a) {
        return new AvaliacaoInstituicaoResponse(
                a.getId(), a.getAutor().getId(), a.getAutor().getUsuario().getNome(),
                a.getAutor().getUsuario().getFotoUrl(), a.getNota(), a.getComentario(),
                a.getFotoUrl(), a.getCriadaEm()
        );
    }
}
