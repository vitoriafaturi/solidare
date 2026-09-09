package com.solidare.backend.repository;

import com.solidare.backend.model.StatusCampanha;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StatusCampanhaRepository extends JpaRepository<StatusCampanha, Integer> {
    Optional<StatusCampanha> findByNome(String nome);
}
