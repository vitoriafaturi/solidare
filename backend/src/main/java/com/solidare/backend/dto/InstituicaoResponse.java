package com.solidare.backend.dto;

import com.solidare.backend.model.Ong;

import java.time.LocalDate;
import java.util.List;

public record InstituicaoResponse(
        Long id,
        String codigo,
        String nome,
        String cnpj,
        String responsavelNome,
        String areaAtuacao,
        String descricao,
        LocalDate dataFundacao,
        String colaboradores,
        List<String> fotosComplementares,
        String fotoUrl,
        String cidade,
        String estado,
        boolean verificado,
        Double mediaAvaliacoes,
        long totalAvaliacoes,
        String cep,
        String endereco,
        String numero,
        String complemento,
        String bairro,
        String instagram,
        String facebook
) {
    public static InstituicaoResponse resumo(Ong ong, ResumoAvaliacoes avaliacoes) {
        return new InstituicaoResponse(
                ong.getId(), ong.getCodigo(), ong.getUsuario().getNome(), ong.getCnpj(),
                null, ong.getAreaAtuacao(), null, null, null,
                List.of(), ong.getUsuario().getFotoUrl(),
                ong.getUsuario().getCidade(),
                ong.getUsuario().getEstado() != null ? ong.getUsuario().getEstado().getSigla() : null,
                ong.getUsuario().isVerificado(),
                avaliacoes.media(), avaliacoes.total(),
                null, null, null, null, null,
                null, null
        );
    }

    public static InstituicaoResponse detalhe(Ong ong, ResumoAvaliacoes avaliacoes) {
        return new InstituicaoResponse(
                ong.getId(), ong.getCodigo(), ong.getUsuario().getNome(), ong.getCnpj(),
                ong.getResponsavelNome(), ong.getAreaAtuacao(), ong.getUsuario().getDescricao(), ong.getDataFundacao(),
                ong.getColaboradores(), ong.getFotosComplementaresList(), ong.getUsuario().getFotoUrl(),
                ong.getUsuario().getCidade(),
                ong.getUsuario().getEstado() != null ? ong.getUsuario().getEstado().getSigla() : null,
                ong.getUsuario().isVerificado(),
                avaliacoes.media(), avaliacoes.total(),
                ong.getUsuario().getCep(), ong.getUsuario().getEndereco(), ong.getUsuario().getNumero(),
                ong.getUsuario().getComplemento(), ong.getUsuario().getBairro(),
                ong.getInstagram(), ong.getFacebook()
        );
    }
}
