import {useContext} from "react";
import PropTypes from "prop-types";

import Card from "@/components/ui/card/card.jsx";
import Grid from "@/components/ui/grid/grid.jsx";
import SeeMore from "@/components/ui/see-more/see-more.jsx";
import {RechargeContext} from "./recharge-points-context-obj.js";

const ListPoints = ({data}) => {
  const {handlePointClick} = useContext(RechargeContext);
  
  return (
    <SeeMore mobileOnly={true} height={200}>
      <Grid>
        {data.map((rechargePoint, index) => {
          return (
            <a key={index} style={{cursor: "pointer"}}>
              <Card
                title={rechargePoint.point_name}
                subtitle={rechargePoint.address}
                onclick={(e) => handlePointClick(e, rechargePoint)}
                headerColumn={true}
                badge={(
                  <>
                    <div className={"text-primary align-items-center gap-1 d-none d-md-flex"}>
                      <i className="bi bi-credit-card-2-front-fill"></i>
                      <span className={"text-small"}>Ponto oficial de Recarga</span>
                    </div>
                  </>
                )}
              >
                <span className={"m-0 p-0 d-inline"}>
                  {rechargePoint.observations || "Não há observações sobre este ponto de recarga. Para maiores informações entre em contato com o estabelecimento do ponto de recarga."}
                </span>
              </Card>
            </a>
          )
        })}
      </Grid>
    </SeeMore>
  )
}

ListPoints.propTypes = {
  data: PropTypes.array.isRequired
}

export default ListPoints;
