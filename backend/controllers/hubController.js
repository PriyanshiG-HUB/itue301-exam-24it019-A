import NodeCache from "node-cache";
import Hub from "../models/Hub.js";

export const hubCache = new NodeCache({ stdTTL: 60 });

export async function listHubs(req, res) {
  const cachedHubs = hubCache.get("hubs:all");
  if (cachedHubs) {
    res.set("X-Cache", "HIT");
    return res.json({ success: true, data: cachedHubs });
  }
  const hubs = await Hub.find().sort({ name: 1 });
  hubCache.set("hubs:all", hubs);
  res.set("X-Cache", "MISS");
  res.json({ success: true, data: hubs });
}

export async function toggleHub(req, res) {
  const hub = await Hub.findById(req.params.id);
  if (!hub) return res.status(404).json({ success: false, message: "Hub not found" });
  hub.isOperational = !hub.isOperational;
  await hub.save();
  hubCache.del("hubs:all");
  res.json({ success: true, data: hub });
}
