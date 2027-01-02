import PropTypes from 'prop-types';
import {useEffect} from "react";

import NavLink from './news-nav-link.jsx';

const NewsNavigation = ({prevArticle, currentArticle, nextArticle}) => {
  // TODO - acredito que não seja o ideal esta troca de título da página ser feita aqui, em um componente "de apoio"
  useEffect(() => {
    document.title = currentArticle.title;
  }, [prevArticle, nextArticle]);
  
  return (
    <div className="d-flex justify-content-between mt-4 gap-3">
      <NavLink article={prevArticle} direction="prev"/>
      <NavLink article={nextArticle} direction="next"/>
    </div>
  )
};

NewsNavigation.propTypes = {
  prevArticle: PropTypes.object,
  nextArticle: PropTypes.object,
};

export default NewsNavigation;
