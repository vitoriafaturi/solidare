package com.solidare.backend.repository;

import com.solidare.backend.model.Doacao;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DoacaoRepository extends JpaRepository<Doacao, Long> {
    List<Doacao> findByDoadorIdOrderByCriadaEmDesc(Long doadorId);
    List<Doacao> findByCampanhaIdOrderByCriadaEmDesc(Long campanhaId);
    List<Doacao> findByCampanhaOngIdOrderByCriadaEmDesc(Long ongId);
    long countByCampanhaIdAndStatus_Nome(Long campanhaId, String status);

    // Trava a linha durante a analise para que dois cliques simultaneos nao aprovem a mesma doacao duas vezes.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from Doacao d where d.id = :id")
    Optional<Doacao> buscarParaAnalise(@Param("id") Long id);
}
