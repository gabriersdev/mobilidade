import {Outlet} from "react-router-dom";
import AppLayout from "@/components/layout/app-layout.jsx";

function OpenForAll() {
  return (
    <AppLayout>
      <Outlet/>
    </AppLayout>
  );
}

export default OpenForAll;
