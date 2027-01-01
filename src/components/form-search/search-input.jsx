import PropTypes from 'prop-types';
import { Button } from "react-bootstrap";
import GenericCombobox from "@/components/ui/combo-box/combo-box.jsx";

const SearchInput = ({
  searchHistory,
  onSelectedItemChange,
  onInputValueChange,
  placeholder,
  initialValue,
  onSearch,
}) => {
  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      // Allow form submission by default. Only call onSearch if it's explicitly passed.
      if (onSearch) onSearch(event);
    }
  };

  return (
    <>
      <div className="input-group d-flex align-items-center mt-2">
        <GenericCombobox
          items={searchHistory}
          itemToString={(item) => (item ? item.name : '')}
          onSelectedItemChange={onSelectedItemChange}
          onInputValueChange={onInputValueChange}
          placeholder={placeholder}
          initialValue={initialValue}
          label={""}
          subLabel={"Pesquisas recentes"}
          required={true}
          onKeyDown={handleKeyDown}
        />
        <Button variant="default" className="border text-body-tertiary d-none d-md-block" type="submit" aria-label="Pesquisar">
          <i className="bi bi-search" aria-hidden="true"></i>
        </Button>
      </div>
      <Button variant="secondary" className="mt-2 w-100 rounded-0 d-md-none" type="submit" aria-label="Pesquisar">
        <i className="bi bi-search" aria-hidden="true"></i>
      </Button>
    </>
  );
}

SearchInput.propTypes = {
  searchHistory: PropTypes.array.isRequired,
  onSelectedItemChange: PropTypes.func.isRequired,
  onInputValueChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string.isRequired,
  initialValue: PropTypes.string,
  onSearch: PropTypes.func,
};

SearchInput.defaultProps = {
  onSearch: () => {
  },
};

export default SearchInput;
