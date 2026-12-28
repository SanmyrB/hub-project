import { Link } from "react-router-dom";
import DocumentoLegal, { Lista, Secao } from "../components/DocumentoLegal";
import { CONTROLADOR, DIAS_DE_AVISO_DO_FIM } from "../utils/legal";
import { ROTAS } from "../utils/rotas";

// Termos de Uso. Ao mudar algo importante, troque VERSAO_TERMOS em
// utils/legal.js para pedir um novo aceite.
export default function Termos() {
  return (
    <DocumentoLegal titulo="Termos de Uso">
      <Secao titulo="1. O que é o Quintal">
        <p>
          O Quintal é um site gratuito que reúne módulos, com uma conta só:
        </p>
        <Lista>
          <li>
            <strong>A Par:</strong> para organizar as finanças pessoais e da
            família: registrar entradas e saídas, planejar o orçamento,
            acompanhar metas e investimentos.
          </li>
          <li>
            <strong>Condomínio:</strong> para o síndico registrar as contas do
            condomínio e mostrar aos moradores para onde foi o dinheiro.
          </li>
        </Lista>
        <p>
          O Quintal não é um banco nem uma administradora, não movimenta
          dinheiro, não faz cobranças e não acessa contas bancárias: tudo o
          que aparece nele foi registrado por quem usa. Cada módulo precisa
          ser pedido, e o administrador do Quintal decide se libera.
        </p>
      </Secao>

      <Secao titulo="2. Aceite">
        <p>
          Ao criar uma conta ou usar o Quintal, você concorda com estes Termos e
          com a{" "}
          <Link to={ROTAS.privacidade} className="text-ardosia hover:underline">
            Política de Privacidade
          </Link>
          . O Quintal é para maiores de 18 anos.
        </p>
      </Secao>

      <Secao titulo="3. A sua conta">
        <Lista>
          <li>Use dados verdadeiros e um e-mail que só você acessa.</li>
          <li>
            Guarde a sua senha em segredo. O que for feito com a sua conta é
            responsabilidade sua.
          </li>
          <li>
            Se suspeitar de acesso indevido, troque a senha e avise pelo
            contato abaixo.
          </li>
        </Lista>
      </Secao>

      <Secao titulo="4. Uso permitido">
        <p>Use o Quintal só para organizar contas de forma lícita. Não é permitido:</p>
        <Lista>
          <li>tentar acessar dados de outras pessoas ou contornar a segurança;</li>
          <li>sobrecarregar o serviço ou automatizar acessos em massa;</li>
          <li>usar o Quintal para fraude, lavagem de dinheiro ou qualquer ilícito;</li>
          <li>registrar conteúdo ilegal ou ofensivo, inclusive em nomes e descrições.</li>
        </Lista>
      </Secao>

      <Secao titulo="5. Família (A Par)">
        <Lista>
          <li>
            Quem cria a Família é o dono dela. A Família tem até 6 pessoas,
            contando o dono, e cada convite vale 7 dias e uma única entrada.
          </li>
          <li>
            Cada pessoa lança no próprio espaço pessoal e escolhe quais
            categorias divide com a Família, e com quem. Quem divide com você
            vê a categoria, o valor, a data e o cartão dos gastos dessas
            categorias, sem a descrição. Só quem lançou muda um lançamento.
          </li>
          <li>
            Quem sai da Família ou apaga a conta deixa de dividir os gastos. Na
            Família fica só um resumo por mês desses gastos, para o saldo de
            quem continua. Se o dono sair, a Família passa para quem entrou
            primeiro.
          </li>
          <li>Convide só pessoas em quem você confia.</li>
        </Lista>
      </Secao>

      <Secao titulo="6. Condomínio">
        <Lista>
          <li>
            Use este módulo só se você é o síndico ou tem autorização dele. O
            síndico responde pelo que registra e por ter o direito de mostrar
            esses dados aos moradores.
          </li>
          <li>
            Identifique as unidades só pelo número. Não escreva nomes, telefones
            nem outros dados de moradores.
          </li>
          <li>
            Quem tem o link do painel vê, sem login, o nome do condomínio, os
            totais do mês e os gastos. Quem pagou ou deixou de pagar não
            aparece. O link vale 30 dias, pode ser renovado e pode ser trocado
            a qualquer momento.
          </li>
          <li>
            O painel ajuda na transparência, mas não substitui a prestação de
            contas que a lei e a convenção do condomínio exigem.
          </li>
          <li>
            O síndico pode sair do módulo quando quiser e escolher entre guardar
            ou apagar os dados.
          </li>
        </Lista>
      </Secao>

      <Secao titulo="7. Não é aconselhamento">
        <p>
          Os cálculos do Quintal (saldos, sobras, metas, rendimentos e o caixa
          do condomínio) são feitos a partir do que é registrado. Eles não são
          recomendação de investimento nem orientação contábil, fiscal ou
          jurídica. Para decisões importantes, confira com o seu banco ou com
          um profissional.
        </p>
      </Secao>

      <Secao titulo="8. Disponibilidade">
        <p>
          O Quintal é gratuito e oferecido como está. Ele pode ficar fora do ar,
          mudar ou ser encerrado. Se for encerrado, avisaremos com pelo menos{" "}
          {DIAS_DE_AVISO_DO_FIM} dias de antecedência, por uma mensagem no sino
          do app ou por e-mail. No A Par, o Exportar continua funcionando até o
          último dia, para você baixar todos os seus lançamentos e a cópia da
          conta inteira. Os dados do condomínio podem ser pedidos pelo contato
          abaixo. Guarde uma cópia do que for importante (o botão Exportar da
          página Transações baixa todos os seus dados do A Par).
        </p>
      </Secao>

      <Secao titulo="9. Responsabilidade">
        <p>
          Dentro do que a lei permite, inclusive o Código de Defesa do
          Consumidor, o Quintal não responde por decisões tomadas com base nas
          informações do app, por dados registrados de forma errada ou por
          falhas de terceiros, como a sua internet ou os fornecedores do
          serviço. Nada aqui afasta direitos que a lei garante a você.
        </p>
      </Secao>

      <Secao titulo="10. Encerramento">
        <p>
          Você pode apagar a sua conta quando quiser, em Meu perfil. Contas que
          descumprirem estes Termos podem ser suspensas.
        </p>
      </Secao>

      <Secao titulo="11. Propriedade">
        <p>
          O Quintal (código, nome e marca) pertence ao seu mantenedor. Os dados
          que você registra são seus.
        </p>
      </Secao>

      <Secao titulo="12. Mudanças nestes Termos">
        <p>
          A data da versão fica no topo. Se mudarmos algo importante, avisamos
          no app e pedimos um novo aceite.
        </p>
      </Secao>

      <Secao titulo="13. Lei aplicável">
        <p>
          Estes Termos seguem as leis do Brasil. Eventuais disputas são
          resolvidas no foro do seu domicílio.
        </p>
      </Secao>

      <Secao titulo="14. Contato">
        <p>
          {CONTROLADOR.nome}:{" "}
          <a href={`mailto:${CONTROLADOR.email}`} className="text-ardosia hover:underline">
            {CONTROLADOR.email}
          </a>
          .
        </p>
      </Secao>
    </DocumentoLegal>
  );
}
