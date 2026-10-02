import { Component } from 'react';

// Se algum componente quebrar ao renderizar, mostra uma mensagem em vez de deixar a tela inteira em branco.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { erro: false };
  }

  static getDerivedStateFromError() {
    return { erro: true };
  }

  componentDidCatch(erro, info) {
    console.error('Erro ao renderizar a página', erro, info);
  }

  render() {
    if (this.state.erro) {
      return (
        <div className="page-empty">
          <h2 style={{ fontSize: 22, marginBottom: 8 }}>Algo deu errado</h2>
          <p style={{ marginBottom: 20 }}>Não foi possível exibir esta página. Tente recarregar.</p>
          <a className="btn btn-fill btn-sm" href="/">Voltar para o início</a>
        </div>
      );
    }
    return this.props.children;
  }
}
