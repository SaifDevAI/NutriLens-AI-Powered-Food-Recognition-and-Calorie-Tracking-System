"use client";

import { useEffect, useState } from "react";
import Loading from "../app/loading";

export default function Welcome() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 900);
    return () => clearTimeout(timer);
  }, []);

  return visible ? <Loading /> : null;
}
