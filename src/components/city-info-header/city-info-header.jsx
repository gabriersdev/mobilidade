import PropTypes from "prop-types";
import Title from "@/components/ui/title/title.jsx";
import Weather from "@/components/weather/weather.jsx";
import {useCurrentTime} from "@/hooks/use-current-time.js";
import {useCitySummary} from "@/hooks/use-city-summary.js";
import {translateMonth} from "@/lib/date-utils.js";
import CityCompaniesText from "./city-companies-text.jsx";
import CityOperationalSummary from "./city-operational-summary.jsx";

function CityInfoHeader({citySlug = "sabara"}) {
  const sabaraTime = useCurrentTime();
  const {summary, loading, error} = useCitySummary(citySlug);

  return (
    <>
      <hgroup>
        <Title title="Sabará - cidade do estado de Minas Gerais - Informações" type="h1" id="topo" classX=" d-none"/>
        <Title type="h2" id="topo" classX=" text m-0 p-0 lh-sm text-primary">
          <span className="fs-2" style={{letterSpacing: "-1px"}}>
            Sabará
          </span>
        </Title>
        <Title type="h2" id="topo" classX=" text-body-secondary m-0 p-0 lh-sm">
          <span className="fs-2" style={{letterSpacing: "-1px"}}>
            Cidade do estado de Minas Gerais
          </span>
        </Title>
      </hgroup>

      <div className="d-flex flex-column gap-3">
        <div>
          <Weather variant="city-info"/>
          <p className="mb-0 mt-1 text-balance">
            É {sabaraTime.format("DD")} de {translateMonth(sabaraTime.format("MMMM").toLowerCase())} de {sabaraTime.format("YYYY")}.
            {" "}No Horário de Brasília são {sabaraTime.format("HH[h]mm[min]")}.{" "}
            <CityCompaniesText companies={summary?.companies} loading={loading} error={error}/>
          </p>
          <CityOperationalSummary summary={summary} loading={loading} error={error}/>
        </div>
        <div>
          <Weather/>
        </div>
      </div>
    </>
  );
}

CityInfoHeader.propTypes = {
  citySlug: PropTypes.string,
};

export default CityInfoHeader;
