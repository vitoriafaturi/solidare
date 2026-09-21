package com.solidare.backend.service;

import com.solidare.backend.dto.*;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.model.*;
import com.solidare.backend.repository.AtualizacaoCampanhaRepository;
import com.solidare.backend.repository.CampanhaRepository;
import com.solidare.backend.repository.CategoriaCampanhaRepository;
import com.solidare.backend.repository.DoacaoRepository;
import com.solidare.backend.repository.DocumentoPrestacaoContasRepository;
import com.solidare.backend.repository.OngRepository;
import com.solidare.backend.repository.StatusCampanhaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class CampanhaService {

    private final CampanhaRepository campanhaRepository;
    private final DoacaoRepository doacaoRepository;
    private final AtualizacaoCampanhaRepository atualizacaoRepository;
    private final DocumentoPrestacaoContasRepository documentoRepository;
    private final OngRepository ongRepository;
    private final CategoriaCampanhaRepository categoriaCampanhaRepository;
    private final StatusCampanhaRepository statusCampanhaRepository;

    public CampanhaService(CampanhaRepository campanhaRepository, DoacaoRepository doacaoRepository,
                            AtualizacaoCampanhaRepository atualizacaoRepository,
                            DocumentoPrestacaoContasRepository documentoRepository,
                            OngRepository ongRepository, CategoriaCampanhaRepository categoriaCampanhaRepository,
                            StatusCampanhaRepository statusCampanhaRepository) {
        this.campanhaRepository = campanhaRepository;
        this.doacaoRepository = doacaoRepository;
        this.atualizacaoRepository = atualizacaoRepository;
        this.documentoRepository = documentoRepository;
        this.ongRepository = ongRepository;
        this.categoriaCampanhaRepository = categoriaCampanhaRepository;
        this.statusCampanhaRepository = statusCampanhaRepository;
    }

    public List<CampanhaResponse> listar(String categoria) {
        List<Campanha> campanhas = (categoria == null || categoria.isBlank())
                ? campanhaRepository.findAll()
                : campanhaRepository.findByCategoria_NomeIgnoreCase(categoria);

        return campanhas.stream()
                .map(c -> CampanhaResponse.resumo(c, contarDoadores(c)))
                .collect(Collectors.toList());
    }

    public List<CampanhaResponse> listarDestaques() {
        return campanhaRepository.findTop6ByOrderByCriadaEmDesc().stream()
                .map(c -> CampanhaResponse.resumo(c, contarDoadores(c)))
                .collect(Collectors.toList());
    }

    public List<CampanhaResponse> listarPorOng(Long ongId) {
        return campanhaRepository.findByOngId(ongId).stream()
                .map(c -> CampanhaResponse.resumo(c, contarDoadores(c)))
                .collect(Collectors.toList());
    }

    public CampanhaResponse buscarDetalhe(Long id) {
        Campanha campanha = buscarEntidade(id);
        List<AtualizacaoResponse> atualizacoes = atualizacaoRepository.findByCampanhaIdOrderByDataDesc(id)
                .stream().map(AtualizacaoResponse::from).collect(Collectors.toList());
        List<DocumentoResponse> documentos = documentoRepository.findByCampanhaIdOrderByDataDesc(id)
                .stream().map(DocumentoResponse::from).collect(Collectors.toList());
        return CampanhaResponse.detalhe(campanha, contarDoadores(campanha), atualizacoes, documentos);
    }

    Campanha buscarEntidade(Long id) {
        return campanhaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campanha nao encontrada: " + id));
    }

    @Transactional
    public CampanhaResponse criar(Usuario usuario, CampanhaCreateRequest request) {
        Ong ong = exigirOng(usuario);
        CategoriaCampanha categoria = categoriaCampanhaRepository.findByNomeIgnoreCase(request.categoria())
                .orElseThrow(() -> new BusinessException("Categoria invalida: " + request.categoria()));
        StatusCampanha ativa = statusCampanhaRepository.findByNome(StatusCampanha.ATIVA)
                .orElseThrow(() -> new IllegalStateException("Status ATIVA nao cadastrado"));

        Campanha campanha = Campanha.builder()
                .titulo(request.titulo())
                .descricao(request.descricao())
                .categoria(categoria)
                .metaValor(request.metaValor())
                .imagemUrl(request.imagemUrl())
                .qrCodePixUrl(request.qrCodePixUrl())
                .prazo(request.prazo())
                .status(ativa)
                .ong(ong)
                .build();
        campanha = campanhaRepository.save(campanha);
        return CampanhaResponse.resumo(campanha, 0);
    }

    @Transactional
    public AtualizacaoResponse adicionarAtualizacao(Usuario usuario, Long campanhaId, AtualizacaoRequest request) {
        Campanha campanha = buscarEntidade(campanhaId);
        exigirDonaDaCampanha(usuario, campanha);
        AtualizacaoCampanha atualizacao = AtualizacaoCampanha.builder()
                .campanha(campanha)
                .data(request.data())
                .texto(request.texto())
                .imagemUrl(request.imagemUrl())
                .build();
        return AtualizacaoResponse.from(atualizacaoRepository.save(atualizacao));
    }

    @Transactional
    public DocumentoResponse adicionarDocumento(Usuario usuario, Long campanhaId, DocumentoRequest request) {
        Campanha campanha = buscarEntidade(campanhaId);
        exigirDonaDaCampanha(usuario, campanha);
        DocumentoPrestacaoContas documento = DocumentoPrestacaoContas.builder()
                .campanha(campanha)
                .descricao(request.descricao())
                .valor(request.valor())
                .data(request.data())
                .imagemUrl(request.imagemUrl())
                .build();
        return DocumentoResponse.from(documentoRepository.save(documento));
    }

    private int contarDoadores(Campanha campanha) {
        Set<Long> doadores = doacaoRepository.findByCampanhaIdOrderByCriadaEmDesc(campanha.getId()).stream()
                .filter(d -> StatusDoacao.CONFIRMADA.equals(d.getStatus().getNome()))
                .map(d -> d.getDoador().getId())
                .collect(Collectors.toSet());
        return doadores.size();
    }

    private Ong exigirOng(Usuario usuario) {
        return ongRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessException("Apenas contas de instituicao podem realizar esta acao"));
    }

    private void exigirDonaDaCampanha(Usuario usuario, Campanha campanha) {
        Ong ong = exigirOng(usuario);
        if (!campanha.getOng().getId().equals(ong.getId())) {
            throw new BusinessException("Esta campanha nao pertence a sua instituicao");
        }
    }
}
