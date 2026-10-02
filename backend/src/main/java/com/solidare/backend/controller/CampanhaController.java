package com.solidare.backend.controller;

import com.solidare.backend.dto.*;
import com.solidare.backend.security.UsuarioPrincipal;
import com.solidare.backend.service.CampanhaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campanhas")
public class CampanhaController {

    private final CampanhaService campanhaService;

    public CampanhaController(CampanhaService campanhaService) {
        this.campanhaService = campanhaService;
    }

    @GetMapping
    public List<CampanhaResponse> listar(@RequestParam(required = false) String categoria) {
        return campanhaService.listar(categoria);
    }

    @GetMapping("/destaques")
    public List<CampanhaResponse> destaques() {
        return campanhaService.listarDestaques();
    }

    // A pagina publica da campanha e aberta pelo codigo publico, nunca pelo id interno.
    @GetMapping("/{codigo}")
    public CampanhaResponse detalhe(@PathVariable String codigo) {
        return campanhaService.buscarDetalhe(codigo);
    }

    @GetMapping("/ong/{ongId}")
    public List<CampanhaResponse> porOng(@PathVariable Long ongId) {
        return campanhaService.listarPorOng(ongId);
    }

    @PostMapping
    public ResponseEntity<CampanhaResponse> criar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                    @Valid @RequestBody CampanhaCreateRequest request) {
        CampanhaResponse response = campanhaService.criar(principal.getUsuario(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/{id}/atualizacoes")
    public ResponseEntity<AtualizacaoResponse> adicionarAtualizacao(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                                      @PathVariable Long id,
                                                                      @Valid @RequestBody AtualizacaoRequest request) {
        AtualizacaoResponse response = campanhaService.adicionarAtualizacao(principal.getUsuario(), id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/{id}/documentos")
    public ResponseEntity<DocumentoResponse> adicionarDocumento(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                                   @PathVariable Long id,
                                                                   @Valid @RequestBody DocumentoRequest request) {
        DocumentoResponse response = campanhaService.adicionarDocumento(principal.getUsuario(), id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
