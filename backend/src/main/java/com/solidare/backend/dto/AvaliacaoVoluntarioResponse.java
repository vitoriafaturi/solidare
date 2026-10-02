package com.solidare.backend.dto;

import com.solidare.backend.model.AvaliacaoInscricao;

import java.time.LocalDateTime;

/** Avaliacao que uma instituicao deixou sobre o voluntario ao fim de um voluntariado. */
public record AvaliacaoVoluntarioResponse(
        Long id,
        Long inscricaoId,
        Long vagaId,
        String vagaCodigo,
        String vagaTitulo,
        Long ongId,
        String ongNome,
        String ongFotoUrl,
        Integer nota,
        String comentario,
        LocalDateTime criadaEm
) {
    public static AvaliacaoVoluntarioResponse from(AvaliacaoInscricao a) {
        var vaga = a.getInscricao().getVaga();
        return new AvaliacaoVoluntarioResponse(
                a.getId(), a.getInscricao().getId(), vaga.getId(), vaga.getCodigo(), vaga.getTitulo(),
                vaga.getOng().getId(), vaga.getOng().getUsuario().getNome(), vaga.getOng().getUsuario().getFotoUrl(),
                a.getNota(), a.getComentario(), a.getCriadaEm()
        );
    }
}
