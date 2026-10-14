package com.solidare.backend.repository;

import com.solidare.backend.model.Mensagem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MensagemRepository extends JpaRepository<Mensagem, Long> {
    List<Mensagem> findByConversaIdOrderByEnviadaEmAsc(Long conversaId);
    Optional<Mensagem> findFirstByConversaIdOrderByEnviadaEmDesc(Long conversaId);
    long countByConversaIdAndAutorIdNotAndEnviadaEmAfter(Long conversaId, Long autorId, java.time.LocalDateTime desde);
}
