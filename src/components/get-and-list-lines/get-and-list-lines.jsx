import PropTypes from "prop-types";
import {Alert, Button} from "react-bootstrap";
import {Link} from "react-router-dom";

import Grid from "@/components/ui/grid/grid.jsx";
import Card from "@/components/ui/card/card.jsx";
import ListLines from "@/components/line/list-lines.jsx";
import useLines from "@/hooks/use-lines.js";
import {excludeSuspendedLines} from "@/lib/line-status-utils.js";

const GetAndListLines = ({variant, content, params}) => {
  const {data: fetchedData, error, loading, requiresVerification} = useLines(content ? null : variant, params);
  const data = excludeSuspendedLines(content || fetchedData);
  
  if (!content && requiresVerification) {
    return (
      <Alert variant="info" className="mt-3 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-2">
        <span>Complete a verificação de segurança para consultar as linhas disponíveis.</span>
        <Button as={Link} to="/lines" variant="primary" size="sm" className="text-nowrap">
          Verificar acesso
        </Button>
      </Alert>
    );
  }
  
  if (loading && !content) {
    return (
      <div style={{marginTop: '1rem'}}>
        <Grid>
          <Card title="Carregando" subtitle="Aguarde...">
            Estamos conectando ao banco de dados. Esse processo geralmente é rápido. Por favor, aguarde alguns instantes.
          </Card>
          {Array.from({length: 9}, (_, i) => i).map((_, key) => (
            <Card key={key} variant={"placeholder"}></Card>
          ))}
        </Grid>
      </div>
    );
  }
  
  if (error && !content) {
    return (
      <div style={{marginTop: '1rem'}}>
        <Grid>
          <Card title="Erro" subtitle="Não foi possível carregar as linhas">
            Houve um erro ao carregar as linhas. Por favor, tente novamente mais tarde.
          </Card>
        </Grid>
      </div>
    );
  }
  
  if (!data || data.length === 0) {
    return (
      <div style={{marginTop: '1rem'}}>
        <Grid>
          <Card title="Nenhuma linha encontrada" subtitle="Não há linhas cadastradas">
            Não encontramos nenhuma linha cadastrada. Por favor, tente novamente mais tarde.
          </Card>
        </Grid>
      </div>
    );
  }
  
  const sortFn = (a, b) => (variant === 'main' ? a.line_name.localeCompare(b.line_name) : a.line_number - b.line_number);
  const sortedData = [...data].sort(sortFn);
  
  const shuffleArray = (array) => {
    if (variant === 'similar-lines') return array.toReversed();
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      // eslint-disable-next-line react-hooks/purity
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  
  return (
    <ListLines
      data={shuffleArray(sortedData)}
      variant={variant}
    />
  );
};

GetAndListLines.propTypes = {
  variant: PropTypes.string,
  content: PropTypes.array,
  params: PropTypes.object,
};

export default GetAndListLines;
