export const qid = {
  title: "Quick Information Delivery (QID)",
  tagline: "A parts-delivery system for dispatch planning, live fleet monitoring, and delivery confirmation.",
  logos: [
    { name: "Depo Makassar", src: "/images/projects/qid-depo.webp" },
    { name: "Kalla Transport & Logistics", src: "/images/projects/qid-kalla.webp" },
  ],
  overview: {
    role: "Software Engineer Intern",
    status: "Internal logistics system",
    database: "MySQL",
    technologies: ["React", "TypeScript", "Leaflet", "Express", "MySQL"],
  },
  problem:
    "Dispatchers need to know which workshops have orders, which truck is assigned, and which stops are complete. GPS alone can show where a truck was last seen, but not whether goods were handed over.",
  decisions: [
    {
      technology: "Server-Sent Events with polling fallback",
      reason: "Push new fleet snapshots to the staff dashboard without continuous polling while the stream is healthy.",
      tradeoff: "If the stream drops, the dashboard polls for updates. Neither path makes old GPS readings fresh.",
    },
    {
      technology: "Separate planned runs from actual departures",
      reason: "Scheduling a route is not the same as leaving the depot. A qualifying new GPS sample outside the depot geofence starts the run and records the sample time.",
      tradeoff: "That time is the first qualifying observation, not the exact moment the truck crossed the boundary.",
    },
  ],
  architecture:
    "An Express API pulls positions from the GPS provider and stores them in MySQL alongside route runs and delivery stops. React and Leaflet render the staff map. Driver and customer portals use separate sessions; the API scopes each response to the account’s assignments or shipments.",
  implementation: [
    {
      area: "Fleet monitoring",
      responsibility: "Staff can see vehicle positions, GPS freshness, and stop progress on the same map. Selecting a vehicle shows its assigned route and delivery stops.",
    },
    {
      area: "Dispatch and route planning",
      responsibility: "Dispatchers assign a truck and driver to a route and select workshops with orders. The manifest follows the route’s configured stop order, not the order in pasted text. Skipped stops stay in the record without counting as deliveries.",
    },
    {
      area: "Delivery confirmation",
      responsibility: "A geofence can confirm eligible stops using the receiving point and GPS samples. If a shipment is diverted from a workshop to a branch, proximity alone cannot confirm handover.",
    },
    {
      area: "Driver portal and photo evidence",
      responsibility: "The driver sees assigned trips separately, even when they share a truck. If GPS has not closed an eligible stop after handover, the driver can submit a photo and recipient name. Staff can make a manual confirmation with a reason.",
    },
    {
      area: "Customer tracking portal",
      responsibility: "Customers can follow shipments visible to their account and switch between deliveries. A branch handover is shown as delivery to that branch, not receipt by the final workshop.",
    },
    {
      area: "Delivery KPIs and audit trail",
      responsibility: "Staff compare recorded departure and confirmation times with planned times, inspect individual trips and stops, and export filtered Excel reports. Audit logs record who acted; stop details show how delivery was confirmed.",
    },
  ],
};
