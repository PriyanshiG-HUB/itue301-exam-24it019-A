import parcelEvents from "../events/parcelEvents.js";

export function registerNotificationListener() {
  parcelEvents.on("parcel-booked", async ({ trackingId, destinationCity, customerEmail }) => {
    try {
      console.log(`[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} to=${customerEmail}`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log(`[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId} destination=${destinationCity}`);
    } catch (error) {
      console.error(`[NOTIFY] failed ${new Date().toISOString()} trackingId=${trackingId}: ${error.message}`);
    }
  });
}
