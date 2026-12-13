import {ListGroup} from 'react-bootstrap';
import Utils from '@/lib/classes/Utils.js';

export default function FareHistoryDetails({fare, lastModified}) {
  return (
    <ListGroup>
      <ListGroup.Item>
        <span className="d-block text-primary">BRL {fare?.toString()?.replace(".", ",")}</span>
        <span className="text-body-tertiary">
          Tarifa atualizada em {Utils.renderText(Utils.safeParseDate(lastModified?.toString()).format("DD/MM/YYYY"))}
        </span>
      </ListGroup.Item>
    </ListGroup>
  );
}
