import PropTypes from "prop-types";
import {AnimatePresence} from "framer-motion";

import Alert from "@/components/ui/alert/alert.jsx";
import AnimatedComponent from "@/components/ui/animated-component/animated-component.jsx";
import ExternalLink from "@/components/ui/external-link/external-link.jsx";
import {EXTERNAL_URLS} from "@/resources/constants.js";
import {getWeatherAlertText} from "./weather-utils.jsx";

function WeatherAlert({weatherData}) {
  const alertText = getWeatherAlertText(weatherData.current);

  if (!alertText) {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      <AnimatedComponent>
        <Alert variant="weather" margin="m-0" dismissible={true}>
          <span>
            <p className="m-0 p-0 d-inline-block">{alertText}</p>{" "}
            <ExternalLink className="text-info-emphasis fw-semibold d-inline-block" href={EXTERNAL_URLS.WEATHER_SABARA}>
              Saiba mais e veja a previsão do tempo para os próximos dias.
            </ExternalLink>
          </span>
        </Alert>
      </AnimatedComponent>
    </AnimatePresence>
  );
}

WeatherAlert.propTypes = {
  weatherData: PropTypes.object.isRequired,
};

export default WeatherAlert;
