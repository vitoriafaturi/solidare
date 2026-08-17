package com.solidare.backend.repository;

import com.solidare.backend.model.Campanha;
import com.solidare.backend.model.StatusCampanha;
import com.solidare.backend.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;

public interface CampanhaRepository extends JpaRepository<Campanha, Long> {
    List<Campanha> findByOng(Usuario ong);
    List<Campanha> findByOngId(Long ongId);
    List<Campanha> findByCategoriaIgnoreCase(String categoria);
    List<Campanha> findTop6ByOrderByCriadaEmDesc();
    long countByStatus(StatusCampanha status);

    @Query("select coalesce(sum(c.valorArrecadado), 0) from Campanha c")
    BigDecimal somarValorArrecadado();
}
