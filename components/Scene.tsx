import React from 'react';
import { PortalFieldCollection } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";

export function Scene() {
  return (
    <div className="shader-frame">
      <PortalFieldCollection
        speed={1.44}
        size={1.49}
        length={1.00}
        density={1.49}
        opacity={1.00}
        hue={9}
        saturation={1.00}
        brightness={0.98}
      />
    </div>
  );
}

export default Scene;
