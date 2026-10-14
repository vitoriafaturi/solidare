import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  listarAvaliacoesDaVaga,
  minhasInscricoes,
  avaliarInscricao,
  excluirAvaliacaoInscricao,
} from '../api/voluntariadoApi';
import { formatarDataHora } from '../utils/format';
import { FormularioAvaliacao, ItemAvaliacao, ListaAvaliacoesPaginada, ResumoNotas } from './AvaliacoesInstituicao';
import ConfirmPopup from './ConfirmPopup';

// Avaliações que os voluntários desta vaga deixaram para a instituição ao fim do voluntariado.
// Elas também entram na média exibida na página da instituição.
export default function AvaliacoesVaga({ vagaId, onExpandirFoto }) {
  const { usuario } = useAuth();
  const [dados, setDados] = useState({ media: null, total: 0, avaliacoes: [] });
  const [minhaInscricao, setMinhaInscricao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [popup, setPopup] = useState(null);

  const ehDoador = usuario?.tipo === 'DOADOR';

  function carregar() {
    const avaliacoes = listarAvaliacoesDaVaga(vagaId)
      .then(setDados)
      .catch(() => setDados({ media: null, total: 0, avaliacoes: [] }));
    const inscricao = ehDoador
      ? minhasInscricoes()
        .then((lista) => setMinhaInscricao(lista.find((i) => i.vagaId === Number(vagaId)) ?? null))
        .catch(() => setMinhaInscricao(null))
      : Promise.resolve(null).then(setMinhaInscricao);
    return Promise.all([avaliacoes, inscricao]).finally(() => setCarregando(false));
  }

  useEffect(() => {
    setCarregando(true);
    carregar();
  }, [vagaId, usuario?.id]);

  const minhaAvaliacao = minhaInscricao
    ? dados.avaliacoes.find((a) => a.inscricaoId === minhaInscricao.id)
    : null;
  const outras = dados.avaliacoes.filter((a) => a !== minhaAvaliacao);

  async function aoSalvar(payload) {
    await avaliarInscricao(minhaInscricao.id, payload);
    await carregar();
    setEditando(false);
    setPopup({ tipo: 'sucesso', mensagem: 'Avaliação publicada!' });
  }

  async function aoExcluir() {
    if (!window.confirm('Deseja excluir sua avaliação?')) return;
    try {
      await excluirAvaliacaoInscricao(minhaInscricao.id);
      await carregar();
      setPopup({ tipo: 'sucesso', mensagem: 'Avaliação excluída.' });
    } catch (err) {
      setPopup({ tipo: 'erro', mensagem: err.message });
    }
  }

  function renderAreaDoUsuario() {
    if (!minhaInscricao || minhaInscricao.status === 'CANCELADA') return null;

    if (!minhaInscricao.avaliacaoLiberada) {
      return (
        <div className="review-user-area">
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>
            {minhaInscricao.status === 'PENDENTE'
              ? 'Sua inscrição ainda aguarda confirmação da instituição.'
              : minhaInscricao.status === 'NAO_COMPARECEU'
                ? 'Sua inscrição foi marcada como não comparecimento, por isso a avaliação não está disponível.'
                : `Você poderá avaliar a instituição depois que ela marcar sua participação como concluída (seu horário termina em ${formatarDataHora(minhaInscricao.horarioFim)}).`}
          </p>
        </div>
      );
    }

    if (minhaAvaliacao && !editando) {
      return (
        <div className="review-user-area">
          <ItemAvaliacao
            avaliacao={minhaAvaliacao}
            propria
            mostrarOrigem={false}
            onExpandirFoto={onExpandirFoto}
            acoes={(
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="link review-link-btn" onClick={() => setEditando(true)}>Editar</button>
                <button type="button" className="link review-link-btn" onClick={aoExcluir}>Excluir</button>
              </div>
            )}
          />
        </div>
      );
    }

    return (
      <div className="review-user-area">
        <div className="review-form-wrap">
          <h4 style={{ margin: '0 0 4px', fontSize: 14 }}>
            {minhaAvaliacao ? 'Editar sua avaliação' : `Como foi voluntariar com ${minhaInscricao.ongNome}?`}
          </h4>
          <FormularioAvaliacao
            key={minhaAvaliacao?.id ?? 'nova'}
            inicial={minhaAvaliacao}
            onSalvar={aoSalvar}
            onCancelar={minhaAvaliacao ? () => setEditando(false) : null}
            placeholder="Conte como foi a organização, o acolhimento e a experiência como voluntário"
          />
        </div>
      </div>
    );
  }

  return (
    <div id="avaliacoes" className="card" style={{ padding: 26, marginTop: 4 }}>
      {popup && <ConfirmPopup tipo={popup.tipo} mensagem={popup.mensagem} onClose={() => setPopup(null)} />}
      <h3 style={{ fontSize: 15, margin: '0 0 18px' }}>Avaliações dos voluntários</h3>

      {carregando ? (
        <div className="page-loading" style={{ padding: 30 }}>Carregando avaliações...</div>
      ) : (
        <>
          <ResumoNotas media={dados.media} total={dados.total} avaliacoes={dados.avaliacoes} />
          {renderAreaDoUsuario()}
          {outras.length === 0 && !minhaAvaliacao && (
            <p className="muted" style={{ fontSize: 13, margin: '18px 0 0' }}>
              Os voluntários desta vaga ainda não deixaram avaliações.
            </p>
          )}
          {outras.length > 0 && (
            <ListaAvaliacoesPaginada
              avaliacoes={outras}
              renderItem={(a) => (
                <ItemAvaliacao key={a.id} avaliacao={a} mostrarOrigem={false} onExpandirFoto={onExpandirFoto} />
              )}
            />
          )}
        </>
      )}
    </div>
  );
}
