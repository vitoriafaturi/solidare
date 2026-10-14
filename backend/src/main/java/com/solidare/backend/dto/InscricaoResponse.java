package com.solidare.backend.dto;

import com.solidare.backend.model.AvaliacaoInscricao;
import com.solidare.backend.model.Inscricao;

import java.time.LocalDateTime;

public record InscricaoResponse(
        Long id,
        Long vagaId,
        String vagaCodigo,
        String vagaTitulo,
        LocalDateTime vagaPeriodoFim,
        Long ongId,
        String ongNome,
        Long voluntarioId,
        String voluntarioNome,
        String voluntarioFotoUrl,
        String voluntarioEmail,
        String voluntarioCelular,
        String status,
        LocalDateTime horarioInicio,
        LocalDateTime horarioFim,
        String observacoes,
        String motivoRecusa,
        LocalDateTime criadaEm,
        boolean avaliacaoLiberada,
        AvaliacaoResumo avaliacaoDoVoluntario,
        AvaliacaoResumo avaliacaoDaInstituicao,
        ResumoAvaliacoes reputacaoVoluntario,
        long naoComparecimentosVoluntario
) {
    /** Nota/comentario que uma das partes deixou sobre a outra ao fim do voluntariado. */
    public record AvaliacaoResumo(Integer nota, String comentario, String fotoUrl, LocalDateTime criadaEm) {
        static AvaliacaoResumo de(AvaliacaoInscricao a) {
            return a == null ? null : new AvaliacaoResumo(a.getNota(), a.getComentario(), a.getFotoUrl(), a.getCriadaEm());
        }
    }

    public static InscricaoResponse from(Inscricao i, boolean avaliacaoLiberada, AvaliacaoInscricao doVoluntario,
                                         AvaliacaoInscricao daInstituicao, ResumoAvaliacoes reputacaoVoluntario,
                                         long naoComparecimentosVoluntario) {
        return new InscricaoResponse(
                i.getId(), i.getVaga().getId(), i.getVaga().getCodigo(), i.getVaga().getTitulo(),
                i.getVaga().getPeriodoFim(),
                i.getVaga().getOng().getId(), i.getVaga().getOng().getUsuario().getNome(),
                i.getVoluntario().getId(), i.getVoluntario().getUsuario().getNome(), i.getVoluntario().getUsuario().getFotoUrl(),
                i.getVoluntario().getUsuario().getEmail(), i.getVoluntario().getUsuario().getCelular(),
                i.getStatus().getNome(), i.getHorarioInicio(), i.getHorarioFim(),
                i.getObservacoes(), i.getMotivoRecusa(), i.getCriadaEm(),
                avaliacaoLiberada, AvaliacaoResumo.de(doVoluntario), AvaliacaoResumo.de(daInstituicao),
                reputacaoVoluntario, naoComparecimentosVoluntario
        );
    }
}
