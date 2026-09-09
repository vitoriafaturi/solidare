package com.solidare.backend.repository;

import com.solidare.backend.model.FrequenciaDoacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FrequenciaDoacaoRepository extends JpaRepository<FrequenciaDoacao, Integer> {
    Optional<FrequenciaDoacao> findByNome(String nome);
}
