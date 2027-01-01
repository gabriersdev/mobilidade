import {useCallback, useMemo, useRef} from "react";
import PropTypes from "prop-types";
import Pagination from "react-bootstrap/Pagination";

const SCROLL_OFFSET_PX = 10 * 16;
const SCROLL_DELAY_MS = 100;
const SHOW_NEIGHBORS = 2;

function PaginationWithItems({items, itemsPerPage, beforeSelector, classNameOfContainer, currentPage, onPageChange}) {
  const paginationElement = useRef();

  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems);
  const displayedItems = items.slice(startIndex, endIndex);

  const handleClick = useCallback((pageNumber) => {
    if (paginationElement.current) {
      setTimeout(() => {
        window.scroll({
          behavior: "smooth",
          top: (paginationElement.current?.offsetTop ?? 300) - SCROLL_OFFSET_PX,
        });
      }, SCROLL_DELAY_MS);
    }
    onPageChange(pageNumber);
  }, [onPageChange]);

  const paginationSelector = useMemo(() => {
    if (totalPages <= 1) return null;

    const renderPageItem = (number) => (
      <Pagination.Item
        key={number}
        active={number === currentPage}
        onClick={() => handleClick(number)}
      >
        {number}
      </Pagination.Item>
    );

    const pageItems = [];
    if (totalPages <= 5 || currentPage <= 3) {
      for (let number = 1; number <= Math.min(5, totalPages); number++) {
        pageItems.push(renderPageItem(number));
      }
    } else if (currentPage >= totalPages - 2) {
      for (let number = totalPages - 4; number <= totalPages; number++) {
        pageItems.push(renderPageItem(number));
      }
    } else {
      pageItems.push(renderPageItem(1));
      for (let number = currentPage - SHOW_NEIGHBORS; number <= currentPage + SHOW_NEIGHBORS; number++) {
        pageItems.push(renderPageItem(number));
      }
      pageItems.push(renderPageItem(totalPages));
    }

    return (
      <Pagination className="p-0 overflow-x-scroll m-0">
        <Pagination.First onClick={() => handleClick(1)} disabled={currentPage === 1}/>
        <Pagination.Prev onClick={() => handleClick(currentPage - 1)} disabled={currentPage === 1}/>
        {pageItems}
        <Pagination.Next onClick={() => handleClick(currentPage + 1)} disabled={currentPage === totalPages}/>
        <Pagination.Last onClick={() => handleClick(totalPages)} disabled={currentPage === totalPages}/>
      </Pagination>
    );
  }, [currentPage, totalPages, handleClick]);

  if (totalItems === 0) return <p>Nenhuma linha encontrada.</p>;

  return (
    <div ref={paginationElement}>
      {beforeSelector && (
        <div className="mt-0">
          {paginationSelector}
        </div>
      )}
      <div className={classNameOfContainer}>
        {displayedItems}
      </div>
      <div className="mt-3">
        {paginationSelector}
      </div>
    </div>
  );
}

PaginationWithItems.propTypes = {
  items: PropTypes.array.isRequired,
  itemsPerPage: PropTypes.number.isRequired,
  beforeSelector: PropTypes.bool,
  classNameOfContainer: PropTypes.string,
  currentPage: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
};

export default PaginationWithItems;
