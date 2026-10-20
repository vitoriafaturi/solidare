package com.solidare.backend.repository;

import com.solidare.backend.model.Notificacao;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

public interface NotificacaoRepository extends JpaRepository<Notificacao, Long> {
    Page<Notificacao> findByUsuarioIdAndCategoriaAndOcultaFalseOrderByCriadaEmDescIdDesc(Long usuarioId, String categoria, Pageable pageable);
    long countByUsuarioIdAndCategoriaAndLidaFalseAndOcultaFalse(Long usuarioId, String categoria);
    boolean existsByUsuarioIdAndTipoAndReferenciaId(Long usuarioId, String tipo, Long referenciaId);
    boolean existsByUsuarioIdAndTipoAndReferenciaIdAndCriadaEmAfter(Long usuarioId, String tipo, Long referenciaId, LocalDateTime desde);

    @Modifying
    @Query("update Notificacao n set n.lida = true where n.usuario.id = :usuarioId and n.categoria = :categoria and n.lida = false")
    int marcarTodasComoLidas(@Param("usuarioId") Long usuarioId, @Param("categoria") String categoria);

    @Modifying
    @Query("update Notificacao n set n.lida = true where n.id = :id and n.usuario.id = :usuarioId")
    int marcarComoLida(@Param("id") Long id, @Param("usuarioId") Long usuarioId);

    @Modifying
    @Query("update Notificacao n set n.oculta = true, n.lida = true where n.usuario.id = :usuarioId and n.categoria = :categoria and n.oculta = false")
    int limpar(@Param("usuarioId") Long usuarioId, @Param("categoria") String categoria);
}
