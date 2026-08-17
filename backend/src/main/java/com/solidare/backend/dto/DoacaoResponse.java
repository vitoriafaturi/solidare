package com.solidare.backend.dto;

import com.solidare.backend.model.Doacao;
import com.solidare.backend.model.FrequenciaDoacao;
import com.solidare.backend.model.StatusDoacao;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DoacaoResponse(
        Long id,
        Long campanhaId,
        String campanhaTitulo,
        Long doadorId,
        String doadorNome,
        BigDecimal valor,
        FrequenciaDoacao frequencia,
        StatusDoacao status,
        String comprovanteUrl,
        LocalDateTime criadaEm
) {
    public static DoacaoResponse from(Doacao d) {
        return new DoacaoResponse(
                d.getId(), d.getCampanha().getId(), d.getCampanha().getTitulo(),
                d.getDoador().getId(), d.getDoador().getNome(),
                d.getValor(), d.getFrequencia(), d.getStatus(), d.getComprovanteUrl(), d.getCriadaEm()
        );
    }
}
