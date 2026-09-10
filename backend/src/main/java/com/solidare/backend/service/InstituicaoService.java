package com.solidare.backend.service;

import com.solidare.backend.dto.InstituicaoResponse;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.repository.OngRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class InstituicaoService {

    private final OngRepository ongRepository;

    public InstituicaoService(OngRepository ongRepository) {
        this.ongRepository = ongRepository;
    }

    public List<InstituicaoResponse> listar() {
        return ongRepository.findAll().stream()
                .map(InstituicaoResponse::resumo)
                .collect(Collectors.toList());
    }

    public InstituicaoResponse buscarDetalhe(Long id) {
        return ongRepository.findById(id)
                .map(InstituicaoResponse::detalhe)
                .orElseThrow(() -> new ResourceNotFoundException("Instituicao nao encontrada: " + id));
    }
}
