package com.solidare.backend.dto;

import com.solidare.backend.model.ModalidadeVaga;
import com.solidare.backend.model.VagaVoluntariado;

import java.util.List;

public record VagaResponse(
        Long id,
        String titulo,
        String categoria,
        ModalidadeVaga modalidade,
        String horario,
        String local,
        String descricao,
        Long ongId,
        String ongNome,
        Integer totalVagas,
        Integer vagasPreenchidas,
        List<String> avataresIniciais
) {
    public static VagaResponse from(VagaVoluntariado v, int vagasPreenchidas, List<String> avataresIniciais) {
        return new VagaResponse(
                v.getId(), v.getTitulo(), v.getCategoria(), v.getModalidade(), v.getHorario(),
                v.getLocal(), v.getDescricao(), v.getOng().getId(), v.getOng().getNome(),
                v.getTotalVagas(), vagasPreenchidas, avataresIniciais
        );
    }
}
