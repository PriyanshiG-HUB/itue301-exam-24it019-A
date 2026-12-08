import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";

const filters = ["All", "booked", "in-transit", "out-for-delivery", "delivered", "cancelled"];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api.get("/parcels/my", { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => { if (active) setParcels(data.data); })
      .catch(requestError => {
        if (!active) return;
        if (requestError.response?.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setError("Unable to load your parcels. Please try again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, logout, navigate]);

  const visibleParcels = useMemo(
    () => filter === "All" ? parcels : parcels.filter(parcel => parcel.status === filter),
    [parcels, filter]
  );

  async function cancelParcel(trackingId) {
    setActionError("");
    const parcel = parcels.find(item => item.trackingId === trackingId);
    if (!parcel) return;
    try {
      const { data } = await api.patch(`/parcels/${parcel._id}/cancel`);
      setParcels(current => current.map(item => item._id === parcel._id
        ? { ...item, ...data.data, originHubId: item.originHubId }
        : item));
    } catch (requestError) {
      setActionError(requestError.response?.data?.message || "Unable to cancel this parcel.");
    }
  }

  if (loading) return <p className="loading">Loading your parcels…</p>;
  if (error) return <p className="error" role="alert">{error}</p>;

  return <section>
    <div className="pageHeading">
      <div><p className="eyebrow">SHIPMENT HISTORY</p><h1>My parcels</h1></div>
      <label className="filterLabel">Filter
        <select value={filter} onChange={event => setFilter(event.target.value)}>
          {filters.map(status => <option key={status} value={status}>{status === "All" ? "All statuses" : status}</option>)}
        </select>
      </label>
    </div>
    {actionError && <p className="error" role="alert">{actionError}</p>}
    {visibleParcels.length
      ? <div className="parcelGrid">{visibleParcels.map(parcel => <ParcelCard
        key={parcel._id}
        trackingId={parcel.trackingId}
        destinationCity={parcel.destinationCity}
        weightKg={parcel.weightKg}
        serviceType={parcel.serviceType}
        status={parcel.status}
        charge={parcel.charge}
        onCancel={cancelParcel}
      />)}</div>
      : <div className="panel emptyState"><h2>No parcels found</h2><p>Book a parcel to see it listed here.</p></div>}
  </section>;
}
