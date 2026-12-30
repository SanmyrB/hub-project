import { Campo, DataPorExtenso } from "../comum";

export const Texto = ({ rotulo, valor, onMudar, ...resto }) => (
  <label>
    <Campo label={rotulo}>
      <input
        value={valor}
        onChange={(e) => onMudar(e.target.value)}
        maxLength={200}
        className="campo"
        {...resto}
      />
    </Campo>
  </label>
);

export const Data = ({ rotulo, dica, valor, onMudar, ...resto }) => (
  <label>
    <Campo label={rotulo} dica={dica}>
      <input
        type="date"
        value={valor}
        onChange={(e) => onMudar(e.target.value)}
        max="2099-12-31"
        className="campo"
        {...resto}
      />
      <DataPorExtenso valor={valor} />
    </Campo>
  </label>
);
