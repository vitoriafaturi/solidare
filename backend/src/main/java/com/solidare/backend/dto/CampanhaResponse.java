package com.solidare.backend.dto;

import com.solidare.backend.model.Campanha;
import com.solidare.backend.model.StatusCampanha;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record CampanhaResponse(
        Long id,
        String codigo,
        String titulo,
        String descricao,
        String categoria,
        BigDecimal metaValor,
        BigDecimal valorArrecadado,
        String imagemUrl,
        String qrCodePixUrl,
        String status,
        LocalDate prazo,
        LocalDate encerradaEm,
        Long ongId,
        String ongCodigo,
        String ongNome,
        String ongCidade,
        String ongCnpj,
        String ongFotoUrl,
        boolean ongVerificada,
        int totalDoadores,
        LocalDateTime criadaEm,
        List<AtualizacaoResponse> atualizacoes,
        List<DocumentoResponse> documentos,
        boolean prestacaoContasPendente
) {
    public static CampanhaResponse resumo(Campanha c, int totalDoadores) {
        boolean pendente = StatusCampanha.ENCERRADA.equals(c.getStatus().getNome())
                && c.getAtualizacoes().isEmpty() && c.getDocumentos().isEmpty();
        return new CampanhaResponse(
                c.getId(), c.getCodigo(), c.getTitulo(), c.getDescricao(), c.getCategoria().getNome(),
                c.getMetaValor(), c.getValorArrecadado(), c.getImagemUrl(), c.getQrCodePixUrl(), c.getStatus().getNome(),
                c.getPrazo(), c.getEncerradaEm(), c.getOng().getId(), c.getOng().getCodigo(), c.getOng().getUsuario().getNome(), c.getOng().getUsuario().getCidade(),
                c.getOng().getCnpj(), c.getOng().getUsuario().getFotoUrl(), c.getOng().getUsuario().isVerificado(),
                totalDoadores, c.getCriadaEm(), null, null, pendente
        );
    }

    public static CampanhaResponse detalhe(Campanha c, int totalDoadores,
                                            List<AtualizacaoResponse> atualizacoes,
                                            List<DocumentoResponse> documentos) {
        boolean pendente = StatusCampanha.ENCERRADA.equals(c.getStatus().getNome())
                && atualizacoes.isEmpty() && documentos.isEmpty();
        return new CampanhaResponse(
                c.getId(), c.getCodigo(), c.getTitulo(), c.getDescricao(), c.getCategoria().getNome(),
                c.getMetaValor(), c.getValorArrecadado(), c.getImagemUrl(), c.getQrCodePixUrl(), c.getStatus().getNome(),
                c.getPrazo(), c.getEncerradaEm(), c.getOng().getId(), c.getOng().getCodigo(), c.getOng().getUsuario().getNome(), c.getOng().getUsuario().getCidade(),
                c.getOng().getCnpj(), c.getOng().getUsuario().getFotoUrl(), c.getOng().getUsuario().isVerificado(),
                totalDoadores, c.getCriadaEm(), atualizacoes, documentos, pendente
        );
    }
}
