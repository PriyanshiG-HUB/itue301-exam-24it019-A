import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { customer, logout } = useAuth();

  return <nav>
    <Link className="brand" to="/book">SwiftParcel</Link>
    <div className="navLinks">
      <Link to="/book">Book parcel</Link>
      <Link to="/my-parcels">My parcels</Link>
      {customer?.role === "agent" && <Link to="/agent">Agent panel</Link>}
      <span className="accountName">{customer?.name}</span>
      <button className="secondaryButton" onClick={logout}>Logout</button>
    </div>
  </nav>;
}
