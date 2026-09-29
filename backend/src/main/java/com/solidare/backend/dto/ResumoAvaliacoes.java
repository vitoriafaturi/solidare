package com.solidare.backend.dto;

public record ResumoAvaliacoes(Double media, long total) {

    public static final ResumoAvaliacoes VAZIO = new ResumoAvaliacoes(null, 0);

    public static ResumoAvaliacoes deSoma(long soma, long total) {
        return total == 0 ? VAZIO : new ResumoAvaliacoes((double) soma / total, total);
    }

    // As notas sao inteiras, entao media * total recupera a soma original.
    public ResumoAvaliacoes somar(ResumoAvaliacoes outro) {
        return deSoma(soma() + outro.soma(), total + outro.total);
    }

    private long soma() {
        return media == null ? 0 : Math.round(media * total);
    }
}
