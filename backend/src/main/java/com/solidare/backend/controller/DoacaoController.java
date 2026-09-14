package com.solidare.backend.controller;

import com.solidare.backend.dto.DoacaoAnaliseRequest;
import com.solidare.backend.dto.DoacaoCreateRequest;
import com.solidare.backend.dto.DoacaoResponse;
import com.solidare.backend.dto.ImpactoDoadorResponse;
import com.solidare.backend.security.UsuarioPrincipal;
import com.solidare.backend.service.DoacaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doacoes")
public class DoacaoController {

    private final DoacaoService doacaoService;

    public DoacaoController(DoacaoService doacaoService) {
        this.doacaoService = doacaoService;
    }

    @PostMapping
    public ResponseEntity<DoacaoResponse> doar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                @Valid @RequestBody DoacaoCreateRequest request) {
        DoacaoResponse response = doacaoService.doar(principal.getUsuario(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/minhas")
    public List<DoacaoResponse> minhasDoacoes(@AuthenticationPrincipal UsuarioPrincipal principal) {
        return doacaoService.historicoDoador(principal.getUsuario().getId());
    }

    @GetMapping("/meu-impacto")
    public ImpactoDoadorResponse meuImpacto(@AuthenticationPrincipal UsuarioPrincipal principal) {
        return doacaoService.impactoDoador(principal.getUsuario().getId());
    }

    @GetMapping("/campanha/{campanhaId}")
    public List<DoacaoResponse> porCampanha(@PathVariable Long campanhaId) {
        return doacaoService.historicoPorCampanha(campanhaId);
    }

    @PatchMapping("/{id}/analise")
    public DoacaoResponse analisar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                    @PathVariable Long id,
                                    @Valid @RequestBody DoacaoAnaliseRequest request) {
        boolean aprovar = "APROVAR".equalsIgnoreCase(request.decisao());
        return doacaoService.analisar(principal.getUsuario(), id, aprovar, request.justificativa());
    }
}
