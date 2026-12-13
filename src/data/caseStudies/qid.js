export const qid = {
  title: "Quick Information Delivery (QID)",
  tagline: "A fleet monitoring dashboard for tracking vehicle positions and delivery progress from one screen.",
  problem:
    "Dispatchers need to see where a vehicle is and which deliveries are complete without switching between GPS tracking and delivery records.",
  decisions: [
    {
      technology: "Server-Sent Events with polling fallback",
      reason: "Push fleet updates to the dashboard without requiring continuous polling while the stream is healthy.",
      tradeoff: "If the stream drops, updates are only as frequent as the polling interval.",
      contribution: "The dashboard keeps receiving snapshots while the browser reconnects to the stream.",
    },
  ],
  architecture:
    "The Express API combines GPS telemetry with dispatch records in MySQL. React and Leaflet render vehicle markers, the selected route, and stop progress.",
};
