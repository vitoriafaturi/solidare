package com.solidare.backend.dto;

import com.solidare.backend.model.AtualizacaoCampanha;

import java.time.LocalDate;

public record AtualizacaoResponse(Long id, LocalDate data, String texto, String imagemUrl) {
    public static AtualizacaoResponse from(AtualizacaoCampanha a) {
        return new AtualizacaoResponse(a.getId(), a.getData(), a.getTexto(), a.getImagemUrl());
    }
}
