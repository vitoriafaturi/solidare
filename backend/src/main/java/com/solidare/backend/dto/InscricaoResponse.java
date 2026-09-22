package com.solidare.backend.dto;

import com.solidare.backend.model.Inscricao;

import java.time.LocalDateTime;

public record InscricaoResponse(
        Long id,
        Long vagaId,
        String vagaTitulo,
        Long ongId,
        String ongNome,
        Long voluntarioId,
        String voluntarioNome,
        String voluntarioFotoUrl,
        String voluntarioEmail,
        String voluntarioCelular,
        String status,
        Integer avaliacao,
        LocalDateTime horarioInicio,
        LocalDateTime horarioFim,
        String observacoes,
        String motivoRecusa,
        LocalDateTime criadaEm
) {
    public static InscricaoResponse from(Inscricao i) {
        return new InscricaoResponse(
                i.getId(), i.getVaga().getId(), i.getVaga().getTitulo(),
                i.getVaga().getOng().getId(), i.getVaga().getOng().getUsuario().getNome(),
                i.getVoluntario().getId(), i.getVoluntario().getUsuario().getNome(), i.getVoluntario().getUsuario().getFotoUrl(),
                i.getVoluntario().getUsuario().getEmail(), i.getVoluntario().getUsuario().getCelular(),
                i.getStatus().getNome(), i.getAvaliacao(), i.getHorarioInicio(), i.getHorarioFim(),
                i.getObservacoes(), i.getMotivoRecusa(), i.getCriadaEm()
        );
    }
}
