package com.solidare.backend.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * As imagens chegam em base64 dentro do JSON, e o limite do Tomcat (max-http-form-post-size)
 * nao vale para corpos JSON. Sem este filtro, um unico envio gigante poderia esgotar a memoria
 * do servidor. Rejeita com 413 tudo o que passar do limite configurado.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class LimiteTamanhoRequisicaoFilter extends OncePerRequestFilter {

    private final long tamanhoMaximo;

    public LimiteTamanhoRequisicaoFilter(@Value("${solidare.requisicao.tamanho-maximo-bytes:20971520}") long tamanhoMaximo) {
        this.tamanhoMaximo = tamanhoMaximo;
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
                                    @NonNull HttpServletResponse response,
                                    @NonNull FilterChain filterChain) throws ServletException, IOException {
        if (request.getContentLengthLong() > tamanhoMaximo) {
            rejeitar(response);
            return;
        }
        // Sem Content-Length (envio em partes), conta os bytes conforme sao lidos.
        try {
            filterChain.doFilter(new RequisicaoLimitada(request, tamanhoMaximo), response);
        } catch (CorpoMuitoGrandeException e) {
            if (!response.isCommitted()) {
                response.reset();
                rejeitar(response);
            }
        }
    }

    private void rejeitar(HttpServletResponse response) throws IOException {
        response.setStatus(HttpServletResponse.SC_REQUEST_ENTITY_TOO_LARGE);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"status\":413,\"message\":\"Os dados enviados são grandes demais. Envie imagens menores.\"}");
    }

    private static class CorpoMuitoGrandeException extends IOException {
    }

    private static class RequisicaoLimitada extends HttpServletRequestWrapper {

        private final long limite;
        private ServletInputStream stream;

        RequisicaoLimitada(HttpServletRequest request, long limite) {
            super(request);
            this.limite = limite;
        }

        @Override
        public ServletInputStream getInputStream() throws IOException {
            if (stream == null) {
                ServletInputStream original = super.getInputStream();
                stream = new ServletInputStream() {
                    private long lidos;

                    private void contar(long n) throws CorpoMuitoGrandeException {
                        if (n > 0 && (lidos += n) > limite) {
                            throw new CorpoMuitoGrandeException();
                        }
                    }

                    @Override
                    public int read() throws IOException {
                        int b = original.read();
                        if (b != -1) {
                            contar(1);
                        }
                        return b;
                    }

                    @Override
                    public int read(byte[] b, int off, int len) throws IOException {
                        int n = original.read(b, off, len);
                        contar(n);
                        return n;
                    }

                    @Override
                    public boolean isFinished() {
                        return original.isFinished();
                    }

                    @Override
                    public boolean isReady() {
                        return original.isReady();
                    }

                    @Override
                    public void setReadListener(ReadListener listener) {
                        original.setReadListener(listener);
                    }
                };
            }
            return stream;
        }
    }
}
