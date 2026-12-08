import Hub from "../models/Hub.js";

export async function listHubs(req, res) {
  const hubs = await Hub.find().sort({ name: 1 });
  res.json({ success: true, data: hubs });
}

export async function toggleHub(req, res) {
  const hub = await Hub.findById(req.params.id);
  if (!hub) return res.status(404).json({ success: false, message: "Hub not found" });
  hub.isOperational = !hub.isOperational;
  await hub.save();
  res.json({ success: true, data: hub });
}
