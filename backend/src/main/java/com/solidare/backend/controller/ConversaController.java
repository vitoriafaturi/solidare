package com.solidare.backend.controller;

import com.solidare.backend.dto.ConversaResponse;
import com.solidare.backend.dto.MensagemCreateRequest;
import com.solidare.backend.dto.MensagemResponse;
import com.solidare.backend.security.LimitadorTentativas;
import com.solidare.backend.security.UsuarioPrincipal;
import com.solidare.backend.service.ConversaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.List;

@RestController
@RequestMapping("/api/conversas")
public class ConversaController {

    private final ConversaService conversaService;
    private final LimitadorTentativas limitador;

    public ConversaController(ConversaService conversaService, LimitadorTentativas limitador) {
        this.conversaService = conversaService;
        this.limitador = limitador;
    }

    @GetMapping
    public List<ConversaResponse> listarConversas(@AuthenticationPrincipal UsuarioPrincipal principal) {
        return conversaService.listarConversas(principal.getUsuario());
    }

    @GetMapping("/nao-lidas")
    public java.util.Map<String, Long> naoLidas(@AuthenticationPrincipal UsuarioPrincipal principal) {
        return java.util.Map.of("total", conversaService.totalNaoLidas(principal.getUsuario()));
    }

    @GetMapping("/com/{ongId}")
    public ConversaResponse obterOuCriarConversa(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                  @PathVariable Long ongId) {
        return conversaService.obterOuCriarConversa(principal.getUsuario(), ongId);
    }

    @GetMapping("/com-voluntario/{doadorId}")
    public ConversaResponse obterOuCriarConversaComVoluntario(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                               @PathVariable Long doadorId) {
        return conversaService.obterOuCriarConversaComVoluntario(principal.getUsuario(), doadorId);
    }

    @DeleteMapping("/{conversaId}")
    public ResponseEntity<Void> apagarConversa(@AuthenticationPrincipal UsuarioPrincipal principal,
                                               @PathVariable Long conversaId) {
        conversaService.apagarConversa(principal.getUsuario(), conversaId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{conversaId}/mensagens")
    public List<MensagemResponse> listarMensagens(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                   @PathVariable Long conversaId) {
        return conversaService.listarMensagens(principal.getUsuario(), conversaId);
    }

    @PostMapping("/{conversaId}/mensagens")
    public ResponseEntity<MensagemResponse> enviarMensagem(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                             @PathVariable Long conversaId,
                                                             @Valid @RequestBody MensagemCreateRequest request) {
        limitador.registrar("mensagem:" + principal.getUsuario().getId(), 30, Duration.ofMinutes(1),
                "Você está enviando mensagens rápido demais. Aguarde um instante.");
        MensagemResponse response = conversaService.enviarMensagem(principal.getUsuario(), conversaId, request.texto(), request.imagemUrl());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
