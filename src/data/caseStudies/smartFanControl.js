/* SPEC-13 — Smart Fan CV Control: Edge AI & Computer Vision
/* SPEC-13 Part — Level 2 (Medium Project)
/* Per-project case study data (split from projectCaseStudies.js) */

export const smartFanControl = {
  id: "smart-fan-control",
  title: "Smart Fan CV Control",
  tagline: "A touchless smart fan controlled using face verification and hand gesture recognition to improve accessibility for people with physical disabilities.",
  overview: {
    role: "Software & Computer Vision Developer",
    duration: "3–4 months",
    teamSize: 3,
    status: "Completed",
    database: "None (local runtime state)",
    technologies: ["Raspberry Pi 4", "DeepFace (ArcFace)", "MediaPipe", "FastAPI", "GPIO/PWM", "OpenCV", "MOSFET Driver", "Python"],
  },
  context:
    "This academic project combined hardware control and computer vision to create a contactless cooling interface. The goal was to replace physical interaction with natural human gestures and face authentication, exploring how CV can make everyday devices more accessible.",
  problem:
    "Traditional fan controls are mechanical and require physical button or switch interaction. For users with limited mobility, these interactions can become difficult or impossible. The project explored how computer vision can replace conventional physical controls with natural human interaction, making device automation more accessible.",
  users: {
    primary: ["People with physical disabilities requiring touchless interaction"],
    secondary: ["Smart home enthusiasts", "Students and makers exploring CV interfaces"],
  },
  goals: [
    "Enable touchless fan speed control using hand gesture recognition (1–5 fingers → fan speeds).",
    "Secure physical device access with biometric face authentication.",
    "Run entirely on local hardware without cloud dependency.",
  ],
  constraints: [
    "Hardware limited to Raspberry Pi 4 and a simple DC fan with MOSFET driver.",
    "Need to integrate vision processing, state management, and GPIO control in one system.",
    "Real-time processing must remain responsive on limited edge hardware.",
  ],
  alternatives: [
    {
      option: "Simple sensor-based fan controller (temperature or motion trigger)",
      pros: ["Easier hardware integration", "More reliable operation"],
      cons: ["Less innovative", "No personalization or security"],
    },
    {
      option: "Voice-activated control (speech recognition)",
      pros: ["Natural interaction for many users", "Good accessibility potential"],
      cons: ["Requires audio processing libraries", "Less discreet in quiet environments"],
    },
    {
      option: "Gesture-based control with face authentication (chosen)",
      pros: ["Gesture maps naturally to finger count", "Combines security with convenience"],
      cons: ["Requires good lighting", "Computationally heavier than simple sensors"],
    },
  ],
  challenges: [
    {
      challenge: "Running computer vision models on Raspberry Pi 4.",
      why: "Raspberry Pi has limited CPU resources compared to desktop hardware. Real-time image processing can easily introduce lag or dropped frames.",
      response: "Selected lightweight CV libraries (DeepFace, MediaPipe) and optimized the processing pipeline to reduce unnecessary computation. Used frame sampling to balance responsiveness and CPU load.",
      outcome: "Face and hand detection ran alongside the live camera feed on the Pi.",
    },
    {
      challenge: "Maintaining smooth camera performance during authentication.",
      why: "Face verification requires additional computation that can interrupt the continuous video stream.",
      response: "Separated verification into background processing while keeping the camera stream active. Used a lightweight ArcFace model for fast embedding comparison.",
      outcome: "The camera preview kept running while verification happened in the background.",
    },
    {
      challenge: "Preventing unauthorized fan control.",
      why: "Gesture recognition alone cannot distinguish between authorized and unauthorized users.",
      response: "Added a face verification stage before enabling gesture recognition. Only authenticated users can access the control interface.",
      outcome: "Gesture control is only enabled after a face match, so unauthenticated users cannot reach the control interface.",
    },
    {
      challenge: "Managing multiple system states (idle, authenticating, active, no-user).",
      why: "Face authentication and gesture recognition cannot run simultaneously without clear coordination, and system state must persist correctly across transitions.",
      response: "Implemented a Finite State Machine (FSM) that coordinates authentication and interaction flow with well-defined transitions and timeout handling.",
      outcome: "System behavior became predictable, easier to test, and easier to extend with new states.",
    },
  ],
  implementation: [
    {
      area: "Face Authentication",
      technology: ["DeepFace (ArcFace)", "OpenCV"],
      responsibility:
        "Enrolls authorized users and verifies identity before granting control access. Runs embedding comparison locally on Raspberry Pi.",
    },
    {
      area: "Gesture Recognition",
      technology: ["MediaPipe", "OpenCV"],
      responsibility:
        "Detects hand landmarks in real time. Maps finger count (1–5) to fan speed levels 1–5.",
    },
    {
      area: "Hardware Control",
      technology: ["Raspberry Pi 4", "GPIO", "MOSFET Driver", "PWM"],
      responsibility:
        "Generates PWM signals through GPIO pins to control MOSFET driver. Manages fan speed transitions smoothly.",
    },
    {
      area: "System Orchestration",
      technology: ["FastAPI", "Python"],
      responsibility:
        "Coordinates camera capture, CV inference, state transitions, and GPIO control. Exposes local monitoring endpoints.",
    },
  ],
  architecture:
    "USB Camera → OpenCV → DeepFace (ArcFace) Verification → Authentication Success → MediaPipe Hand Tracking → Gesture Recognition → GPIO PWM → MOSFET Driver → DC Fan Speed Control.",
  decisions: [
    {
      technology: "Raspberry Pi 4",
      reason: "Provides affordable edge computing capable of running computer vision locally.",
      tradeoff: "Limited CPU resources compared to desktop computers.",
      contribution: "Acts as the central processing unit for the entire system.",
    },
    {
      technology: "MediaPipe",
      reason: "Detects hand landmarks in real time on low-power hardware.",
      tradeoff: "Requires good lighting for optimal detection.",
      contribution: "Recognizes finger gestures used to control fan speed.",
    },
    {
      technology: "DeepFace (ArcFace)",
      reason: "Provides facial verification before granting access.",
      tradeoff: "Verification requires additional computation.",
      contribution: "Restricts system access to authorized users.",
    },
    {
      technology: "FastAPI",
      reason: "Exposes lightweight system endpoints while remaining asynchronous.",
      tradeoff: "Adds another software component.",
      contribution: "Supports monitoring and system integration.",
    },
    {
      technology: "OpenCV",
      reason: "Handles camera input and image preprocessing.",
      tradeoff: "Requires efficient frame management.",
      contribution: "Provides the video stream used by all vision components.",
    },
  ],
  tradeOffs: [
    {
      decision: "Run all vision models locally instead of cloud inference.",
      benefit: "Lower latency, offline capability, and privacy (no face data leaves the device).",
      cost: "Higher compute demand on the Raspberry Pi 4. Limited by available RAM and CPU.",
    },
    {
      decision: "Use a Finite State Machine for system orchestration.",
      benefit: "Predictable state transitions. Easier to test, debug, and extend.",
      cost: "Requires careful design upfront. More code than simple sequential logic.",
    },
    {
      decision: "Use MediaPipe instead of a custom hand tracking model.",
      benefit: "Pre-trained, optimized for real-time performance, well-documented.",
      cost: "External dependency (Google). May not be as customizable as a custom model.",
    },
  ],
  result: [
    "Delivered a working prototype that requires a verified face (DeepFace/ArcFace) before it accepts gesture input.",
    "Maps 1–5 detected fingers to five PWM fan-speed levels on a DC fan through GPIO and a MOSFET driver.",
    "Runs the entire vision pipeline locally on a Raspberry Pi 4, with no cloud inference or network dependency.",
  ],
  reflection:
    "This project demonstrated that computer vision can replace conventional physical interaction for accessibility-focused applications. Implementing the solution on Raspberry Pi emphasized the importance of balancing AI capability with hardware limitations. The project also reinforced the value of state-based architecture (FSM) when coordinating multiple AI components that share a physical output.",
  futureImprovements: [
    "Add continuous face recognition (authenticated users stay recognized without re-authenticating).",
    "Support multiple authorized users with per-user gesture preferences.",
    "Integrate voice commands as an alternative control method.",
    "Build a mobile monitoring dashboard for remote system status.",
  ],
  technologies: [
    "Raspberry Pi 4",
    "DeepFace (ArcFace)",
    "MediaPipe",
    "FastAPI",
    "OpenCV",
    "GPIO/PWM",
    "MOSFET Driver",
    "Python",
  ],
};
