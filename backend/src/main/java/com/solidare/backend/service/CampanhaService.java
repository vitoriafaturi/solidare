package com.solidare.backend.service;

import com.solidare.backend.dto.*;
import com.solidare.backend.exception.AcessoNegadoException;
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
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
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
    private final NotificacaoService notificacaoService;

    public CampanhaService(CampanhaRepository campanhaRepository, DoacaoRepository doacaoRepository,
                            AtualizacaoCampanhaRepository atualizacaoRepository,
                            DocumentoPrestacaoContasRepository documentoRepository,
                            OngRepository ongRepository, CategoriaCampanhaRepository categoriaCampanhaRepository,
                            StatusCampanhaRepository statusCampanhaRepository,
                            NotificacaoService notificacaoService) {
        this.notificacaoService = notificacaoService;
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

    public CampanhaResponse buscarDetalhe(String codigo) {
        Campanha campanha = campanhaRepository.findByCodigo(codigo)
                .orElseThrow(() -> new ResourceNotFoundException("Campanha não encontrada"));
        Long id = campanha.getId();
        List<AtualizacaoResponse> atualizacoes = atualizacaoRepository.findByCampanhaIdOrderByDataDesc(id)
                .stream().map(AtualizacaoResponse::from).collect(Collectors.toList());
        List<DocumentoResponse> documentos = documentoRepository.findByCampanhaIdOrderByDataDesc(id)
                .stream().map(DocumentoResponse::from).collect(Collectors.toList());
        return CampanhaResponse.detalhe(campanha, contarDoadores(campanha), atualizacoes, documentos);
    }

    Campanha buscarEntidade(Long id) {
        return campanhaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campanha não encontrada"));
    }

    @Transactional
    public CampanhaResponse criar(Usuario usuario, CampanhaCreateRequest request) {
        Ong ong = exigirOng(usuario);
        if (request.prazo() != null && !request.prazo().isAfter(LocalDate.now())) {
            throw new BusinessException("O prazo da campanha deve ser uma data futura");
        }
        CategoriaCampanha categoria = categoriaCampanhaRepository.findByNomeIgnoreCase(request.categoria())
                .orElseThrow(() -> new BusinessException("Categoria inválida: " + request.categoria()));
        StatusCampanha ativa = statusCampanhaRepository.findByNome(StatusCampanha.ATIVA)
                .orElseThrow(() -> new IllegalStateException("Status ATIVA não cadastrado"));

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
        LocalDate criacao = campanha.getCriadaEm().toLocalDate();
        if (request.data().isBefore(criacao) || request.data().isAfter(LocalDate.now())) {
            throw new BusinessException("A data da atualização deve estar entre a criação da campanha e hoje");
        }
        AtualizacaoCampanha atualizacao = AtualizacaoCampanha.builder()
                .campanha(campanha)
                .data(request.data())
                .texto(request.texto())
                .imagemUrl(request.imagemUrl())
                .build();
        AtualizacaoCampanha salva = atualizacaoRepository.save(atualizacao);
        notificacaoService.campanhaPublicacao(campanha, doadoresConfirmados(campanha), false);
        return AtualizacaoResponse.from(salva);
    }

    @Transactional
    public DocumentoResponse adicionarDocumento(Usuario usuario, Long campanhaId, DocumentoRequest request) {
        Campanha campanha = buscarEntidade(campanhaId);
        exigirDonaDaCampanha(usuario, campanha);
        if (request.data().isAfter(LocalDate.now())) {
            throw new BusinessException("A data do documento não pode ser futura");
        }
        DocumentoPrestacaoContas documento = DocumentoPrestacaoContas.builder()
                .campanha(campanha)
                .descricao(request.descricao())
                .valor(request.valor())
                .data(request.data())
                .imagemUrl(request.imagemUrl())
                .build();
        DocumentoPrestacaoContas salvo = documentoRepository.save(documento);
        notificacaoService.campanhaPublicacao(campanha, doadoresConfirmados(campanha), true);
        return DocumentoResponse.from(salvo);
    }

    // Roda ao subir a aplicacao e todo dia logo apos a meia-noite.
    // Campanhas com prazo vencido so encerram de fato quando nao ha doacoes pendentes de analise.
    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(cron = "0 1 0 * * *")
    @Transactional
    public void encerrarCampanhasVencidas() {
        campanhaRepository.findByStatus_NomeAndPrazoBefore(StatusCampanha.ATIVA, LocalDate.now())
                .forEach(this::encerrarSeSemPendentes);
    }

    /**
     * Encerra a campanha quando o prazo venceu ou a meta foi atingida e nao ha mais doacoes pendentes.
     * Enquanto houver pendentes ela fica ativa, sem aceitar novas doacoes, aguardando a analise da instituicao.
     */
    @Transactional
    public void encerrarSeSemPendentes(Campanha campanha) {
        if (!StatusCampanha.ATIVA.equals(campanha.getStatus().getNome()) || !encerramentoDevido(campanha)) {
            return;
        }
        if (doacaoRepository.countByCampanhaIdAndStatus_Nome(campanha.getId(), StatusDoacao.PENDENTE) == 0) {
            encerrar(campanha);
        } else if (metaAtingida(campanha)) {
            notificacaoService.metaComPendentes(campanha);
        } else {
            notificacaoService.prazoComPendentes(campanha);
        }
    }

    void encerrar(Campanha campanha) {
        StatusCampanha encerrada = statusCampanhaRepository.findByNome(StatusCampanha.ENCERRADA)
                .orElseThrow(() -> new IllegalStateException("Status ENCERRADA não cadastrado"));
        campanha.setStatus(encerrada);
        campanha.setEncerradaEm(LocalDate.now());
        notificacaoService.campanhaEncerrada(campanha);
    }

    static boolean prazoVencido(Campanha campanha) {
        return campanha.getPrazo() != null && campanha.getPrazo().isBefore(LocalDate.now());
    }

    static boolean metaAtingida(Campanha campanha) {
        return campanha.getValorArrecadado() != null && campanha.getMetaValor() != null
                && campanha.getValorArrecadado().compareTo(campanha.getMetaValor()) >= 0;
    }

    /** Prazo vencido ou meta atingida: a campanha nao aceita mais doacoes, mesmo que ainda tenha pendentes. */
    static boolean encerramentoDevido(Campanha campanha) {
        return prazoVencido(campanha) || metaAtingida(campanha);
    }

    private List<Usuario> doadoresConfirmados(Campanha campanha) {
        return doacaoRepository.findByCampanhaIdOrderByCriadaEmDesc(campanha.getId()).stream()
                .filter(d -> StatusDoacao.CONFIRMADA.equals(d.getStatus().getNome()))
                .map(d -> d.getDoador().getUsuario())
                .collect(Collectors.toMap(Usuario::getId, u -> u, (a, b) -> a, java.util.LinkedHashMap::new))
                .values().stream().toList();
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
                .orElseThrow(() -> new AcessoNegadoException("Apenas contas de instituição podem realizar esta ação"));
    }

    private void exigirDonaDaCampanha(Usuario usuario, Campanha campanha) {
        Ong ong = exigirOng(usuario);
        if (!campanha.getOng().getId().equals(ong.getId())) {
            throw new AcessoNegadoException("Esta campanha não pertence à sua instituição");
        }
    }
}
