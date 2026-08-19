package com.solidare.backend.dto;

import com.solidare.backend.model.ImagemVaga;
import com.solidare.backend.model.ModalidadeVaga;
import com.solidare.backend.model.VagaVoluntariado;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public record VagaResponse(
        Long id,
        String titulo,
        String categoria,
        ModalidadeVaga modalidade,
        String horario,
        LocalDateTime periodoInicio,
        LocalDateTime periodoFim,
        String cep,
        String rua,
        String numero,
        String complemento,
        String bairro,
        String cidade,
        String estado,
        String descricao,
        String requisitos,
        LocalDate inscricoesAte,
        Long ongId,
        String ongNome,
        Integer totalVagas,
        Integer vagasPreenchidas,
        List<String> avataresIniciais,
        List<String> imagens
) {
    public static VagaResponse from(VagaVoluntariado v, int vagasPreenchidas, List<String> avataresIniciais) {
        return new VagaResponse(
                v.getId(), v.getTitulo(), v.getCategoria(), v.getModalidade(), v.getHorario(),
                v.getPeriodoInicio(), v.getPeriodoFim(),
                v.getCep(), v.getRua(), v.getNumero(), v.getComplemento(), v.getBairro(), v.getCidade(), v.getEstado(),
                v.getDescricao(), v.getRequisitos(), v.getInscricoesAte(), v.getOng().getId(), v.getOng().getNome(),
                v.getTotalVagas(), vagasPreenchidas, avataresIniciais,
                v.getImagens().stream().map(ImagemVaga::getUrl).collect(Collectors.toList())
        );
    }
}
