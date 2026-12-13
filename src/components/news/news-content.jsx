import PropTypes from 'prop-types';
import Utils from '@/lib/classes/Utils.js';

const NewsContent = ({content}) => (
  <>
    {content.map((item, index) => (
      <p className="text-body-secondary m-0 p-0" key={index}>
        {Utils.processContents(item.replace(/<\/*>/g, ''))}
      </p>
    ))}
  </>
);

NewsContent.propTypes = {
  content: PropTypes.arrayOf(PropTypes.string).isRequired,
};

export default NewsContent;
