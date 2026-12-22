import {useEffect, useMemo, useState} from 'react';
import Convert from '@/lib/classes/Convert.js';
import {compareSuspendedLast} from '@/lib/line-status-utils.js';

export const useLineFilters = (initialData) => {
  const [data, setData] = useState(initialData || []);
  const [filters, setFilters] = useState({
    sortOrder: 'none',
    lineType: '',
    isMetropolitan: '',
    company: '',
  });
  
  useEffect(() => {
    if (initialData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setData(initialData);
    }
  }, [initialData]);
  
  const lineTypes = useMemo(() => {
    if (Array.isArray(data)) {
      return [...new Set(data.map((line) => Convert.lineType(line.type)).filter(Boolean))];
    }
    return [];
  }, [data]);
  
  const filteredData = useMemo(() => {
    function sortByNumberAsc(a, b) {
      return String(a.line_number || '').localeCompare(String(b.line_number || ''));
    }

    function compareBySortOrder(a, b) {
      switch (filters.sortOrder) {
        case 'number-desc':
          return String(b.line_number || '').localeCompare(String(a.line_number || ''));
        case 'fare-asc':
          return (Number(a.fare) || 0) - (Number(b.fare) || 0);
        case 'fare-desc':
          return (Number(b.fare) || 0) - (Number(a.fare) || 0);
        case 'active-lines-asc':
          return sortByNumberAsc(a, b);
        case 'company-asc':
          return String(a.company_name || '').localeCompare(String(b.company_name || ''));
        case 'company-desc':
          return String(b.company_name || '').localeCompare(String(a.company_name || ''));
        case 'number-asc':
        default:
          return sortByNumberAsc(a, b);
      }
    }

    let processedData = [...data];

    // Filtering
    if (filters.lineType) processedData = processedData.filter(line => Convert.lineType(line.type) === filters.lineType);
    if (filters.isMetropolitan) processedData = processedData.filter(line => (filters.isMetropolitan === 'yes' ? line.is_metropolitan : !line.is_metropolitan));
    if (filters.company) processedData = processedData.filter(line => line.company_name === filters.company);

    // Sorting: always keep suspended lines at the end of the listing
    processedData.sort((a, b) => compareSuspendedLast(a, b) || compareBySortOrder(a, b));

    return processedData;
  }, [data, filters]);
  
  return {
    filteredData,
    filters,
    setFilters,
    lineTypes,
    setData,
  };
};
