package com.solidare.backend.repository;

import com.solidare.backend.model.Conversa;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ConversaRepository extends JpaRepository<Conversa, Long> {
    Optional<Conversa> findByDoadorIdAndOngId(Long doadorId, Long ongId);
    List<Conversa> findByDoadorIdOrderByCriadaEmDesc(Long doadorId);
    List<Conversa> findByOngIdOrderByCriadaEmDesc(Long ongId);
    List<Conversa> findByDoadorLeuEmIsNullAndOngLeuEmIsNull();
    boolean existsByDoadorLeuEmIsNotNullOrOngLeuEmIsNotNull();
}
