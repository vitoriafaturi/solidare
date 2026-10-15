package com.solidare.backend.repository;

import com.solidare.backend.model.Ong;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OngRepository extends JpaRepository<Ong, Long> {
    Optional<Ong> findByCodigo(String codigo);
    List<Ong> findByCodigoIsNull();
    boolean existsByCnpj(String cnpj);
}
