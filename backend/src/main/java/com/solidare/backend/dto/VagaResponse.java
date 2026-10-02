package com.solidare.backend.dto;

import com.solidare.backend.model.ImagemVaga;
import com.solidare.backend.model.VagaVoluntariado;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public record VagaResponse(
        Long id,
        String codigo,
        String titulo,
        String categoria,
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
        String ongCodigo,
        String ongNome,
        String ongCnpj,
        String ongFotoUrl,
        Integer totalVagas,
        Integer vagasPreenchidas,
        List<String> avataresIniciais,
        List<String> avataresFotos,
        List<String> imagens
) {
    public static VagaResponse from(VagaVoluntariado v, int vagasPreenchidas, List<String> avataresIniciais, List<String> avataresFotos) {
        return new VagaResponse(
                v.getId(), v.getCodigo(), v.getTitulo(), v.getCategoria().getNome(),
                v.getPeriodoInicio(), v.getPeriodoFim(),
                v.getCep(), v.getRua(), v.getNumero(), v.getComplemento(), v.getBairro(), v.getCidade(),
                v.getEstado() != null ? v.getEstado().getSigla() : null,
                v.getDescricao(), v.getRequisitos(), v.getInscricoesAte(), v.getOng().getId(), v.getOng().getCodigo(), v.getOng().getUsuario().getNome(),
                v.getOng().getCnpj(), v.getOng().getUsuario().getFotoUrl(),
                v.getTotalVagas(), vagasPreenchidas, avataresIniciais, avataresFotos,
                v.getImagens().stream().map(ImagemVaga::getUrl).collect(Collectors.toList())
        );
    }
}
