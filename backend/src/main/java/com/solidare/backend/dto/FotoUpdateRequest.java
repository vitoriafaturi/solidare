package com.solidare.backend.dto;

import com.solidare.backend.validation.ImagemValida;

public record FotoUpdateRequest(@ImagemValida String fotoUrl) {
}
