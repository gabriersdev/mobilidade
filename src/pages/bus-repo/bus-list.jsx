import {useEffect, useMemo, useState} from "react";

import bcAll from "@/components/breadcrumb-app/breadcrumb-context.jsx";
import BusFilters from "@/components/bus-repo/bus-filters";
import BusListResults from "@/components/bus-repo/bus-list-results";
import FeaturedCompanies from "@/components/form-search/featured-companies.jsx";
import AnimatedComponents from "@/components/ui/animated-component/animated-components.jsx";
import Title from "@/components/ui/title/title.jsx";
import {busRepoService} from "@/lib/bus-repo-service";
import {filterAndSortVehicles} from "@/lib/bus-repo-utils.js";

const useBreadcrumb = bcAll.useBreadcrumb;

const INITIAL_FILTERS = {
  searchQuery: "",
  status: "",
  conservationState: "",
  sortBy: "",
  hasAc: false,
  hasWifi: false,
  hasAirSuspension: false,
};

export default function BusList() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const {setLabel} = useBreadcrumb();

  useEffect(() => {
    document.title = "Mobilidade - Frotas";
    setLabel("bus", "Frotas");
  }, [setLabel]);

  useEffect(() => {
    async function fetchVehicles() {
      try {
        setLoading(true);
        const data = await busRepoService.getVehicles();
        setVehicles(data);
      } catch {
        setError("Falha ao carregar lista de veículos.");
      } finally {
        setLoading(false);
      }
    }
    fetchVehicles().then();
  }, []);

  const filteredVehicles = useMemo(
    () => filterAndSortVehicles(vehicles, filters),
    [vehicles, filters]
  );

  return (
    <div>
      <div className="d-flex flex-column gap-4 gap-sm-5">
        <AnimatedComponents>
          <hgroup className="d-flex align-items-center justify-content-between flex-wrap flex-column flex-md-row mb-1">
            <Title title="Frotas" id="topo" classX="text-body-secondary"/>
            <FeaturedCompanies/>
          </hgroup>

          <section className="w-100">
            <AnimatedComponents>
              <BusFilters filters={filters} onChange={setFilters}/>

              <BusListResults
                loading={loading}
                error={error}
                vehicles={filteredVehicles}
              />
            </AnimatedComponents>
          </section>
        </AnimatedComponents>
      </div>
    </div>
  );
}
