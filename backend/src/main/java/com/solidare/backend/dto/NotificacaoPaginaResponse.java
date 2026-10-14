package com.solidare.backend.dto;

import java.util.List;

public record NotificacaoPaginaResponse(List<NotificacaoResponse> itens, int pagina, int totalPaginas,
                                        long total, long naoLidasVoluntariado) {
}
