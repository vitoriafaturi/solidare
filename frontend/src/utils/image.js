export function arquivoParaImagemRedimensionada(arquivo, { dimensaoMaxima = 900, qualidade = 0.75 } = {}) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    leitor.onload = () => {
      const imagem = new Image();
      imagem.onerror = () => reject(new Error('Arquivo selecionado não é uma imagem válida.'));
      imagem.onload = () => {
        let { width, height } = imagem;
        if (width > dimensaoMaxima || height > dimensaoMaxima) {
          const escala = dimensaoMaxima / Math.max(width, height);
          width = Math.round(width * escala);
          height = Math.round(height * escala);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(imagem, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', qualidade));
      };
      imagem.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}
