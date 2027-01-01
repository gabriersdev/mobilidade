import {useEffect, useState} from "react";
import PropTypes from "prop-types";
import {Navigate} from "react-router-dom";

import ListLines from "@/components/line/list-lines.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import Card from "@/components/ui/card/card.jsx";
import Grid from "@/components/ui/grid/grid.jsx";
import apiClient from "@/lib/axios-config.js";
import {excludeSuspendedLines} from "@/lib/line-status-utils.js";

function Search({value}) {
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [isLoaded, setIsLoaded] = useState(true);

  const searchSanitized = value.trim().replace(/[^a-zA-Z0-9À-Ú\s]/gi, "");

  useEffect(() => {
    if (searchSanitized && searchSanitized.length > 1) {
      document.title = `Mobilidade - Resultados para "${searchSanitized.substring(0, 1).toUpperCase() + searchSanitized.substring(1)}"`;
    }

    async function searchDatabase() {
      setIsLoaded(true);
      setError(null);
      setData([]);
      try {
        const response = await apiClient.post("/lines/search/", {search: searchSanitized});
        setData(excludeSuspendedLines(response.data));
      } catch (err) {
        console.error("Erro ao buscar dados:", err);
        setError(err);
      } finally {
        setIsLoaded(false);
      }
    }

    searchDatabase().then();
  }, [searchSanitized]);

  if (isLoaded) {
    return (
      <AnimatedComponents>
        <div style={{marginTop: "1rem"}}>
          <Grid>
            <Card title="Carregando" subtitle="Aguarde...">
              Estamos conectando ao banco de dados. Esse processo geralmente é rápido. Por favor, aguarde alguns instantes.
            </Card>
          </Grid>
        </div>
      </AnimatedComponents>
    );
  }

  if (error) {
    return (
      <AnimatedComponents>
        <div style={{marginTop: "1rem"}}>
          <Grid>
            <Card title="Erro" subtitle="Não foi possível carregar as linhas">
              Houve um erro ao carregar as linhas. Por favor, tente novamente mais tarde.
            </Card>
          </Grid>
        </div>
      </AnimatedComponents>
    );
  }

  if (data.length === 0) {
    return (
      <AnimatedComponents>
        <div style={{marginTop: "1rem"}}>
          <Grid>
            <Card title="Nenhuma linha encontrada" subtitle="Nenhum resultado">
              Não encontramos nenhuma linha que, de alguma forma, corresponda ao termo.
            </Card>
          </Grid>
        </div>
      </AnimatedComponents>
    );
  }

  if (data.length === 1) {
    // Apenas 1 resultado foi encontrado. Direciona para a página da linha.
    return <Navigate to={`/lines/${data?.[0]?.line_id}`}/>;
  }

  return <ListLines data={data}/>;
}

Search.propTypes = {
  value: PropTypes.string.isRequired,
};

export default Search;
