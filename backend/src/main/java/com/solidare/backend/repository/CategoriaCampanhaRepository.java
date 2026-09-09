package com.solidare.backend.repository;

import com.solidare.backend.model.CategoriaCampanha;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CategoriaCampanhaRepository extends JpaRepository<CategoriaCampanha, Integer> {
    Optional<CategoriaCampanha> findByNomeIgnoreCase(String nome);
}
