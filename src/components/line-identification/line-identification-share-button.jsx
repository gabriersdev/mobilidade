import PropTypes from "prop-types";

import ShareButton from "@/components/ui/share-button/share-button.jsx";

function LineIdentificationShareButton({line}) {
  return (
    <ShareButton
      fallbackTitle={`Linha ${line.line_number} | ${line.line_name}`}
      shareText="Confira as informações da linha: horários de partida, pontos de recarga e parada, valor da tarifa, integração, compania entre outros."
    />
  );
}

LineIdentificationShareButton.propTypes = {
  line: PropTypes.object,
};

export default LineIdentificationShareButton;
