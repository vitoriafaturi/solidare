package com.solidare.backend.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Aceita somente imagens enviadas pelo proprio site (data URL base64 de png/jpeg/webp/gif)
 * ou um endereco https. Bloqueia valores como "javascript:..." que poderiam virar XSS ao
 * serem usados em links, e limita o tamanho para nao sobrecarregar o banco.
 * Valores nulos ou vazios sao aceitos; use @NotBlank junto quando a imagem for obrigatoria.
 */
@Documented
@Constraint(validatedBy = ImagemValidaValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT, ElementType.TYPE_USE})
@Retention(RetentionPolicy.RUNTIME)
public @interface ImagemValida {

    String message() default "Imagem inválida. Envie um arquivo de imagem (JPG, PNG, WEBP ou GIF) de até 5 MB.";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
