package com.solidare.backend.controller;

import com.solidare.backend.dto.*;
import com.solidare.backend.security.UsuarioPrincipal;
import com.solidare.backend.service.AvaliacaoInscricaoService;
import com.solidare.backend.service.VoluntariadoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class VoluntariadoController {

    private final VoluntariadoService voluntariadoService;
    private final AvaliacaoInscricaoService avaliacaoInscricaoService;

    public VoluntariadoController(VoluntariadoService voluntariadoService,
                                  AvaliacaoInscricaoService avaliacaoInscricaoService) {
        this.voluntariadoService = voluntariadoService;
        this.avaliacaoInscricaoService = avaliacaoInscricaoService;
    }

    @GetMapping("/vagas")
    public List<VagaResponse> listarVagas(@RequestParam(required = false) String categoria) {
        return voluntariadoService.listarVagas(categoria);
    }

    // A pagina publica da vaga e aberta pelo codigo publico, nunca pelo id interno.
    @GetMapping("/vagas/{codigo}")
    public VagaResponse buscarVaga(@PathVariable String codigo) {
        return voluntariadoService.buscarVaga(codigo);
    }

    @GetMapping("/vagas/ong/{ongId}")
    public List<VagaResponse> porOng(@PathVariable Long ongId) {
        return voluntariadoService.listarVagasPorOng(ongId);
    }

    @PostMapping("/vagas")
    public ResponseEntity<VagaResponse> criarVaga(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                    @Valid @RequestBody VagaCreateRequest request) {
        VagaResponse response = voluntariadoService.criarVaga(principal.getUsuario(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/vagas/{vagaId}/inscricoes")
    public ResponseEntity<InscricaoResponse> inscrever(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                          @PathVariable Long vagaId,
                                                          @Valid @RequestBody InscricaoCreateRequest request) {
        InscricaoResponse response = voluntariadoService.inscrever(principal.getUsuario(), vagaId,
                request.horarioInicio(), request.horarioFim(), request.observacoes());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/vagas/{vagaId}/inscricoes")
    public List<InscricaoResponse> inscricoesPorVaga(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                     @PathVariable Long vagaId) {
        return voluntariadoService.inscricoesPorVaga(principal.getUsuario(), vagaId);
    }

    @GetMapping("/inscricoes/minhas")
    public List<InscricaoResponse> minhasInscricoes(@AuthenticationPrincipal UsuarioPrincipal principal) {
        return voluntariadoService.minhasInscricoes(principal.getUsuario().getId());
    }

    @GetMapping("/inscricoes/ong")
    public List<InscricaoResponse> inscricoesDaOng(@AuthenticationPrincipal UsuarioPrincipal principal) {
        return voluntariadoService.inscricoesPorOng(principal.getUsuario().getId());
    }

    @PatchMapping("/inscricoes/{id}/status")
    public InscricaoResponse atualizarStatus(@AuthenticationPrincipal UsuarioPrincipal principal,
                                              @PathVariable Long id,
                                              @Valid @RequestBody InscricaoStatusRequest request) {
        return voluntariadoService.atualizarStatus(principal.getUsuario(), id, request.status());
    }

    @PatchMapping("/inscricoes/{id}/analise")
    public InscricaoResponse analisar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                       @PathVariable Long id,
                                       @Valid @RequestBody InscricaoAnaliseRequest request) {
        boolean aprovar = "APROVAR".equalsIgnoreCase(request.decisao());
        return voluntariadoService.analisar(principal.getUsuario(), id, aprovar, request.motivo());
    }

    @PutMapping("/inscricoes/{id}/avaliacao")
    public InscricaoResponse avaliar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                      @PathVariable Long id,
                                      @Valid @RequestBody AvaliacaoInstituicaoRequest request) {
        return avaliacaoInscricaoService.salvar(principal.getUsuario(), id, request);
    }

    @DeleteMapping("/inscricoes/{id}/avaliacao")
    public InscricaoResponse excluirAvaliacao(@AuthenticationPrincipal UsuarioPrincipal principal,
                                               @PathVariable Long id) {
        return avaliacaoInscricaoService.excluir(principal.getUsuario(), id);
    }

    @GetMapping("/vagas/{vagaId}/avaliacoes")
    public AvaliacoesInstituicaoResponse avaliacoesDaVaga(@PathVariable Long vagaId) {
        return avaliacaoInscricaoService.listarPorVaga(vagaId);
    }

    @GetMapping("/voluntarios/{voluntarioId}/avaliacoes")
    public AvaliacoesVoluntarioResponse avaliacoesDoVoluntario(@PathVariable Long voluntarioId) {
        return avaliacaoInscricaoService.listarPorVoluntario(voluntarioId);
    }
}
