package com.solidare.backend.service;

import com.solidare.backend.dto.InstituicaoResponse;
import com.solidare.backend.dto.ResumoAvaliacoes;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.repository.OngRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class InstituicaoService {

    private final OngRepository ongRepository;
    private final AvaliacaoInstituicaoService avaliacaoService;

    public InstituicaoService(OngRepository ongRepository, AvaliacaoInstituicaoService avaliacaoService) {
        this.ongRepository = ongRepository;
        this.avaliacaoService = avaliacaoService;
    }

    public List<InstituicaoResponse> listar() {
        Map<Long, ResumoAvaliacoes> avaliacoes = avaliacaoService.resumoPorOng();
        return ongRepository.findAll().stream()
                .map(ong -> InstituicaoResponse.resumo(ong, avaliacoes.getOrDefault(ong.getId(), ResumoAvaliacoes.VAZIO)))
                .collect(Collectors.toList());
    }

    public InstituicaoResponse buscarDetalhe(String codigo) {
        Map<Long, ResumoAvaliacoes> avaliacoes = avaliacaoService.resumoPorOng();
        return ongRepository.findByCodigo(codigo)
                .map(ong -> InstituicaoResponse.detalhe(ong, avaliacoes.getOrDefault(ong.getId(), ResumoAvaliacoes.VAZIO)))
                .orElseThrow(() -> new ResourceNotFoundException("Instituição não encontrada"));
    }
}
