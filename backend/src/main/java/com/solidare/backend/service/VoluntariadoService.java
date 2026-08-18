package com.solidare.backend.service;

import com.solidare.backend.dto.*;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.model.*;
import com.solidare.backend.repository.InscricaoRepository;
import com.solidare.backend.repository.VagaVoluntariadoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class VoluntariadoService {

    private final VagaVoluntariadoRepository vagaRepository;
    private final InscricaoRepository inscricaoRepository;

    public VoluntariadoService(VagaVoluntariadoRepository vagaRepository, InscricaoRepository inscricaoRepository) {
        this.vagaRepository = vagaRepository;
        this.inscricaoRepository = inscricaoRepository;
    }

    public List<VagaResponse> listarVagas(String categoria) {
        List<VagaVoluntariado> vagas = (categoria == null || categoria.isBlank() || "todas".equalsIgnoreCase(categoria))
                ? vagaRepository.findAll()
                : vagaRepository.findByCategoriaIgnoreCase(categoria);
        return vagas.stream().map(this::montarResposta).collect(Collectors.toList());
    }

    private VagaResponse montarResposta(VagaVoluntariado vaga) {
        List<Inscricao> inscricoes = inscricaoRepository.findByVagaId(vaga.getId()).stream()
                .filter(i -> i.getStatus() != StatusInscricao.CANCELADA)
                .collect(Collectors.toList());
        List<String> avataresIniciais = inscricoes.stream()
                .map(i -> iniciais(i.getVoluntario().getNome()))
                .limit(3)
                .collect(Collectors.toList());
        return VagaResponse.from(vaga, inscricoes.size(), avataresIniciais);
    }

    private String iniciais(String nome) {
        if (nome == null || nome.isBlank()) {
            return "?";
        }
        return nome.trim().substring(0, 1).toUpperCase();
    }

    @Transactional
    public VagaResponse criarVaga(Usuario ong, VagaCreateRequest request) {
        if (ong.getTipo() != TipoUsuario.ONG) {
            throw new BusinessException("Apenas instituicoes podem publicar vagas de voluntariado");
        }
        VagaVoluntariado vaga = VagaVoluntariado.builder()
                .titulo(request.titulo())
                .categoria(request.categoria())
                .modalidade(request.modalidade())
                .horario(request.horario())
                .local(request.local())
                .descricao(request.descricao())
                .ong(ong)
                .build();
        return montarResposta(vagaRepository.save(vaga));
    }

    @Transactional
    public InscricaoResponse inscrever(Usuario voluntario, Long vagaId) {
        VagaVoluntariado vaga = vagaRepository.findById(vagaId)
                .orElseThrow(() -> new ResourceNotFoundException("Vaga nao encontrada: " + vagaId));

        if (vaga.getOng().getId().equals(voluntario.getId())) {
            throw new BusinessException("Uma instituicao nao pode se inscrever na propria vaga");
        }

        inscricaoRepository.findByVoluntarioIdAndVagaId(voluntario.getId(), vagaId).ifPresent(i -> {
            throw new BusinessException("Voce ja esta inscrito nesta vaga");
        });

        Inscricao inscricao = Inscricao.builder()
                .voluntario(voluntario)
                .vaga(vaga)
                .status(StatusInscricao.PENDENTE)
                .build();
        return InscricaoResponse.from(inscricaoRepository.save(inscricao));
    }

    public List<InscricaoResponse> minhasInscricoes(Long voluntarioId) {
        return inscricaoRepository.findByVoluntarioIdOrderByCriadaEmDesc(voluntarioId).stream()
                .map(InscricaoResponse::from)
                .collect(Collectors.toList());
    }

    public List<InscricaoResponse> inscricoesPorOng(Long ongId) {
        return inscricaoRepository.findByVagaOngId(ongId).stream()
                .map(InscricaoResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public InscricaoResponse atualizarStatus(Usuario ong, Long inscricaoId, StatusInscricao novoStatus) {
        Inscricao inscricao = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscricao nao encontrada: " + inscricaoId));
        if (!inscricao.getVaga().getOng().getId().equals(ong.getId())) {
            throw new BusinessException("Esta vaga nao pertence a sua instituicao");
        }
        inscricao.setStatus(novoStatus);
        return InscricaoResponse.from(inscricaoRepository.save(inscricao));
    }

    @Transactional
    public InscricaoResponse avaliar(Usuario voluntario, Long inscricaoId, Integer nota) {
        Inscricao inscricao = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscricao nao encontrada: " + inscricaoId));
        if (!inscricao.getVoluntario().getId().equals(voluntario.getId())) {
            throw new BusinessException("Esta inscricao nao pertence a voce");
        }
        if (inscricao.getStatus() != StatusInscricao.CONCLUIDA) {
            throw new BusinessException("Somente voluntariados concluidos podem ser avaliados");
        }
        inscricao.setAvaliacao(nota);
        return InscricaoResponse.from(inscricaoRepository.save(inscricao));
    }
}
