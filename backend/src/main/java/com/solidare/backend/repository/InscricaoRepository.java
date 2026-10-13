package com.solidare.backend.repository;

import com.solidare.backend.model.Inscricao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InscricaoRepository extends JpaRepository<Inscricao, Long> {
    List<Inscricao> findByVoluntarioIdOrderByCriadaEmDesc(Long voluntarioId);
    List<Inscricao> findByVagaOngId(Long ongId);
    Optional<Inscricao> findByVoluntarioIdAndVagaId(Long voluntarioId, Long vagaId);
    List<Inscricao> findByVagaId(Long vagaId);
    boolean existsByVoluntarioIdAndVagaOngId(Long voluntarioId, Long ongId);
    long countByVagaIdAndStatus_NomeNot(Long vagaId, String status);
}
