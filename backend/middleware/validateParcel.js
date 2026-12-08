export function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];
  if (typeof destinationCity !== "string" || !destinationCity.trim()) errors.push("destinationCity must not be empty");
  if (typeof weightKg !== "number" || !Number.isFinite(weightKg)) errors.push("weightKg must be a number");
  if (serviceType !== undefined && !["standard", "express"].includes(serviceType)) {
    errors.push("serviceType must be standard or express");
  }
  if (errors.length) return res.status(400).json({ success: false, message: "Invalid parcel details", errors });
  next();
}
