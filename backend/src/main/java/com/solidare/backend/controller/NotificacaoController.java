package com.solidare.backend.controller;

import com.solidare.backend.dto.NotificacaoPaginaResponse;
import com.solidare.backend.security.UsuarioPrincipal;
import com.solidare.backend.service.NotificacaoService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notificacoes")
public class NotificacaoController {

    private final NotificacaoService notificacaoService;

    public NotificacaoController(NotificacaoService notificacaoService) {
        this.notificacaoService = notificacaoService;
    }

    @GetMapping
    public NotificacaoPaginaResponse listar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                            @RequestParam(defaultValue = "VOLUNTARIADO") String categoria,
                                            @RequestParam(defaultValue = "0") int pagina,
                                            @RequestParam(defaultValue = "5") int tamanho) {
        return notificacaoService.listar(principal.getUsuario().getId(), categoria, pagina, tamanho);
    }

    @GetMapping("/nao-lidas")
    public Map<String, Long> naoLidas(@AuthenticationPrincipal UsuarioPrincipal principal) {
        Long id = principal.getUsuario().getId();
        return Map.of(
                "voluntariado", notificacaoService.naoLidas(id, "VOLUNTARIADO"),
                "campanhas", notificacaoService.naoLidas(id, "CAMPANHAS"));
    }

    @PatchMapping("/lidas")
    public ResponseEntity<Void> marcarLidas(@AuthenticationPrincipal UsuarioPrincipal principal,
                                            @RequestParam(defaultValue = "VOLUNTARIADO") String categoria) {
        notificacaoService.marcarTodasComoLidas(principal.getUsuario().getId(), categoria);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/lida")
    public ResponseEntity<Void> marcarLida(@AuthenticationPrincipal UsuarioPrincipal principal,
                                           @PathVariable Long id) {
        notificacaoService.marcarComoLida(principal.getUsuario().getId(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> limpar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                       @RequestParam(defaultValue = "VOLUNTARIADO") String categoria) {
        notificacaoService.limpar(principal.getUsuario().getId(), categoria);
        return ResponseEntity.noContent().build();
    }
}
