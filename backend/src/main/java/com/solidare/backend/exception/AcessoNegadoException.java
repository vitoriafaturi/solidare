package com.solidare.backend.exception;

/** O recurso existe, mas nao pertence ao usuario logado (responde 403). */
public class AcessoNegadoException extends RuntimeException {
    public AcessoNegadoException(String message) {
        super(message);
    }
}
