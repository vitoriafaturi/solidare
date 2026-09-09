package com.solidare.backend.repository;

import com.solidare.backend.model.VagaVoluntariado;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VagaVoluntariadoRepository extends JpaRepository<VagaVoluntariado, Long> {
    List<VagaVoluntariado> findByCategoria_NomeIgnoreCase(String categoria);
    List<VagaVoluntariado> findByOngId(Long ongId);
}
