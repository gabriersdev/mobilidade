import moment from "moment";

import Utils from "@/lib/classes/Utils.js";

export async function sortOperationDaysByDirection(data) {
  const uniqueDirections = [...new Set(data.map((item) => item.direction))].sort();
  const uniqueDaysForDirection = uniqueDirections.map((direction) => [
    ...new Set(data.filter((item) => item.direction === direction).map((item) => item.day)),
  ]);

  return Promise.all(
    uniqueDaysForDirection.map(async (directionItems) => {
      const dayPairs = await Promise.all(
        directionItems.map(async (dayId) => {
          const dayName = await Utils.convertNumberToDay(dayId);
          if (!dayName) {
            throw new Error(`Falha ao converter o dia para o número: ${dayId}`);
          }
          return [dayId, dayName];
        })
      );

      return dayPairs
        .sort((a, b) => a[1].localeCompare(b[1]))
        .map((pair) => pair[0]);
    })
  );
}

export const extractUniqueObservations = (observationsData) => {
  return observationsData
    .filter(o => o?.["observation"] !== null)
    .reduce((accumulator, observation) => {
      if (!accumulator.some(item => item.label === observation?.["observation_name"])) {
        accumulator.push({
          label: observation?.["observation_name"],
          abrev: observation?.["observation_abrev"],
        });
      }
      return accumulator;
    }, []);
};

export const enhanceDepartureTimes = (departureTimesData, observationsData, uniqueObservations) => {
  return departureTimesData.map(item => {
    const itemObservations = observationsData.filter(
      observation => observation?.["departure_time_id"] === item?.["schedule_id"]
    );
    
    return {
      ...item,
      observations: itemObservations.length
        ? itemObservations.map(observation => {
          const index = uniqueObservations.findIndex(
            o => o.label === observation?.["observation_name"]
          );
          return {
            abrev: observation?.["observation_abrev"],
            label: observation?.["observation_name"],
            index: index !== -1 ? index : 0,
          };
        })
        : null,
    };
  });
};

export function deduplicateDepartureTimes(data) {
  if (!data || !Array.isArray(data)) return data;

  const uniqueMap = new Map();

  for (const item of data) {
    const normalizedTime = item?.["departure_time"]
      ? String(item["departure_time"]).slice(0, 5)
      : "";
    const key = `${item?.direction}-${item?.day}-${normalizedTime}`;

    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, {
        ...item,
        observations: item.observations ? [...item.observations] : null,
      });
      continue;
    }

    if (item.observations?.length) {
      const existing = uniqueMap.get(key);
      const mergedObservations = existing.observations ? [...existing.observations] : [];

      for (const obs of item.observations) {
        const alreadyExists = mergedObservations.some(
          (existingObs) => existingObs.label === obs.label && existingObs.abrev === obs.abrev
        );
        if (!alreadyExists) {
          mergedObservations.push(obs);
        }
      }

      existing.observations = mergedObservations.length ? mergedObservations : null;
    }
  }

  return Array.from(uniqueMap.values());
}

export const applyNightObservations = (data) => {
  if (!data || !Array.isArray(data)) return data;
  return data.map((d) => {
    const originalDepartureTime = moment(`2020-01-01T${d?.["departure_time"] || "05:00:00"}`);
    const time = originalDepartureTime.isValid() ? +(originalDepartureTime.format("HH")) : 5;
    if (time >= 0 && time < 3) return {...d, observations: [...(d.observations ? d.observations : []), {"abrev": "NOT", "label": "Horário noturno. Veículo com capacidade reduzida e itinerário pode ser diferente do normal.", index: 14780142}]}
    return d;
  });
};
