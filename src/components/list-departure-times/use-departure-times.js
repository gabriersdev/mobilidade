import {useState, useEffect} from 'react';
import axios from 'axios';
import PropTypes from "prop-types";
import moment from "moment";

import config from '@/resources/config.js';
import {dateConfigs} from "@/resources/resources.js";
import {mapChangesByDirection} from "@/components/ui/change-indicator/change-indicator-utils.js";

import { extractUniqueObservations, enhanceDepartureTimes, deduplicateDepartureTimes, applyNightObservations } from './departure-times-helpers.js';

moment.locale(dateConfigs.lang);

const useDepartureTimes = (line_id, variant) => {
  const [data, setData] = useState([]);
  const [observations, setObservations] = useState([]);
  const [changesByDirection, setChangesByDirection] = useState({});
  const [error, setError] = useState(null);
  const [isLoaded, setIsLoaded] = useState(true);
  
  useEffect(() => {
    const fetchDepartureTimes = async () => {
      setIsLoaded(true);
      setError(null);
      setData([]);
      setObservations([]);
      setChangesByDirection({});
      try {
        const isHistory = variant && variant.type === "history";
        const urlTimes = isHistory ? `${config.host}/api/history/lines` : `${config.host}/api/departure_times/`;
        const payloadTimes = isHistory ? {id: line_id, departureTimeDate: variant.departureTimeDate} : {line_id};
        const changesRequest = isHistory
          ? Promise.resolve({data: {directions: []}})
          : axios
            .get(`${config.host}/api/departure-times/${line_id}/changes`)
            .catch(() => ({data: {directions: []}}));
        
        const [departureTimesResponse, observationsResponse, changesResponse] = await Promise.all([
          axios.post(urlTimes, payloadTimes),
          axios.post(`${config.host}/api/departure_times_observations/`, {line_id}),
          changesRequest,
        ]);
        
        const departureTimesData = departureTimesResponse.data;
        const observationsData = observationsResponse.data;
        
        const uniqueObs = extractUniqueObservations(observationsData);
        setObservations(uniqueObs);
        setChangesByDirection(mapChangesByDirection(changesResponse?.data));
        
        const enhancedData = enhanceDepartureTimes(departureTimesData, observationsData, uniqueObs);
        const deduplicatedData = deduplicateDepartureTimes(enhancedData);
        setData(applyNightObservations(deduplicatedData));
        
      } catch (error) {
        console.error('Erro ao buscar dados:', error);
        setError(error);
      } finally {
        setIsLoaded(false);
      }
    };
    
    fetchDepartureTimes().then();
  }, [line_id, variant]);
  
  return {data, observations, changesByDirection, error, isLoaded};
};

useDepartureTimes.propTypes = {
  line_id: PropTypes.number.isRequired,
  variant: PropTypes.shape({
    type: PropTypes.oneOf(["history", "current"]).isRequired,
    departureTimeDate: PropTypes.string.isRequired
  }),
}

export default useDepartureTimes;
