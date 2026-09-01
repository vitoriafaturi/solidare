package com.solidare.backend.controller;

import com.solidare.backend.dto.ConversaResponse;
import com.solidare.backend.dto.MensagemCreateRequest;
import com.solidare.backend.dto.MensagemResponse;
import com.solidare.backend.security.UsuarioPrincipal;
import com.solidare.backend.service.ConversaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversas")
public class ConversaController {

    private final ConversaService conversaService;

    public ConversaController(ConversaService conversaService) {
        this.conversaService = conversaService;
    }

    @GetMapping
    public List<ConversaResponse> listarConversas(@AuthenticationPrincipal UsuarioPrincipal principal) {
        return conversaService.listarConversas(principal.getUsuario());
    }

    @GetMapping("/com/{ongId}")
    public ConversaResponse obterOuCriarConversa(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                  @PathVariable Long ongId) {
        return conversaService.obterOuCriarConversa(principal.getUsuario(), ongId);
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
        MensagemResponse response = conversaService.enviarMensagem(principal.getUsuario(), conversaId, request.texto(), request.imagemUrl());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
