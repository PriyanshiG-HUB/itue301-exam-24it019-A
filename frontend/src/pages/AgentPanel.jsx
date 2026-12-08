import { useEffect, useState } from "react";
import api from "../api";

const NEXT_STATUS = {
  booked: "in-transit",
  "in-transit": "out-for-delivery",
  "out-for-delivery": "delivered"
};

export default function AgentPanel() {
  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOperations() {
    setLoading(true);
    setError("");
    try {
      const [hubResult, parcelResult] = await Promise.all([
        api.get("/hubs"),
        api.get("/parcels")
      ]);
      setHubs(hubResult.data.data);
      setParcels(parcelResult.data.data);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setError("Your session expired. Please sign in again.");
      } else if (requestError.response?.status === 403) {
        setError("Agent access is required to view operations.");
      } else {
        setError("Unable to load operations data.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOperations();
  }, []);

  async function toggleHub(id) {
    setError("");
    try {
      const { data } = await api.patch(`/hubs/${id}`);
      setHubs(current => current.map(hub => hub._id === id ? data.data : hub));
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setError("Your session expired. Please sign in again.");
      } else if (requestError.response?.status === 403) {
        setError("Agent access is required to update a hub.");
      } else {
        setError(requestError.response?.data?.message || "Unable to update this hub.");
      }
    }
  }

  async function advanceParcel(parcelId) {
    const parcel = parcels.find(item => item._id === parcelId);
    const nextStatus = NEXT_STATUS[parcel?.status];
    if (!nextStatus) return;

    setError("");
    try {
      const { data } = await api.patch(`/parcels/${parcelId}/status`, { status: nextStatus });
      setParcels(current => current.map(item =>
        item._id === parcelId ? { ...item, ...data.data } : item
      ));
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setError("Your session expired. Please sign in again.");
      } else if (requestError.response?.status === 403) {
        setError("Agent access is required to update parcel status.");
      } else {
        setError(requestError.response?.data?.message || "Unable to update parcel status.");
      }
    }
  }

  if (loading) return <p className="loading">Loading agent tools…</p>;

  return <section>
    <p className="eyebrow">OPERATIONS</p>
    <h1>Agent panel</h1>
    <p className="muted">Manage hub operations and parcel status progression.</p>
    {error && <p className="error" role="alert">{error}</p>}

    <h2>Hubs</h2>
    {hubs.length === 0
      ? <div className="panel emptyState"><p>No hubs found.</p></div>
      : <div className="hubList">
        {hubs.map(hub => <article className="hubCard" key={hub._id}>
          <div><h2>{hub.name}</h2><p>{hub.city} · {hub.pincode}</p></div>
          <div className="hubAction">
            <span className={`badge ${hub.isOperational ? "green" : "grey"}`}>
              {hub.isOperational ? "Operational" : "Inactive"}
            </span>
            <button className="secondaryButton" onClick={() => toggleHub(hub._id)}>Toggle status</button>
          </div>
        </article>)}
      </div>}

    <h2 className="sectionHeading">Parcels</h2>
    {parcels.length === 0
      ? <div className="panel emptyState"><p>No parcels found.</p></div>
      : <div className="parcelGrid">
        {parcels.map(parcel => {
          const nextStatus = NEXT_STATUS[parcel.status];
          return <article className="parcelCard" key={parcel._id}>
            <div className="cardTop">
              <h3>{parcel.trackingId}</h3>
              <span className={`badge ${parcel.status === "delivered" ? "green" : parcel.status === "cancelled" ? "grey" : "blue"}`}>
                {parcel.status}
              </span>
            </div>
            <p><strong>Customer:</strong> {parcel.customerId?.name || parcel.customerId?.email || "Unknown"}</p>
            <p><strong>Destination:</strong> {parcel.destinationCity}</p>
            <p><strong>Origin hub:</strong> {parcel.originHubId?.name || "Unknown"}{parcel.originHubId?.city ? ` — ${parcel.originHubId.city}` : ""}</p>
            <p><strong>Weight:</strong> {parcel.weightKg} kg</p>
            <p><strong>Service:</strong> {parcel.serviceType}{parcel.serviceType === "express" && <span className="expressTag">EXPRESS</span>}</p>
            <p><strong>Charge:</strong> ₹{parcel.charge}</p>
            {nextStatus
              ? <button className="secondaryButton" onClick={() => advanceParcel(parcel._id)}>Move to {nextStatus}</button>
              : <small>{parcel.status === "delivered" ? "Delivery complete" : parcel.status === "cancelled" ? "Cancelled" : "No next status"}</small>}
          </article>;
        })}
      </div>}
  </section>;
}
