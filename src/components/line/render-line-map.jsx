import PropTypes from "prop-types";
import {useEffect, useState} from "react";
import {Link} from "react-router-dom";

import Utils from "@/lib/classes/Utils.js";
import liveMap from "@/resources/live-map.js";
import Title from "@/components/ui/title/title.jsx";
import useDepartureTimes from "@/components/list-departure-times/use-departure-times.js";
import Alert from "@/components/ui/alert/alert.jsx";
import LineStaticMap, {ExternalLinkIcon} from "./line-static-map.jsx";
import {buildStaticMapFrameUrl} from "./line-map-utils.js";

export default function RenderLineMap({data}) {
  const line = data?.[0];
  const lineId = line?.line_id;
  const lineNumber = line?.line_number;
  const liveMapLink = lineId ? liveMap[lineId.toString()]?.[1] || null : null;
  const staticMapLink = line?.static_map;
  const hasStaticMap = Boolean(buildStaticMapFrameUrl(staticMapLink));

  const [liveMapStatus, setLiveMapStatus] = useState({lineId: null, operatesToday: false});
  const {data: departures, isLoaded} = useDepartureTimes(lineId);

  useEffect(() => {
    let isCancelled = false;

    async function checkLineOperationToday() {
      if (!lineId || !liveMapLink || isLoaded) return;

      if (!departures || departures.length === 0) {
        if (!isCancelled) setLiveMapStatus({lineId, operatesToday: false});
        return;
      }

      const uniqueDays = [...new Set(departures.map((d) => d.day))];
      const bestMatchIndex = await Utils.getBestMatchDayIndex(uniqueDays, line);

      if (!isCancelled) {
        setLiveMapStatus({lineId, operatesToday: bestMatchIndex !== -1});
      }
    }

    checkLineOperationToday().then();

    return () => {
      isCancelled = true;
    };
  }, [lineId, liveMapLink, isLoaded, departures, line]);

  const showLiveMap = Boolean(
    liveMapLink &&
    liveMapStatus.lineId === lineId &&
    liveMapStatus.operatesToday
  );

  if (!showLiveMap && !hasStaticMap) {
    return null;
  }

  return (
    <section id={"mapa"} className={"pt-3 d-flex flex-column gap-5"}>
      {showLiveMap && (
        <div>
          <Title type="h3" classX={" pb-2 text-body-secondary"}>Linha ao vivo</Title>
          <div className={"d-flex flex-column gap-2"}>
            <Alert variant={"info"} className={"m-0"}>
              <span>Para consultar o mapa ao vivo da linha é necessário{" "}</span>
              <Link
                to={liveMapLink}
                rel={"noreferrer noopener"}
                target={"_blank"}
                className={"text-info-emphasis fw-semibold"}
              >
                <span>acessar o website do Mobilibus</span>
              </Link>.
            </Alert>

            <div className={"d-flex"}>
              <Link
                className={"btn btn-primary d-flex gap-1 align-items-center mt-2"}
                style={{textDecoration: 'none'}}
                to={liveMapLink}
                rel={"noreferrer noopener"}
                target={"_blank"}
              >
                <span>Conferir no website Mobilibus</span>
                <ExternalLinkIcon/>
              </Link>
            </div>
          </div>
        </div>
      )}

      {hasStaticMap && (
        <LineStaticMap staticMapLink={staticMapLink} lineNumber={lineNumber}/>
      )}
    </section>
  );
}

RenderLineMap.propTypes = {
  data: PropTypes.array,
};
