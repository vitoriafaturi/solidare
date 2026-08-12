package com.solidare.backend.dto;

import com.solidare.backend.model.ModalidadeVaga;
import com.solidare.backend.model.VagaVoluntariado;

public record VagaResponse(
        Long id,
        String titulo,
        String categoria,
        ModalidadeVaga modalidade,
        String horario,
        String local,
        String descricao,
        Long ongId,
        String ongNome
) {
    public static VagaResponse from(VagaVoluntariado v) {
        return new VagaResponse(
                v.getId(), v.getTitulo(), v.getCategoria(), v.getModalidade(), v.getHorario(),
                v.getLocal(), v.getDescricao(), v.getOng().getId(), v.getOng().getNome()
        );
    }
}
