const statusColors = {
  booked: "blue",
  "in-transit": "orange",
  "out-for-delivery": "purple",
  delivered: "green",
  cancelled: "grey"
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  return <article className="parcelCard">
    <div className="cardTop">
      <h3>{trackingId}</h3>
      <span className={`badge ${statusColors[status] || "grey"}`}>{status}</span>
    </div>
    <p><strong>Destination:</strong> {destinationCity}</p>
    <p><strong>Weight:</strong> {weightKg} kg</p>
    <p><strong>Service:</strong> {serviceType}{serviceType === "express" && <span className="expressTag">EXPRESS</span>}</p>
    <p><strong>Charge:</strong> ₹{charge}</p>
    {status === "booked" && <button className="dangerButton" onClick={() => onCancel(trackingId)}>Cancel</button>}
  </article>;
}
