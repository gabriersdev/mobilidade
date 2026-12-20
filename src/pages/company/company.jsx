import {useEffect} from "react";
import {useParams} from "react-router-dom";
import CompanyList from "@/pages/company/company-list.jsx";
import CompanyDetail from "@/pages/company/company-detail.jsx";
import bcAll from "@/components/breadcrumb-app/breadcrumb-context.jsx";

const useBreadcrumb = bcAll.useBreadcrumb;

function Company() {
  const {id} = useParams();
  const {setLabel} = useBreadcrumb();

  useEffect(() => {
    setLabel("company", "Companhias");
    if (!id) {
      document.title = "Mobilidade - Companhias";
    }
  }, [id, setLabel]);

  return id ? <CompanyDetail/> : <CompanyList/>;
}

export default Company;
