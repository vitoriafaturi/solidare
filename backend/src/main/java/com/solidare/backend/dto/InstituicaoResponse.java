package com.solidare.backend.dto;

import com.solidare.backend.model.Ong;

import java.time.LocalDate;

public record InstituicaoResponse(
        Long id,
        String nome,
        String cnpj,
        String responsavelNome,
        String areaAtuacao,
        String descricao,
        LocalDate dataFundacao,
        String colaboradores,
        String fotoCapaUrl,
        String fotoUrl,
        String cidade,
        String estado
) {
    public static InstituicaoResponse resumo(Ong ong) {
        return new InstituicaoResponse(
                ong.getId(), ong.getUsuario().getNome(), ong.getCnpj(),
                null, ong.getAreaAtuacao(), null, null, null,
                ong.getFotoCapaUrl(), ong.getUsuario().getFotoUrl(),
                ong.getUsuario().getCidade(),
                ong.getUsuario().getEstado() != null ? ong.getUsuario().getEstado().getSigla() : null
        );
    }

    public static InstituicaoResponse detalhe(Ong ong) {
        return new InstituicaoResponse(
                ong.getId(), ong.getUsuario().getNome(), ong.getCnpj(),
                ong.getResponsavelNome(), ong.getAreaAtuacao(), ong.getUsuario().getDescricao(), ong.getDataFundacao(),
                ong.getColaboradores(), ong.getFotoCapaUrl(), ong.getUsuario().getFotoUrl(),
                ong.getUsuario().getCidade(),
                ong.getUsuario().getEstado() != null ? ong.getUsuario().getEstado().getSigla() : null
        );
    }
}
