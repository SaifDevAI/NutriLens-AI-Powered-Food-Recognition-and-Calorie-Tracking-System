"use client";
import Brand from "../components/Brand";

import { useEffect, useState } from "react";

export default function Loading() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActive(index => (index + 1) % 3), 250);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="loadingScreen" role="status" aria-label="Loading NutriLens">
      <Brand />
      <div className="loadingDots" aria-hidden="true">
        {[0, 1, 2].map(index => (
          <span key={index} className={index === active ? "active" : ""} />
        ))}
      </div>
    </div>
  );
}
