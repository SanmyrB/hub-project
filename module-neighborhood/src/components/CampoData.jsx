import { Campo, DataPorExtenso } from "../comum";
import { hoje } from "../utils/condominio";

// Data de dinheiro: do começo do controle até hoje (o banco confere)
export default function CampoData({ label, valor, onMudar, min }) {
  return (
    <label>
      <Campo label={label}>
        <input
          type="date"
          value={valor}
          onChange={(e) => onMudar(e.target.value)}
          min={min}
          max={hoje()}
          required
          className="campo"
        />
        <DataPorExtenso valor={valor} />
      </Campo>
    </label>
  );
}
