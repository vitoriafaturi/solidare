package com.solidare.backend.dto;

import com.solidare.backend.model.DocumentoPrestacaoContas;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DocumentoResponse(Long id, String descricao, BigDecimal valor, LocalDate data, String imagemUrl) {
    public static DocumentoResponse from(DocumentoPrestacaoContas d) {
        return new DocumentoResponse(d.getId(), d.getDescricao(), d.getValor(), d.getData(), d.getImagemUrl());
    }
}
