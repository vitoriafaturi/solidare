package com.solidare.backend.controller;

import com.solidare.backend.dto.InstituicaoResponse;
import com.solidare.backend.service.InstituicaoService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/instituicoes")
public class InstituicaoController {

    private final InstituicaoService instituicaoService;

    public InstituicaoController(InstituicaoService instituicaoService) {
        this.instituicaoService = instituicaoService;
    }

    @GetMapping
    public List<InstituicaoResponse> listar() {
        return instituicaoService.listar();
    }

    @GetMapping("/{id}")
    public InstituicaoResponse detalhe(@PathVariable Long id) {
        return instituicaoService.buscarDetalhe(id);
    }
}
