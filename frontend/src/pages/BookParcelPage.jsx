import { useEffect, useState } from "react";
import api from "../api";

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [booking, setBooking] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/hubs")
      .then(({ data }) => {
        const operationalHubs = data.data.filter(hub => hub.isOperational);
        setHubs(operationalHubs);
        setOriginHubId(operationalHubs[0]?._id || "");
      })
      .catch(() => setError("Unable to load hubs. Please try again."));
  }, []);

  const numericWeight = Number(weightKg);
  const baseCharge = 50 + 20 * (Number.isFinite(numericWeight) ? numericWeight : 0);
  const estimatedCharge = Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBooking(true);
    try {
      const { data } = await api.post("/parcels", {
        originHubId,
        destinationCity,
        weightKg: numericWeight,
        serviceType
      });
      setNotice(`Parcel booked successfully. Tracking ID: ${data.data.trackingId}`);
      setDestinationCity("");
      setWeightKg("");
      setServiceType("standard");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to book this parcel. Please try again.");
    } finally {
      setBooking(false);
    }
  }

  return <section className="panel formPanel">
    <p className="eyebrow">NEW SHIPMENT</p>
    <h1>Book a parcel</h1>
    <p className="muted">Enter the parcel details to see your estimated shipping charge.</p>
    <form onSubmit={submit}>
      <label>Origin hub
        <select value={originHubId} onChange={event => setOriginHubId(event.target.value)} required>
          {hubs.map(hub => <option key={hub._id} value={hub._id}>{hub.name} — {hub.city}</option>)}
        </select>
      </label>
      <label>Destination city
        <input value={destinationCity} onChange={event => setDestinationCity(event.target.value)} required />
      </label>
      <label>Weight (kg)
        <input type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={event => setWeightKg(event.target.value)} required />
      </label>
      <label>Service type
        <select value={serviceType} onChange={event => setServiceType(event.target.value)}>
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>
      </label>
      <div className="estimate">Estimated charge: ₹{estimatedCharge}</div>
      <button type="submit" disabled={booking || hubs.length === 0}>{booking ? "Booking…" : "Book parcel"}</button>
    </form>
    {notice && <p className="success" role="status">{notice}</p>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
