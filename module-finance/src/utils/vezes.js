// Repete um desenho n vezes: vezes(3, (i) => <li key={i} />)
export const vezes = (n, desenhar) =>
  Array.from({ length: n }, (_, i) => desenhar(i));
