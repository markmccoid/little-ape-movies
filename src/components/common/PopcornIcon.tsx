import React from "react";
import Svg, { Circle, Path, G } from "react-native-svg";

type Props = {
  size?: number;
  // "marked" is the red-striped box; "unmarked" is a grey outline version
  variant?: "marked" | "unmarked";
};

const PALETTE = {
  marked: { stripe: "#D62828", box: "#FFFFFF", outline: "#7A0E0E", kernel: "#FFF4D6" },
  unmarked: { stripe: "#9CA3AF", box: "#FFFFFF", outline: "#374151", kernel: "#FFFFFF" },
};

//~ Striped movie-theater popcorn box: a tall, tapered box with red and white stripes and
//~ popcorn heaped on top. Drawn here so its shape is not confused with the round trash can.
const PopcornIcon = ({ size = 24, variant = "marked" }: Props) => {
  const c = PALETTE[variant];
  return (
    <Svg width={size} height={size * (28 / 24)} viewBox="0 0 24 28">
      {/* Popcorn heap */}
      <G fill={c.kernel} stroke={c.outline} strokeWidth={1.1}>
        <Circle cx={6.5} cy={10} r={3} />
        <Circle cx={17.5} cy={10} r={3} />
        <Circle cx={9} cy={6.5} r={3} />
        <Circle cx={15} cy={6.5} r={3} />
        <Circle cx={12} cy={4} r={3} />
        <Circle cx={12} cy={9} r={3} />
      </G>
      {/* Box */}
      <Path d="M3.5 11.5 H20.5 L18 26.5 H6 Z" fill={c.box} />
      {/* Stripes: three bands that narrow toward the bottom, like the box */}
      <G fill={c.stripe}>
        <Path d="M3.5 11.5 H6.9 L8.4 26.5 H6 Z" />
        <Path d="M10.3 11.5 H13.7 L13.2 26.5 H10.8 Z" />
        <Path d="M17.1 11.5 H20.5 L18 26.5 H15.6 Z" />
      </G>
      <Path
        d="M3.5 11.5 H20.5 L18 26.5 H6 Z"
        fill="none"
        stroke={c.outline}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default PopcornIcon;
