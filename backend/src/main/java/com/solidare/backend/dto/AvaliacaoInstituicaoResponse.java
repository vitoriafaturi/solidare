package com.solidare.backend.dto;

import com.solidare.backend.model.AvaliacaoInscricao;
import com.solidare.backend.model.AvaliacaoInstituicao;

import java.time.LocalDateTime;

/**
 * Avaliacao exibida na pagina da instituicao. Quando vem de um voluntariado,
 * inscricaoId/vagaId/vagaCodigo/vagaTitulo indicam a vaga em que o autor participou.
 */
public record AvaliacaoInstituicaoResponse(
        Long id,
        Long autorId,
        String autorNome,
        String autorFotoUrl,
        Integer nota,
        String comentario,
        String fotoUrl,
        LocalDateTime criadaEm,
        Long inscricaoId,
        Long vagaId,
        String vagaCodigo,
        String vagaTitulo
) {
    public static AvaliacaoInstituicaoResponse from(AvaliacaoInstituicao a) {
        return new AvaliacaoInstituicaoResponse(
                a.getId(), a.getAutor().getId(), a.getAutor().getUsuario().getNome(),
                a.getAutor().getUsuario().getFotoUrl(), a.getNota(), a.getComentario(),
                a.getFotoUrl(), a.getCriadaEm(), null, null, null, null
        );
    }

    public static AvaliacaoInstituicaoResponse from(AvaliacaoInscricao a) {
        var voluntario = a.getInscricao().getVoluntario();
        var vaga = a.getInscricao().getVaga();
        return new AvaliacaoInstituicaoResponse(
                a.getId(), voluntario.getId(), voluntario.getUsuario().getNome(),
                voluntario.getUsuario().getFotoUrl(), a.getNota(), a.getComentario(),
                a.getFotoUrl(), a.getCriadaEm(), a.getInscricao().getId(), vaga.getId(), vaga.getCodigo(), vaga.getTitulo()
        );
    }
}
