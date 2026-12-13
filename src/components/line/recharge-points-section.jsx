import PropTypes from 'prop-types';
import Title from '@/components/ui/title/title.jsx';
import ListRechargePoints from '@/components/list-recharge-points/list-recharge-points.jsx';

function RechargePointsSection({line}) {
  return (
    <section id="pontos-de-recarga" className="pt-3">
      <Title type="h3" classX="pb-2 text-body-secondary">Pontos de recarga</Title>
      <ListRechargePoints id_company={line.company_id}/>
    </section>
  );
}

RechargePointsSection.propTypes = {
  line: PropTypes.object.isRequired,
};

export default RechargePointsSection;
