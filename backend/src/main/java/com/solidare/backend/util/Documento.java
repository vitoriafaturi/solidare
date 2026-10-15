package com.solidare.backend.util;

import com.solidare.backend.exception.BusinessException;

/** Validacao (digito verificador) e formatacao canonica de CPF e CNPJ. */
public final class Documento {

    private Documento() {
    }

    public static String cpf(String valor) {
        String d = digitos(valor);
        if (d.length() != 11 || todosIguais(d)
                || digitoCpf(d, 9, 10) != d.charAt(9) - '0' || digitoCpf(d, 10, 11) != d.charAt(10) - '0') {
            throw new BusinessException("CPF inválido");
        }
        return d.substring(0, 3) + "." + d.substring(3, 6) + "." + d.substring(6, 9) + "-" + d.substring(9);
    }

    public static String cnpj(String valor) {
        String d = digitos(valor);
        if (d.length() != 14 || todosIguais(d)
                || digitoCnpj(d, 12) != d.charAt(12) - '0' || digitoCnpj(d, 13) != d.charAt(13) - '0') {
            throw new BusinessException("CNPJ inválido");
        }
        return d.substring(0, 2) + "." + d.substring(2, 5) + "." + d.substring(5, 8) + "/"
                + d.substring(8, 12) + "-" + d.substring(12);
    }

    private static String digitos(String valor) {
        return valor == null ? "" : valor.replaceAll("[^0-9]", "");
    }

    private static boolean todosIguais(String d) {
        return d.chars().allMatch(c -> c == d.charAt(0));
    }

    private static int digitoCpf(String d, int tamanho, int pesoInicial) {
        int soma = 0;
        for (int i = 0; i < tamanho; i++) {
            soma += (d.charAt(i) - '0') * (pesoInicial - i);
        }
        int resto = (soma * 10) % 11;
        return resto == 10 ? 0 : resto;
    }

    private static int digitoCnpj(String d, int tamanho) {
        int[] pesos = {6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2};
        int soma = 0;
        for (int i = 0; i < tamanho; i++) {
            soma += (d.charAt(i) - '0') * pesos[pesos.length - tamanho + i];
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}
