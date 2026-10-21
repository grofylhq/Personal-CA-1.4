import React from "react";
import { PortalFieldCollection } from "@designcodeio/threeui/components/PortalFieldCollection";
import { NebulaBackground } from "@designcodeio/threeui/components/NebulaBackground";
import { FluidFieldBackground } from "@designcodeio/threeui/components/FluidFieldBackground";
import { PlasmaButton } from "@designcodeio/threeui/components/PlasmaButton";
import "@designcodeio/threeui/style.css";

export function Scene() {
  return (
    <div className="shader-frame w-full h-full">
      <PortalFieldCollection />
    </div>
  );
}

export function NebulaScene() {
  return (
    <div className="shader-frame w-full h-full">
      <NebulaBackground />
    </div>
  );
}

export function FluidFieldScene() {
  return (
    <div className="shader-frame w-full h-full">
      <FluidFieldBackground />
    </div>
  );
}

export function PlasmaButtonScene() {
  return (
    <div className="shader-frame w-full h-full">
      <PlasmaButton />
    </div>
  );
}

export default Scene;
