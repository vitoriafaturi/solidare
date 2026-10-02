package com.solidare.backend.util;

import java.security.SecureRandom;

/**
 * Gera o identificador publico (opaco e nao sequencial) usado nas URLs de campanhas,
 * vagas e instituicoes, para que o id interno do banco nao fique exposto na navegacao
 * nem permita "adivinhar" outros registros incrementando o numero.
 */
public final class CodigoPublico {

    public static final int TAMANHO = 12;
    private static final String ALFABETO = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private CodigoPublico() {
    }

    public static String gerar() {
        StringBuilder codigo = new StringBuilder(TAMANHO);
        for (int i = 0; i < TAMANHO; i++) {
            codigo.append(ALFABETO.charAt(RANDOM.nextInt(ALFABETO.length())));
        }
        return codigo.toString();
    }
}
