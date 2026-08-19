package com.solidare.backend.dto;

import com.solidare.backend.model.Inscricao;
import com.solidare.backend.model.StatusInscricao;

import java.time.LocalDateTime;

public record InscricaoResponse(
        Long id,
        Long vagaId,
        String vagaTitulo,
        String vagaHorario,
        String ongNome,
        Long voluntarioId,
        String voluntarioNome,
        StatusInscricao status,
        Integer avaliacao,
        LocalDateTime horarioEscolhido,
        LocalDateTime criadaEm
) {
    public static InscricaoResponse from(Inscricao i) {
        return new InscricaoResponse(
                i.getId(), i.getVaga().getId(), i.getVaga().getTitulo(), i.getVaga().getHorario(),
                i.getVaga().getOng().getNome(),
                i.getVoluntario().getId(), i.getVoluntario().getNome(),
                i.getStatus(), i.getAvaliacao(), i.getHorarioEscolhido(), i.getCriadaEm()
        );
    }
}
