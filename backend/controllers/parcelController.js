import Customer from "../models/Customer.js";
import Hub from "../models/Hub.js";
import Parcel from "../models/Parcel.js";
import parcelEvents from "../events/parcelEvents.js";

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  return Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge);
}

function createTrackingId() {
  return `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function bookParcel(req, res) {
  const { originHubId, destinationCity, weightKg, serviceType = "standard" } = req.body || {};
  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: "Origin hub is missing or inactive" });
  }
  const customer = await Customer.findById(req.user.id).select("email");
  if (!customer) return res.status(401).json({ success: false, message: "Customer account not found" });

  const parcel = await Parcel.create({
    trackingId: createTrackingId(),
    customerId: customer._id,
    originHubId: hub._id,
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType,
    charge: calculateCharge(weightKg, serviceType)
  });
  res.status(201).json({ success: true, data: parcel });
  parcelEvents.emit("parcel-booked", {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    customerEmail: customer.email
  });
}

export async function listMyParcels(req, res) {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate("originHubId", "name city");
  res.json({ success: true, data: parcels });
}

export async function listAllParcels(req, res) {
  const parcels = await Parcel.find()
    .sort({ createdAt: -1 })
    .populate("customerId", "name email")
    .populate("originHubId", "name city");
  res.json({ success: true, data: parcels });
}

export async function cancelParcel(req, res) {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: "Parcel not found" });
  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: "You can only cancel your own parcels" });
  }
  if (parcel.status !== "booked") {
    return res.status(400).json({ success: false, message: "Only booked parcels can be cancelled" });
  }
  parcel.status = "cancelled";
  await parcel.save();
  res.json({ success: true, data: parcel });
}

export async function updateParcelStatus(req, res) {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: "Parcel not found" });
  const currentIndex = FLOW.indexOf(parcel.status);
  if (req.body?.status !== FLOW[currentIndex + 1]) {
    return res.status(400).json({ success: false, message: "Status must advance by one step" });
  }
  parcel.status = req.body.status;
  await parcel.save();
  res.json({ success: true, data: parcel });
}
