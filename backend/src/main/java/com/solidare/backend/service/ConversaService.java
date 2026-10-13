package com.solidare.backend.service;

import com.solidare.backend.dto.ConversaResponse;
import com.solidare.backend.dto.MensagemResponse;
import com.solidare.backend.exception.AcessoNegadoException;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.model.Conversa;
import com.solidare.backend.model.Doador;
import com.solidare.backend.model.Mensagem;
import com.solidare.backend.model.Ong;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.repository.ConversaRepository;
import com.solidare.backend.repository.DoadorRepository;
import com.solidare.backend.repository.InscricaoRepository;
import com.solidare.backend.repository.MensagemRepository;
import com.solidare.backend.repository.OngRepository;
import com.solidare.backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ConversaService {

    private final ConversaRepository conversaRepository;
    private final MensagemRepository mensagemRepository;
    private final UsuarioRepository usuarioRepository;
    private final OngRepository ongRepository;
    private final DoadorRepository doadorRepository;
    private final InscricaoRepository inscricaoRepository;

    public ConversaService(ConversaRepository conversaRepository, MensagemRepository mensagemRepository,
                            UsuarioRepository usuarioRepository, OngRepository ongRepository,
                            DoadorRepository doadorRepository, InscricaoRepository inscricaoRepository) {
        this.conversaRepository = conversaRepository;
        this.mensagemRepository = mensagemRepository;
        this.usuarioRepository = usuarioRepository;
        this.ongRepository = ongRepository;
        this.doadorRepository = doadorRepository;
        this.inscricaoRepository = inscricaoRepository;
    }

    public List<ConversaResponse> listarConversas(Usuario usuario) {
        List<Conversa> conversas = ongRepository.findById(usuario.getId()).isPresent()
                ? conversaRepository.findByOngIdOrderByCriadaEmDesc(usuario.getId())
                : conversaRepository.findByDoadorIdOrderByCriadaEmDesc(usuario.getId());
        return conversas.stream()
                .map(c -> ConversaResponse.from(c, mensagemRepository.findFirstByConversaIdOrderByEnviadaEmDesc(c.getId()).orElse(null)))
                .collect(Collectors.toList());
    }

    @Transactional
    public ConversaResponse obterOuCriarConversa(Usuario usuario, Long ongId) {
        Doador doador = doadorRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessException("Apenas doadores podem iniciar uma conversa com uma instituição"));
        usuarioRepository.findById(ongId)
                .orElseThrow(() -> new ResourceNotFoundException("Instituição não encontrada: " + ongId));
        Ong ong = ongRepository.findById(ongId)
                .orElseThrow(() -> new BusinessException("O destinatário informado não é uma instituição"));
        Conversa conversa = conversaRepository.findByDoadorIdAndOngId(doador.getId(), ongId)
                .orElseGet(() -> conversaRepository.save(Conversa.builder().doador(doador).ong(ong).build()));
        return ConversaResponse.from(conversa, mensagemRepository.findFirstByConversaIdOrderByEnviadaEmDesc(conversa.getId()).orElse(null));
    }

    // A instituicao so inicia conversa com voluntarios que se inscreveram em alguma de suas vagas.
    @Transactional
    public ConversaResponse obterOuCriarConversaComVoluntario(Usuario usuario, Long doadorId) {
        Ong ong = ongRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessException("Apenas instituições podem iniciar conversa com um voluntário"));
        Doador doador = doadorRepository.findById(doadorId)
                .orElseThrow(() -> new ResourceNotFoundException("Voluntário não encontrado: " + doadorId));
        if (!inscricaoRepository.existsByVoluntarioIdAndVagaOngId(doadorId, ong.getId())) {
            throw new AcessoNegadoException("Este voluntário não se inscreveu em nenhuma vaga da sua instituição");
        }
        Conversa conversa = conversaRepository.findByDoadorIdAndOngId(doador.getId(), ong.getId())
                .orElseGet(() -> conversaRepository.save(Conversa.builder().doador(doador).ong(ong).build()));
        return ConversaResponse.from(conversa, mensagemRepository.findFirstByConversaIdOrderByEnviadaEmDesc(conversa.getId()).orElse(null));
    }

    public List<MensagemResponse> listarMensagens(Usuario usuario, Long conversaId) {
        Conversa conversa = buscarConversaParticipante(usuario, conversaId);
        return mensagemRepository.findByConversaIdOrderByEnviadaEmAsc(conversa.getId()).stream()
                .map(MensagemResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public MensagemResponse enviarMensagem(Usuario usuario, Long conversaId, String texto, String imagemUrl) {
        boolean semTexto = texto == null || texto.isBlank();
        boolean semImagem = imagemUrl == null || imagemUrl.isBlank();
        if (semTexto && semImagem) {
            throw new BusinessException("Envie um texto ou uma imagem");
        }
        Conversa conversa = buscarConversaParticipante(usuario, conversaId);
        Mensagem mensagem = Mensagem.builder()
                .conversa(conversa)
                .autor(usuario)
                .texto(semTexto ? null : texto)
                .imagemUrl(semImagem ? null : imagemUrl)
                .build();
        return MensagemResponse.from(mensagemRepository.save(mensagem));
    }

    private Conversa buscarConversaParticipante(Usuario usuario, Long conversaId) {
        Conversa conversa = conversaRepository.findById(conversaId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversa não encontrada: " + conversaId));
        boolean participante = conversa.getDoador().getId().equals(usuario.getId())
                || conversa.getOng().getId().equals(usuario.getId());
        if (!participante) {
            throw new AcessoNegadoException("Esta conversa não pertence a você");
        }
        return conversa;
    }
}
