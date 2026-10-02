package com.solidare.backend.controller;

import com.solidare.backend.dto.AvaliacaoInstituicaoRequest;
import com.solidare.backend.dto.AvaliacaoInstituicaoResponse;
import com.solidare.backend.dto.AvaliacoesInstituicaoResponse;
import com.solidare.backend.dto.InstituicaoResponse;
import com.solidare.backend.security.UsuarioPrincipal;
import com.solidare.backend.service.AvaliacaoInstituicaoService;
import com.solidare.backend.service.InstituicaoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/instituicoes")
public class InstituicaoController {

    private final InstituicaoService instituicaoService;
    private final AvaliacaoInstituicaoService avaliacaoService;

    public InstituicaoController(InstituicaoService instituicaoService, AvaliacaoInstituicaoService avaliacaoService) {
        this.instituicaoService = instituicaoService;
        this.avaliacaoService = avaliacaoService;
    }

    @GetMapping
    public List<InstituicaoResponse> listar() {
        return instituicaoService.listar();
    }

    // A pagina publica da instituicao e aberta pelo codigo publico, nunca pelo id interno.
    @GetMapping("/{codigo}")
    public InstituicaoResponse detalhe(@PathVariable String codigo) {
        return instituicaoService.buscarDetalhe(codigo);
    }

    @GetMapping("/{id}/avaliacoes")
    public AvaliacoesInstituicaoResponse avaliacoes(@PathVariable Long id) {
        return avaliacaoService.listar(id);
    }

    @PutMapping("/{id}/avaliacoes/minha")
    public AvaliacaoInstituicaoResponse avaliar(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                @PathVariable Long id,
                                                @Valid @RequestBody AvaliacaoInstituicaoRequest request) {
        return avaliacaoService.salvar(principal.getUsuario(), id, request);
    }

    @DeleteMapping("/{id}/avaliacoes/minha")
    public ResponseEntity<Void> excluirAvaliacao(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                 @PathVariable Long id) {
        avaliacaoService.excluir(principal.getUsuario(), id);
        return ResponseEntity.noContent().build();
    }
}
