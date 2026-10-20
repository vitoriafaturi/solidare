package com.solidare.backend.repository;

import com.solidare.backend.model.Campanha;
import com.solidare.backend.model.Ong;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CampanhaRepository extends JpaRepository<Campanha, Long> {
    List<Campanha> findByOng(Ong ong);
    Optional<Campanha> findByCodigo(String codigo);
    List<Campanha> findByCodigoIsNull();
    List<Campanha> findByOngId(Long ongId);
    List<Campanha> findByCategoria_NomeIgnoreCase(String categoria);
    List<Campanha> findTop6ByOrderByCriadaEmDesc();
    long countByStatus_Nome(String nome);
    List<Campanha> findByStatus_Nome(String nome);
    List<Campanha> findByStatus_NomeAndPrazoBefore(String status, LocalDate data);

    @Query("select coalesce(sum(c.valorArrecadado), 0) from Campanha c")
    BigDecimal somarValorArrecadado();

    // Trava a campanha ao somar o valor arrecadado, evitando perder atualizacoes concorrentes.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Campanha c where c.id = :id")
    Optional<Campanha> buscarParaAtualizar(@Param("id") Long id);
}
