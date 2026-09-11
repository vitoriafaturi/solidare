package com.solidare.backend.dto;

import com.solidare.backend.model.Ong;

import java.time.LocalDate;
import java.util.List;

public record InstituicaoResponse(
        Long id,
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
        boolean verificado
) {
    public static InstituicaoResponse resumo(Ong ong) {
        return new InstituicaoResponse(
                ong.getId(), ong.getUsuario().getNome(), ong.getCnpj(),
                null, ong.getAreaAtuacao(), null, null, null,
                List.of(), ong.getUsuario().getFotoUrl(),
                ong.getUsuario().getCidade(),
                ong.getUsuario().getEstado() != null ? ong.getUsuario().getEstado().getSigla() : null,
                ong.getUsuario().isVerificado()
        );
    }

    public static InstituicaoResponse detalhe(Ong ong) {
        return new InstituicaoResponse(
                ong.getId(), ong.getUsuario().getNome(), ong.getCnpj(),
                ong.getResponsavelNome(), ong.getAreaAtuacao(), ong.getUsuario().getDescricao(), ong.getDataFundacao(),
                ong.getColaboradores(), ong.getFotosComplementaresList(), ong.getUsuario().getFotoUrl(),
                ong.getUsuario().getCidade(),
                ong.getUsuario().getEstado() != null ? ong.getUsuario().getEstado().getSigla() : null,
                ong.getUsuario().isVerificado()
        );
    }
}
