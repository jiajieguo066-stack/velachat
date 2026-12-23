"use client";

import { useEffect } from "react";

export function LiveWidget({ agentId }: { agentId: string }) {
  useEffect(() => {
    if (document.querySelector(`script[data-agent-id="${agentId}"]`)) return;
    const script = document.createElement("script");
    script.src = "/widget.js";
    script.async = true;
    script.setAttribute("data-agent-id", agentId);
    document.body.appendChild(script);
  }, [agentId]);
  return null;
}
