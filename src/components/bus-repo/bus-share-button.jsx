import PropTypes from "prop-types";

import ShareButton from "@/components/ui/share-button/share-button.jsx";

function BusShareButton({vehicle}) {
  return (
    <ShareButton
      fallbackTitle={`Ônibus ${vehicle.licensePlate}`}
      shareText={`Confira as informações do veículo placa ${vehicle.licensePlate}, frota ${vehicle.fleetNumber} da empresa ${vehicle.company.name}.`}
    />
  );
}

BusShareButton.propTypes = {
  vehicle: PropTypes.object,
};

export default BusShareButton;
