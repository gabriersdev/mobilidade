import PropTypes from 'prop-types';
import moment from 'moment';

import Title from '@/components/ui/title/title.jsx';
import Utils from '@/lib/classes/Utils.js';

const NewsHeader = ({title, publishDate, resume}) => (
  <hgroup className="d-flex flex-column gap-1">
    <Title type="h2" classX="text-balance text-body">
      {Utils.renderText(title)}
    </Title>
    <p className="text-body-tertiary m-0 p-0">
      Sabará, {Utils.renderText(moment(publishDate).format('DD/MM/YY'))} | {Utils.renderText(resume)}
    </p>
  </hgroup>
);

NewsHeader.propTypes = {
  title: PropTypes.string.isRequired,
  publishDate: PropTypes.string.isRequired,
  resume: PropTypes.string.isRequired,
};

export default NewsHeader;
