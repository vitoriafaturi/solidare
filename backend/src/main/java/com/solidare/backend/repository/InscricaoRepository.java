package com.solidare.backend.repository;

import com.solidare.backend.model.Inscricao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InscricaoRepository extends JpaRepository<Inscricao, Long> {
    List<Inscricao> findByVoluntarioIdOrderByCriadaEmDesc(Long voluntarioId);
    List<Inscricao> findByVagaOngId(Long ongId);
    Optional<Inscricao> findByVoluntarioIdAndVagaId(Long voluntarioId, Long vagaId);
    List<Inscricao> findByVagaId(Long vagaId);
    boolean existsByVoluntarioIdAndVagaOngId(Long voluntarioId, Long ongId);
    long countByVagaIdAndStatus_NomeNot(Long vagaId, String status);
    List<Inscricao> findByStatus_NomeAndHorarioFimBetween(String status, java.time.LocalDateTime inicio, java.time.LocalDateTime fim);

    /** Pares [voluntarioId, quantidade] de inscricoes com o status informado. */
    @Query("select i.voluntario.id, count(i) from Inscricao i "
            + "where i.voluntario.id in :ids and i.status.nome = :status group by i.voluntario.id")
    List<Object[]> contarPorVoluntarioEStatus(@Param("ids") java.util.Collection<Long> ids, @Param("status") String status);
}
