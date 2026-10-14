import { useEffect, useState } from 'react';
import { contarMensagensNaoLidas } from '../api/conversaApi';

const INTERVALO = 15000;

// Total de mensagens não lidas do usuário logado, atualizado periodicamente.
export default function useMensagensNaoLidas() {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let ativo = true;
    function atualizar() {
      contarMensagensNaoLidas().then((n) => ativo && setTotal(n)).catch(() => {});
    }
    atualizar();
    const timer = setInterval(atualizar, INTERVALO);
    return () => { ativo = false; clearInterval(timer); };
  }, []);

  return total;
}
