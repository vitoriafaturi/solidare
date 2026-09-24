package com.solidare.backend.dto;

import com.solidare.backend.model.Doacao;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DoacaoResponse(
        Long id,
        Long campanhaId,
        String campanhaTitulo,
        Long doadorId,
        String doadorNome,
        BigDecimal valor,
        String frequencia,
        String status,
        String comprovanteUrl,
        String justificativaRecusa,
        String verificacaoIaStatus,
        String verificacaoIaMotivo,
        LocalDateTime analisadaEm,
        LocalDateTime criadaEm
) {
    public static DoacaoResponse from(Doacao d) {
        return new DoacaoResponse(
                d.getId(), d.getCampanha().getId(), d.getCampanha().getTitulo(),
                d.getDoador().getId(), d.getDoador().getUsuario().getNome(),
                d.getValor(), d.getFrequencia().getNome(), d.getStatus().getNome(), d.getComprovanteUrl(),
                d.getJustificativaRecusa(), d.getVerificacaoIaStatus(), d.getVerificacaoIaMotivo(),
                d.getAnalisadaEm(), d.getCriadaEm()
        );
    }
}
