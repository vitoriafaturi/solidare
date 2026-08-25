package com.solidare.backend.service;

import com.solidare.backend.dto.*;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.model.*;
import com.solidare.backend.repository.InscricaoRepository;
import com.solidare.backend.repository.VagaVoluntariadoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class VoluntariadoService {

    private static final long PERIODO_MAXIMO_DIAS = 7;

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

    public VagaResponse buscarVaga(Long id) {
        VagaVoluntariado vaga = vagaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vaga nao encontrada: " + id));
        return montarResposta(vaga);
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
        if (!request.periodoFim().isAfter(request.periodoInicio())) {
            throw new BusinessException("O fim do periodo deve ser posterior ao inicio");
        }
        if (Duration.between(request.periodoInicio(), request.periodoFim()).toDays() > PERIODO_MAXIMO_DIAS) {
            throw new BusinessException("O periodo da vaga deve ser de no maximo " + PERIODO_MAXIMO_DIAS + " dias");
        }
        VagaVoluntariado vaga = VagaVoluntariado.builder()
                .titulo(request.titulo())
                .categoria(request.categoria())
                .modalidade(request.modalidade())
                .periodoInicio(request.periodoInicio())
                .periodoFim(request.periodoFim())
                .cep(request.cep())
                .rua(request.rua())
                .numero(request.numero())
                .complemento(request.complemento())
                .bairro(request.bairro())
                .cidade(request.cidade())
                .estado(request.estado())
                .descricao(request.descricao())
                .requisitos(request.requisitos())
                .inscricoesAte(request.inscricoesAte())
                .totalVagas(request.totalVagas() != null ? request.totalVagas() : 10)
                .ong(ong)
                .build();
        if (request.imagens() != null) {
            for (String url : request.imagens()) {
                if (url != null && !url.isBlank()) {
                    vaga.getImagens().add(ImagemVaga.builder().vaga(vaga).url(url).build());
                }
            }
        }
        return montarResposta(vagaRepository.save(vaga));
    }

    @Transactional
    public InscricaoResponse inscrever(Usuario voluntario, Long vagaId, LocalDateTime horarioInicio, LocalDateTime horarioFim) {
        if (voluntario.getTipo() != TipoUsuario.DOADOR) {
            throw new BusinessException("Perfis de instituicao nao podem se inscrever em vagas de voluntariado");
        }

        if (!horarioFim.isAfter(horarioInicio)) {
            throw new BusinessException("O horario final deve ser posterior ao horario inicial");
        }

        VagaVoluntariado vaga = vagaRepository.findById(vagaId)
                .orElseThrow(() -> new ResourceNotFoundException("Vaga nao encontrada: " + vagaId));

        if (vaga.getPeriodoInicio() != null && vaga.getPeriodoFim() != null
                && (horarioInicio.isBefore(vaga.getPeriodoInicio()) || horarioFim.isAfter(vaga.getPeriodoFim()))) {
            throw new BusinessException("O horario escolhido esta fora do periodo disponivel para esta vaga");
        }

        inscricaoRepository.findByVoluntarioIdAndVagaId(voluntario.getId(), vagaId).ifPresent(i -> {
            throw new BusinessException("Voce ja esta inscrito nesta vaga");
        });

        Inscricao inscricao = Inscricao.builder()
                .voluntario(voluntario)
                .vaga(vaga)
                .status(StatusInscricao.PENDENTE)
                .horarioInicio(horarioInicio)
                .horarioFim(horarioFim)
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
