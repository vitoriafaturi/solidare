package com.solidare.backend.service;

import com.solidare.backend.dto.AvaliacaoInstituicaoRequest;
import com.solidare.backend.dto.AvaliacaoInstituicaoResponse;
import com.solidare.backend.dto.AvaliacoesInstituicaoResponse;
import com.solidare.backend.dto.ResumoAvaliacoes;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.model.AvaliacaoInstituicao;
import com.solidare.backend.model.Doador;
import com.solidare.backend.model.Ong;
import com.solidare.backend.model.TipoUsuario;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.repository.AvaliacaoInstituicaoRepository;
import com.solidare.backend.repository.DoadorRepository;
import com.solidare.backend.repository.OngRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class AvaliacaoInstituicaoService {

    private final AvaliacaoInstituicaoRepository avaliacaoRepository;
    private final AvaliacaoInscricaoService avaliacaoInscricaoService;
    private final OngRepository ongRepository;
    private final DoadorRepository doadorRepository;

    public AvaliacaoInstituicaoService(AvaliacaoInstituicaoRepository avaliacaoRepository,
                                       AvaliacaoInscricaoService avaliacaoInscricaoService,
                                       OngRepository ongRepository, DoadorRepository doadorRepository) {
        this.avaliacaoRepository = avaliacaoRepository;
        this.avaliacaoInscricaoService = avaliacaoInscricaoService;
        this.ongRepository = ongRepository;
        this.doadorRepository = doadorRepository;
    }

    // Junta as avaliacoes feitas direto na pagina da instituicao com as feitas ao fim de um voluntariado.
    @Transactional(readOnly = true)
    public AvaliacoesInstituicaoResponse listar(Long ongId) {
        if (!ongRepository.existsById(ongId)) {
            throw new ResourceNotFoundException("Instituição não encontrada: " + ongId);
        }
        List<AvaliacaoInstituicaoResponse> avaliacoes = Stream.concat(
                        avaliacaoRepository.findByOngIdOrderByCriadaEmDesc(ongId).stream().map(AvaliacaoInstituicaoResponse::from),
                        avaliacaoInscricaoService.avaliacoesDaOng(ongId).stream())
                .sorted(Comparator.comparing(AvaliacaoInstituicaoResponse::criadaEm).reversed())
                .collect(Collectors.toList());
        Double media = avaliacoes.isEmpty()
                ? null
                : avaliacoes.stream().mapToInt(AvaliacaoInstituicaoResponse::nota).average().orElse(0);
        return new AvaliacoesInstituicaoResponse(media, avaliacoes.size(), avaliacoes);
    }

    @Transactional(readOnly = true)
    public Map<Long, ResumoAvaliacoes> resumoPorOng() {
        Map<Long, ResumoAvaliacoes> resumos = new HashMap<>(avaliacaoInscricaoService.somaPorOng());
        for (Object[] linha : avaliacaoRepository.somarNotasPorOng()) {
            ResumoAvaliacoes diretas = ResumoAvaliacoes.deSoma(((Number) linha[1]).longValue(), ((Number) linha[2]).longValue());
            resumos.merge((Long) linha[0], diretas, ResumoAvaliacoes::somar);
        }
        return resumos;
    }

    // Cada doador tem uma unica avaliacao por instituicao: enviar de novo substitui a anterior.
    @Transactional
    public AvaliacaoInstituicaoResponse salvar(Usuario usuario, Long ongId, AvaliacaoInstituicaoRequest request) {
        if (!TipoUsuario.DOADOR.equals(usuario.getTipo().getNome())) {
            throw new BusinessException("Somente doadores podem avaliar instituições");
        }
        Ong ong = ongRepository.findById(ongId)
                .orElseThrow(() -> new ResourceNotFoundException("Instituição não encontrada: " + ongId));
        Doador doador = doadorRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessException("Doador não encontrado"));

        AvaliacaoInstituicao avaliacao = avaliacaoRepository.findByOngIdAndAutorId(ongId, doador.getId())
                .orElseGet(() -> AvaliacaoInstituicao.builder().ong(ong).autor(doador).build());
        String comentario = request.comentario() == null ? null : request.comentario().trim();
        avaliacao.setNota(request.nota());
        avaliacao.setComentario(comentario == null || comentario.isEmpty() ? null : comentario);
        avaliacao.setFotoUrl(request.fotoUrl() == null || request.fotoUrl().isBlank() ? null : request.fotoUrl());
        avaliacao.setCriadaEm(LocalDateTime.now());
        return AvaliacaoInstituicaoResponse.from(avaliacaoRepository.save(avaliacao));
    }

    @Transactional
    public void excluir(Usuario usuario, Long ongId) {
        AvaliacaoInstituicao avaliacao = avaliacaoRepository.findByOngIdAndAutorId(ongId, usuario.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Avaliação não encontrada"));
        avaliacaoRepository.delete(avaliacao);
    }
}
