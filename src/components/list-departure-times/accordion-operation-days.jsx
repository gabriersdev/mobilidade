import {useContext, useEffect, useState} from "react";
import Accordion from "@/components/ui/accordion/accordion.jsx";
import {ThemeContext} from "@/components/ui/theme-context/theme-context-obj.js";
import {TimeContext} from "@/components/list-departure-times/departure-time-context.jsx";
import Utils from "@/lib/classes/Utils.js";
import AccordionOperationDayItem from "./accordion-operation-day-item.jsx";

function AccordionOperationDays() {
  const {setDirectionDefaultEventKey} = useContext(TimeContext);
  const {departureTimes, uniqueDaysForDirection, index, direction, directionName, observations, type, scope, departureLocation, departureDestination} = useContext(ThemeContext);
  
  const [dayData, setDayData] = useState(null);
  
  useEffect(() => {
    let isCancelled = false;
    
    async function fetchData() {
      if (!uniqueDaysForDirection?.[index]) return;
      
      const daysForDirection = uniqueDaysForDirection[index];
      const convertedDayNames = await Promise.all(
        daysForDirection.map((day) => Utils.convertNumberToDay(day))
      );
      
      const defaultIndex = await Utils.getBestMatchDayIndex(daysForDirection, scope);
      const newDefaultKey = defaultIndex !== -1 ? [defaultIndex.toString()] : [];
      
      if (isCancelled) return;
      
      setDirectionDefaultEventKey(direction, newDefaultKey);
      setDayData({daysForDirection, convertedDayNames, defaultIndex});
    }
    
    fetchData().then();
    
    return () => {
      isCancelled = true;
    };
  }, [uniqueDaysForDirection, index, direction, scope, setDirectionDefaultEventKey]);
  
  if (!dayData) return <div>Carregando dias de operação...</div>;
  
  const {daysForDirection, convertedDayNames, defaultIndex} = dayData;
  const totalItems = daysForDirection.length;
  const directionDefaultEventKey = defaultIndex !== -1 ? [defaultIndex.toString()] : [];
  
  return (
    <Accordion defaultEventKey={directionDefaultEventKey}>
      {daysForDirection.map((day, j) => {
        let dayConverted = convertedDayNames[j] || "Dia inválido";
        
        if (dayConverted.includes("PC 1") && departureLocation) dayConverted = dayConverted.replace("PC 1", `${departureLocation}`);
        else if (dayConverted.includes("PC 2") && departureDestination) dayConverted = dayConverted.replace("PC 2", `${departureDestination}`);
        
        const departureTimesDay = departureTimes.filter((item) => item.day === day && item.direction === direction);
        const isToday = defaultIndex === j;
        
        return (
          <div key={j}>
            <AccordionOperationDayItem
              key={j}
              j={j}
              dayConverted={dayConverted}
              isToday={isToday}
              totalItems={totalItems}
              departureTimesDay={departureTimesDay}
              directionName={directionName}
              observations={observations}
              type={type}
            />
          </div>
        );
      })}
    </Accordion>
  );
}

export default AccordionOperationDays;
