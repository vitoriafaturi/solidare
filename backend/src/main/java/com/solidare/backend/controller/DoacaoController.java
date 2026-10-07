package com.solidare.backend.controller;

import com.solidare.backend.dto.DoacaoAnaliseRequest;
import com.solidare.backend.dto.DoacaoCreateRequest;
import com.solidare.backend.dto.DoacaoResponse;
import com.solidare.backend.dto.ImpactoDoadorResponse;
import com.solidare.backend.security.LimitadorTentativas;
import com.solidare.backend.security.UsuarioPrincipal;
import com.solidare.backend.service.DoacaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import org.springframework.format.annotation.DateTimeFormat;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/doacoes")
public class DoacaoController {

    private final DoacaoService doacaoService;
    private final LimitadorTentativas limitador;

    public DoacaoController(DoacaoService doacaoService, LimitadorTentativas limitador) {
        this.doacaoService = doacaoService;
        this.limitador = limitador;
    }

    @PostMapping
    public ResponseEntity<DoacaoResponse> doar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                @Valid @RequestBody DoacaoCreateRequest request) {
        // Cada doacao dispara a verificacao do comprovante por IA (que tem custo): limita o volume por doador.
        limitador.registrar("doacao:" + principal.getUsuario().getId(), 20, Duration.ofHours(1),
                "Você enviou muitas doações em pouco tempo. Aguarde um pouco e tente novamente.");
        DoacaoResponse response = doacaoService.doar(principal.getUsuario(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/minhas")
    public List<DoacaoResponse> minhasDoacoes(@AuthenticationPrincipal UsuarioPrincipal principal) {
        return doacaoService.historicoDoador(principal.getUsuario().getId());
    }

    @GetMapping("/meu-impacto")
    public ImpactoDoadorResponse meuImpacto(@AuthenticationPrincipal UsuarioPrincipal principal,
                                          @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
                                          @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return doacaoService.impactoDoador(principal.getUsuario().getId(), inicio, fim);
    }

    @GetMapping("/campanha/{campanhaId}")
    public List<DoacaoResponse> porCampanha(@AuthenticationPrincipal UsuarioPrincipal principal,
                                            @PathVariable Long campanhaId) {
        return doacaoService.historicoPorCampanha(principal.getUsuario(), campanhaId);
    }

    @PatchMapping("/{id}/analise")
    public DoacaoResponse analisar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                    @PathVariable Long id,
                                    @Valid @RequestBody DoacaoAnaliseRequest request) {
        boolean aprovar = "APROVAR".equalsIgnoreCase(request.decisao());
        return doacaoService.analisar(principal.getUsuario(), id, aprovar, request.justificativa());
    }
}
