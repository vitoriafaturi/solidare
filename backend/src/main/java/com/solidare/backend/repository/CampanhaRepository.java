package com.solidare.backend.repository;

import com.solidare.backend.model.Campanha;
import com.solidare.backend.model.Ong;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface CampanhaRepository extends JpaRepository<Campanha, Long> {
    List<Campanha> findByOng(Ong ong);
    List<Campanha> findByOngId(Long ongId);
    List<Campanha> findByCategoria_NomeIgnoreCase(String categoria);
    List<Campanha> findTop6ByOrderByCriadaEmDesc();
    long countByStatus_Nome(String nome);
    List<Campanha> findByStatus_NomeAndPrazoBefore(String status, LocalDate data);

    @Query("select coalesce(sum(c.valorArrecadado), 0) from Campanha c")
    BigDecimal somarValorArrecadado();
}
