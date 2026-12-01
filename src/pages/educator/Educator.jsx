import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import SideBar from "../../components/educator/SideBar";
import Navbar from "../../components/educator/Navbar";
import Footer from "../../components/educator/Footer";
import { AppContext } from "../../context/AppContext";

const Educator = () => {
  const { isEducator } = useContext(AppContext);

  if (!isEducator) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="text-default min-h-screen bg-white">
      <Navbar />
      <div className="flex">
        <SideBar />
        <div className="flex-1">{<Outlet />}</div>
      </div>
      <Footer />
    </div>
  );
};

export default Educator;
