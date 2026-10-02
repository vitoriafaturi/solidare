package com.solidare.backend.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.regex.Pattern;

public class ImagemValidaValidator implements ConstraintValidator<ImagemValida, String> {

    /** ~5 MB de imagem em base64 (o base64 ocupa cerca de 4/3 do tamanho original). */
    public static final int TAMANHO_MAXIMO = 7_000_000;

    private static final Pattern DATA_URL = Pattern.compile("^data:image/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$");
    private static final Pattern HTTPS_URL = Pattern.compile("^https://[^\s\"'<>]+$");

    @Override
    public boolean isValid(String valor, ConstraintValidatorContext context) {
        if (valor == null || valor.isBlank()) {
            return true;
        }
        if (valor.length() > TAMANHO_MAXIMO) {
            return false;
        }
        return DATA_URL.matcher(valor).matches() || (valor.length() <= 2048 && HTTPS_URL.matcher(valor).matches());
    }
}
