package com.solidare.backend.controller;

import com.solidare.backend.dto.SuporteRequest;
import com.solidare.backend.security.UsuarioPrincipal;
import com.solidare.backend.service.SuporteService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/suporte")
public class SuporteController {

    private final SuporteService suporteService;

    public SuporteController(SuporteService suporteService) {
        this.suporteService = suporteService;
    }

    // Rota publica: visitantes tambem podem pedir ajuda. Se houver login, os dados da conta vao junto.
    @PostMapping
    public ResponseEntity<Void> enviar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                       @Valid @RequestBody SuporteRequest request,
                                       HttpServletRequest http) {
        suporteService.enviar(request, principal != null ? principal.getUsuario() : null, ipDe(http));
        return ResponseEntity.noContent().build();
    }

    private String ipDe(HttpServletRequest http) {
        String encaminhado = http.getHeader("X-Forwarded-For");
        if (encaminhado != null && !encaminhado.isBlank()) {
            return encaminhado.split(",")[0].trim();
        }
        return http.getRemoteAddr();
    }
}
