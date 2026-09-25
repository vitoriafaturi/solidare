package com.solidare.backend.service;

import com.solidare.backend.dto.AvaliacaoInstituicaoRequest;
import com.solidare.backend.dto.AvaliacaoInstituicaoResponse;
import com.solidare.backend.dto.AvaliacoesInstituicaoResponse;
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
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AvaliacaoInstituicaoService {

    private final AvaliacaoInstituicaoRepository avaliacaoRepository;
    private final OngRepository ongRepository;
    private final DoadorRepository doadorRepository;

    public AvaliacaoInstituicaoService(AvaliacaoInstituicaoRepository avaliacaoRepository,
                                       OngRepository ongRepository, DoadorRepository doadorRepository) {
        this.avaliacaoRepository = avaliacaoRepository;
        this.ongRepository = ongRepository;
        this.doadorRepository = doadorRepository;
    }

    @Transactional(readOnly = true)
    public AvaliacoesInstituicaoResponse listar(Long ongId) {
        if (!ongRepository.existsById(ongId)) {
            throw new ResourceNotFoundException("Instituicao nao encontrada: " + ongId);
        }
        List<AvaliacaoInstituicaoResponse> avaliacoes = avaliacaoRepository.findByOngIdOrderByCriadaEmDesc(ongId).stream()
                .map(AvaliacaoInstituicaoResponse::from)
                .collect(Collectors.toList());
        Double media = avaliacoes.isEmpty()
                ? null
                : avaliacoes.stream().mapToInt(AvaliacaoInstituicaoResponse::nota).average().orElse(0);
        return new AvaliacoesInstituicaoResponse(media, avaliacoes.size(), avaliacoes);
    }

    // Cada doador tem uma unica avaliacao por instituicao: enviar de novo substitui a anterior.
    @Transactional
    public AvaliacaoInstituicaoResponse salvar(Usuario usuario, Long ongId, AvaliacaoInstituicaoRequest request) {
        if (!TipoUsuario.DOADOR.equals(usuario.getTipo().getNome())) {
            throw new BusinessException("Somente doadores podem avaliar instituicoes");
        }
        Ong ong = ongRepository.findById(ongId)
                .orElseThrow(() -> new ResourceNotFoundException("Instituicao nao encontrada: " + ongId));
        Doador doador = doadorRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessException("Doador nao encontrado"));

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
                .orElseThrow(() -> new ResourceNotFoundException("Avaliacao nao encontrada"));
        avaliacaoRepository.delete(avaliacao);
    }
}
