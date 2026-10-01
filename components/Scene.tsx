import React from 'react';
import { PortalFieldCollection, ShaderButtons } from "@designcodeio/threeui";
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

export function PlasmaButtonScene() {
  return (
    <div className="shader-frame">
      <ShaderButtons
        variant="plasma-button"
        mode="dark"
        hue={0}
        saturation={1.00}
        brightness={1.00}
      />
    </div>
  );
}

export default Scene;
