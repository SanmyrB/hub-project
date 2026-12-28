import { createContext } from "react";

// Os módulos da pessoa ([{ id, nome, situacao }]), dados pelo App.jsx a quem
// precisa deles longe das rotas: o menu da conta e a troca de módulo
export const ModulosDaPessoa = createContext([]);
