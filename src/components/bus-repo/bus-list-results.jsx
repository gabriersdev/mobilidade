import PropTypes from 'prop-types';
import {Col} from 'react-bootstrap';
import {useState, useEffect} from 'react';

import Grid from '@/components/ui/grid/grid.jsx';
import Card from '@/components/ui/card/card.jsx';
import PaginationWithItems from '@/components/pagination-with-items/pagination-with-items.jsx';

import BusCard from './bus-card.jsx';

export default function BusListResults({loading, error, vehicles}) {
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1);
  }, [vehicles]);
  if (loading) {
    return (
      <div className="mt-1">
        <Grid>
          <Card title="Carregando" subtitle="Aguarde...">
            Estamos buscando as informações dos veículos. Esse processo geralmente é rápido. Por favor, aguarde alguns instantes.
          </Card>
          {Array.from({length: 9}).map((_, i) => (
            <Card key={i} variant="placeholder"/>
          ))}
        </Grid>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="mt-1">
        <Grid>
          <Card title="Erro" subtitle="Falha ao carregar">
            {error}
          </Card>
        </Grid>
      </div>
    );
  }
  
  if (!vehicles || vehicles.length === 0) {
    return (
      <div className={"mt-1"}>
        <Grid>
          <Card title="Nenhum veículo encontrado" subtitle="Não há resultados">
            Não encontramos nenhum veículo com os filtros selecionados.
          </Card>
        </Grid>
      </div>
    );
  }
  
  return (
    <div className={"mt-0"}>
      {/*<p className="text-muted mb-3">{vehicles.length} veículo(s) encontrado(s).</p>*/}
      <PaginationWithItems
        items={vehicles.map(vehicle => (
          <Col xs={12} md={6} lg={4} key={vehicle.id}>
            <BusCard vehicle={vehicle}/>
          </Col>
        ))}
        itemsPerPage={12}
        classNameOfContainer="row g-3 pt-3"
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        beforeSelector={true}
      />
      
      <p className={"mb-0 mt-3 text-small text-muted"}>{vehicles.length} {vehicles.length > 1 ? "veículos encontrados" : "veículo encontrado"}</p>
    </div>
  );
}

BusListResults.propTypes = {
  loading: PropTypes.bool,
  error: PropTypes.string,
  vehicles: PropTypes.array
};
