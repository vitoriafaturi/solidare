package com.solidare.backend.controller;

import com.solidare.backend.dto.DashboardStatsResponse;
import com.solidare.backend.dto.EstatisticasPublicasResponse;
import com.solidare.backend.security.UsuarioPrincipal;
import com.solidare.backend.service.DashboardService;
import java.time.LocalDate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public DashboardStatsResponse estatisticas(@AuthenticationPrincipal UsuarioPrincipal principal,
                                              @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
                                              @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return dashboardService.estatisticas(principal.getUsuario(), inicio, fim);
    }

    @GetMapping("/publico")
    public EstatisticasPublicasResponse estatisticasPublicas() {
        return dashboardService.estatisticasPublicas();
    }
}
