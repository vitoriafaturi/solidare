package com.solidare.backend.dto;

import java.time.LocalDateTime;

public record NotificacaoResponse(Long id, String categoria, String tipo, String mensagem,
                                  String vagaCodigo, String campanhaCodigo, boolean lida, LocalDateTime criadaEm) {
}
