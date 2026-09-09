package com.solidare.backend.dto;

import com.solidare.backend.model.Inscricao;

import java.time.LocalDateTime;

public record InscricaoResponse(
        Long id,
        Long vagaId,
        String vagaTitulo,
        String ongNome,
        Long voluntarioId,
        String voluntarioNome,
        String status,
        Integer avaliacao,
        LocalDateTime horarioInicio,
        LocalDateTime horarioFim,
        LocalDateTime criadaEm
) {
    public static InscricaoResponse from(Inscricao i) {
        return new InscricaoResponse(
                i.getId(), i.getVaga().getId(), i.getVaga().getTitulo(),
                i.getVaga().getOng().getUsuario().getNome(),
                i.getVoluntario().getId(), i.getVoluntario().getUsuario().getNome(),
                i.getStatus().getNome(), i.getAvaliacao(), i.getHorarioInicio(), i.getHorarioFim(), i.getCriadaEm()
        );
    }
}
