import React from "react";
import { Composition } from "remotion";
import { DynamicComp } from "./DynamicComp";
import { ElectricTwinIntro } from "./ElectricTwinIntro";
import { ProductUIDemo } from "./ProductUIDemo";
import { ProductUIDemoV2 } from "./ProductUIDemoV2";
import { FocusGroups } from "./FocusGroups";
import { FocusGroupsSwipe } from "./FocusGroupsSwipe";

const defaultCode = `import { AbsoluteFill } from "remotion";
export const MyAnimation = () => <AbsoluteFill style={{ backgroundColor: "#000" }} />;`;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ProductUIDemo"
        component={ProductUIDemo}
        durationInFrames={540}
        fps={30}
        width={2160}
        height={2160}
      />
      <Composition
        id="ProductUIDemoV2"
        component={ProductUIDemoV2}
        durationInFrames={540}
        fps={30}
        width={2160}
        height={2160}
      />
      <Composition
        id="FocusGroups"
        component={FocusGroups}
        durationInFrames={900}
        fps={30}
        width={2160}
        height={2160}
      />
      <Composition
        id="FocusGroupsSwipe"
        component={FocusGroupsSwipe}
        durationInFrames={480}
        fps={30}
        width={2160}
        height={2160}
      />
      <Composition
        id="ElectricTwinIntro"
        component={ElectricTwinIntro}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="DynamicComp"
        component={DynamicComp}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ code: defaultCode }}
        calculateMetadata={({ props }) => ({
          durationInFrames: props.durationInFrames as number,
          fps: props.fps as number,
        })}
      />
    </>
  );
};
