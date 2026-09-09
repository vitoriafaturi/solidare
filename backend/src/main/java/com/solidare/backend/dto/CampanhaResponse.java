package com.solidare.backend.dto;

import com.solidare.backend.model.Campanha;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record CampanhaResponse(
        Long id,
        String titulo,
        String descricao,
        String categoria,
        BigDecimal metaValor,
        BigDecimal valorArrecadado,
        String imagemUrl,
        String qrCodePixUrl,
        String status,
        LocalDate prazo,
        Long ongId,
        String ongNome,
        String ongCidade,
        boolean ongVerificada,
        int totalDoadores,
        LocalDateTime criadaEm,
        List<AtualizacaoResponse> atualizacoes,
        List<DocumentoResponse> documentos
) {
    public static CampanhaResponse resumo(Campanha c, int totalDoadores) {
        return new CampanhaResponse(
                c.getId(), c.getTitulo(), c.getDescricao(), c.getCategoria().getNome(),
                c.getMetaValor(), c.getValorArrecadado(), c.getImagemUrl(), c.getQrCodePixUrl(), c.getStatus().getNome(),
                c.getPrazo(), c.getOng().getId(), c.getOng().getUsuario().getNome(), c.getOng().getUsuario().getCidade(),
                c.getOng().getUsuario().isVerificado(),
                totalDoadores, c.getCriadaEm(), null, null
        );
    }

    public static CampanhaResponse detalhe(Campanha c, int totalDoadores,
                                            List<AtualizacaoResponse> atualizacoes,
                                            List<DocumentoResponse> documentos) {
        return new CampanhaResponse(
                c.getId(), c.getTitulo(), c.getDescricao(), c.getCategoria().getNome(),
                c.getMetaValor(), c.getValorArrecadado(), c.getImagemUrl(), c.getQrCodePixUrl(), c.getStatus().getNome(),
                c.getPrazo(), c.getOng().getId(), c.getOng().getUsuario().getNome(), c.getOng().getUsuario().getCidade(),
                c.getOng().getUsuario().isVerificado(),
                totalDoadores, c.getCriadaEm(), atualizacoes, documentos
        );
    }
}
