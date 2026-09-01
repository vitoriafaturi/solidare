package com.solidare.backend.service;

import com.solidare.backend.dto.ConversaResponse;
import com.solidare.backend.dto.MensagemResponse;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.model.Conversa;
import com.solidare.backend.model.Mensagem;
import com.solidare.backend.model.TipoUsuario;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.repository.ConversaRepository;
import com.solidare.backend.repository.MensagemRepository;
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

    public ConversaService(ConversaRepository conversaRepository, MensagemRepository mensagemRepository,
                            UsuarioRepository usuarioRepository) {
        this.conversaRepository = conversaRepository;
        this.mensagemRepository = mensagemRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<ConversaResponse> listarConversas(Usuario usuario) {
        List<Conversa> conversas = usuario.getTipo() == TipoUsuario.ONG
                ? conversaRepository.findByOngIdOrderByCriadaEmDesc(usuario.getId())
                : conversaRepository.findByDoadorIdOrderByCriadaEmDesc(usuario.getId());
        return conversas.stream()
                .map(c -> ConversaResponse.from(c, mensagemRepository.findFirstByConversaIdOrderByEnviadaEmDesc(c.getId()).orElse(null)))
                .collect(Collectors.toList());
    }

    @Transactional
    public ConversaResponse obterOuCriarConversa(Usuario doador, Long ongId) {
        if (doador.getTipo() != TipoUsuario.DOADOR) {
            throw new BusinessException("Apenas doadores podem iniciar uma conversa com uma instituicao");
        }
        Usuario ong = usuarioRepository.findById(ongId)
                .orElseThrow(() -> new ResourceNotFoundException("Instituicao nao encontrada: " + ongId));
        if (ong.getTipo() != TipoUsuario.ONG) {
            throw new BusinessException("O destinatario informado nao e uma instituicao");
        }
        Conversa conversa = conversaRepository.findByDoadorIdAndOngId(doador.getId(), ongId)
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
                .orElseThrow(() -> new ResourceNotFoundException("Conversa nao encontrada: " + conversaId));
        boolean participante = conversa.getDoador().getId().equals(usuario.getId())
                || conversa.getOng().getId().equals(usuario.getId());
        if (!participante) {
            throw new BusinessException("Esta conversa nao pertence a voce");
        }
        return conversa;
    }
}
