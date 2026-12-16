import type * as React from "react";
import { cn } from "@/lib/utils";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  fill?: string;
  secondaryfill?: string;
  width?: string | number;
  height?: string | number;
}

export function HouseIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g fill={fill}>
        <path
          d="M15.999 7.75C15.843 7.75 15.685 7.701 15.55 7.6L9.00001 2.688L2.45001 7.6C2.11901 7.85 1.64701 7.781 1.40001 7.45C1.15101 7.118 1.21801 6.648 1.54901 6.4L8.55001 1.15C8.81801 0.95 9.18301 0.95 9.45001 1.15L16.45 6.4C16.781 6.649 16.848 7.119 16.599 7.45C16.453 7.646 16.228 7.75 15.999 7.75Z"
          fill={fill}
        />
        <path
          d="M14.649 8.80001L9 4.56201L3.351 8.80001C3.24 8.88301 3.122 8.95201 3 9.01301V14.25C3 15.767 4.233 17 5.75 17H8.25V13.25C8.25 12.836 8.586 12.5 9 12.5C9.414 12.5 9.75 12.836 9.75 13.25V17H12.25C13.767 17 15 15.767 15 14.25V9.01301C14.878 8.95201 14.76 8.88301 14.649 8.80001Z"
          fill={secondaryfill}
          fillOpacity="0.4"
        />
      </g>
    </svg>
  );
}

export function EditIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g fill={fill}>
        <path
          d="M13.6716 1.79285C14.8431 0.621389 16.7484 0.621389 17.9199 1.79285C19.0913 2.9643 19.0913 4.86957 17.9199 6.04103L16.75 7.21095L12.5 2.96096L13.6716 1.79285Z"
          fill={fill}
        />
        <path
          d="M11.4393 4.02165L15.6893 8.27166L6.02073 17.9403C5.8637 18.0973 5.66216 18.2018 5.44392 18.2394L1.34618 18.9401C0.740009 19.0453 0.220749 18.526 0.325938 17.9199L1.02657 13.822C1.06416 13.6038 1.16862 13.4022 1.32565 13.2452L11.4393 4.02165Z"
          fill={secondaryfill}
          fillOpacity="0.4"
        />
      </g>
    </svg>
  );
}

/**
 * Trash can whose lid tilts open (-35deg) while the button / menu item holding it is
 * hovered or highlighted. Stroke style (uses `stroke`, defaults to currentColor).
 */
export function DeleteIcon({
  width = "1em",
  height = "1em",
  className,
  ...props
}: Omit<IconProps, "fill" | "secondaryfill">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      width={width}
      height={height}
      className={cn("overflow-visible", className)}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M19 13.5v6.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V13.5" />
      <g
        className="transition-transform duration-200 ease-out [button:hover_&]:-rotate-[35deg] [[role=menuitem]:hover_&]:-rotate-[35deg] [[data-highlighted]_&]:-rotate-[35deg]"
        style={{ transformBox: "view-box", transformOrigin: "50% 50%" }}
      >
        <path d="M3 6h18" />
        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      </g>
    </svg>
  );
}

export function SparklesIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g fill={fill}>
        <path
          d="M15.25 10.5C15.5462 10.5 15.807 10.6949 15.8907 10.9787L16.2665 12.2394L17.5271 12.6153C17.8109 12.699 18.0058 12.9598 18.0058 13.256C18.0058 13.5522 17.8109 13.813 17.5271 13.8967L16.2665 14.2725L15.8907 15.5332C15.807 15.817 15.5462 16.0119 15.25 16.0119C14.9538 16.0119 14.693 15.817 14.6093 15.5332L14.2335 14.2725L12.9729 13.8967C12.6891 13.813 12.4942 13.5522 12.4942 13.256C12.4942 12.9598 12.6891 12.699 12.9729 12.6153L14.2335 12.2394L14.6093 10.9787C14.693 10.6949 14.9538 10.5 15.25 10.5Z"
          fill={secondaryfill}
          fillOpacity="0.4"
        />
        <path
          d="M8.5 1C8.9391 1 9.3271 1.28186 9.4707 1.69605L11.0146 6.1084L15.4269 7.65233C15.8411 7.79597 16.123 8.18398 16.123 8.62308C16.123 9.06218 15.8411 9.4502 15.4269 9.59384L11.0146 11.1378L9.4707 15.5501C9.3271 15.9643 8.9391 16.2462 8.5 16.2462C8.0609 16.2462 7.6729 15.9643 7.5293 15.5501L5.9854 11.1378L1.5731 9.59384C1.1589 9.4502 0.877 9.06218 0.877 8.62308C0.877 8.18398 1.1589 7.79597 1.5731 7.65233L5.9854 6.1084L7.5293 1.69605C7.6729 1.28186 8.0609 1 8.5 1Z"
          fill={fill}
        />
      </g>
    </svg>
  );
}

export function MegaphoneIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g>
        <rect x="3" y="9" width="4" height="6" rx="1.5" fill={secondaryfill} fillOpacity="0.4" />
        <rect x="5" y="15" width="2" height="4.5" rx="1" fill={secondaryfill} fillOpacity="0.4" />
        <path d="M7 9L19 2V22L7 15V9Z" fill={fill} />
      </g>
    </svg>
  );
}

export function WrenchIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g>
        <path
          d="M17 2C13.6863 2 11 4.6863 11 8C11 11.3137 13.6863 14 17 14C20.3137 14 23 11.3137 23 8C23 4.6863 20.3137 2 17 2ZM17 5.2C18.5464 5.2 19.8 6.4536 19.8 8C19.8 9.5464 18.5464 10.8 17 10.8C15.4536 10.8 14.2 9.5464 14.2 8C14.2 6.4536 15.4536 5.2 17 5.2Z"
          fill={secondaryfill}
          fillOpacity="0.4"
          fillRule="evenodd"
        />
        <rect x="2" y="15" width="14" height="4" rx="2" transform="rotate(-45 9 17)" fill={fill} />
      </g>
    </svg>
  );
}

export function DownloadIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g>
        <rect x="4" y="18" width="16" height="3" rx="1.5" fill={secondaryfill} fillOpacity="0.4" />
        <path d="M12 2C12.6904 2 13.25 2.5596 13.25 3.25V11.34L15.7197 8.8703C16.2078 8.3822 16.9992 8.3822 17.4873 8.8703C17.9754 9.3584 17.9754 10.1498 17.4873 10.6379L12.8839 15.2412C12.3958 15.7293 11.6044 15.7293 11.1163 15.2412L6.5129 10.6379C6.0248 10.1498 6.0248 9.3584 6.5129 8.8703C7.001 8.3822 7.7924 8.3822 8.2805 8.8703L10.75 11.34V3.25C10.75 2.5596 11.3096 2 12 2Z" fill={fill} />
      </g>
    </svg>
  );
}

export function PrintIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g>
        <rect x="6" y="2" width="12" height="7.5" rx="1" fill={secondaryfill} fillOpacity="0.4" />
        <rect x="6" y="14.5" width="12" height="7.5" rx="1" fill={secondaryfill} fillOpacity="0.4" />
        <rect x="2" y="8" width="20" height="9" rx="2" fill={fill} />
        <rect x="8" y="16" width="8" height="1.6" rx="0.8" fill={secondaryfill} />
      </g>
    </svg>
  );
}

export function RefineIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g>
        <path d="M4 20V15.5L14.5 5L18.5 9L8 19.5H4Z" fill={secondaryfill} fillOpacity="0.4" />
        <path d="M16 3.5L17.2 5.8L19.5 7L17.2 8.2L16 10.5L14.8 8.2L12.5 7L14.8 5.8L16 3.5Z" fill={fill} />
        <path d="M20 12.5L20.6 13.9L22 14.5L20.6 15.1L20 16.5L19.4 15.1L18 14.5L19.4 13.9L20 12.5Z" fill={fill} />
      </g>
    </svg>
  );
}

export function PreviewIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g fill={fill}>
        <path
          d="M9 3.5C4.5 3.5 1.5 7.32989 0.582 8.65402C0.276 9.09596 0.276 9.65402 0.582 10.096C1.5 11.4201 4.5 15.25 9 15.25C13.5 15.25 16.5 11.4201 17.418 10.096C17.724 9.65402 17.724 9.09596 17.418 8.65402C16.5 7.32989 13.5 3.5 9 3.5Z"
          fill={secondaryfill}
          fillOpacity="0.4"
        />
        <path
          d="M9 6.25C7.20507 6.25 5.75 7.70507 5.75 9.5C5.75 11.2949 7.20507 12.75 9 12.75C10.7949 12.75 12.25 11.2949 12.25 9.5C12.25 7.70507 10.7949 6.25 9 6.25Z"
          fill={fill}
        />
      </g>
    </svg>
  );
}

export function ShapesIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g fill={fill}>
        <path
          d="M9.5 6C9.5 3.79079 11.2908 2 13.5 2C15.7092 2 17.5 3.79079 17.5 6C17.5 8.20921 15.7092 10 13.5 10C11.2908 10 9.5 8.20921 9.5 6Z"
          fill={secondaryfill}
          fillOpacity="0.2"
          fillRule="evenodd"
        />
        <path
          d="M4 11.75C4 10.7838 4.78379 10 5.75 10H9.25C10.2162 10 11 10.7838 11 11.75V15.25C11 16.2162 10.2162 17 9.25 17H5.75C4.78379 17 4 16.2162 4 15.25V11.75Z"
          fill={secondaryfill}
          fillOpacity="0.4"
          fillRule="evenodd"
        />
        <path
          d="M3.17008 1.61218C3.65248 0.784937 4.84752 0.784954 5.32988 1.61223L7.95885 6.12018C8.44348 6.95204 7.84493 8.00002 6.87897 8.00002H1.62097C0.65499 8.00002 0.056293 6.95232 0.540926 6.12046L3.17008 1.61218Z"
          fill={fill}
          fillRule="evenodd"
        />
      </g>
    </svg>
  );
}

// Same duotone stacked-square style as HouseIcon/ShapesIcon above — two
// offset "photo" squares (back one faint, front one at half opacity) with a
// solid base bar, reading as a small stack of images for the Gallery tab.
export function GalleryIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g fill={fill}>
        <rect
          x="1.5"
          y="1.5"
          width="11"
          height="9"
          rx="1.75"
          fill={secondaryfill}
          fillOpacity="0.2"
        />
        <rect
          x="5.5"
          y="6.5"
          width="11"
          height="10"
          rx="1.75"
          fill={secondaryfill}
          fillOpacity="0.4"
        />
        <path
          d="M6.5 14.25C6.5 13.284 7.284 12.5 8.25 12.5H14.25C15.216 12.5 16 13.284 16 14.25V14.75C16 15.716 15.216 16.5 14.25 16.5H8.25C7.284 16.5 6.5 15.716 6.5 14.75V14.25Z"
          fill={fill}
        />
      </g>
    </svg>
  );
}

// Same duotone style as the icons above — a solid main tower with a
// shorter secondary annex beside it, and a window grid drawn on top at
// reduced opacity (rendered after the tower rect, so it reads as cut-outs
// the way HouseIcon's roof/body layers do), for the Divisions tab.
export function BuildingIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g fill={fill}>
        <rect x="10.5" y="7" width="6" height="9.5" rx="1.25" fill={secondaryfill} fillOpacity="0.2" />
        <rect x="2" y="1.5" width="9.5" height="15" rx="1.5" fill={fill} />
        <rect x="4.25" y="4" width="2" height="2" rx="0.4" fill={secondaryfill} fillOpacity="0.4" />
        <rect x="7.75" y="4" width="2" height="2" rx="0.4" fill={secondaryfill} fillOpacity="0.4" />
        <rect x="4.25" y="7.5" width="2" height="2" rx="0.4" fill={secondaryfill} fillOpacity="0.4" />
        <rect x="7.75" y="7.5" width="2" height="2" rx="0.4" fill={secondaryfill} fillOpacity="0.4" />
        <rect x="4.25" y="11" width="2" height="2" rx="0.4" fill={secondaryfill} fillOpacity="0.4" />
        <rect x="7.75" y="11" width="2" height="2" rx="0.4" fill={secondaryfill} fillOpacity="0.4" />
        <rect x="12" y="9.5" width="2" height="2" rx="0.4" fill={secondaryfill} fillOpacity="0.4" />
        <rect x="12" y="13" width="2" height="2" rx="0.4" fill={secondaryfill} fillOpacity="0.4" />
      </g>
    </svg>
  );
}

// Same duotone style as the icons above — a solid center disc with eight
// secondary rays at reduced opacity, for the light-mode side of the theme
// toggle.
export function SunIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g fill={secondaryfill} fillOpacity="0.4">
        <rect x="11" y="1" width="2" height="4" rx="1" />
        <rect x="11" y="1" width="2" height="4" rx="1" transform="rotate(45 12 12)" />
        <rect x="11" y="1" width="2" height="4" rx="1" transform="rotate(90 12 12)" />
        <rect x="11" y="1" width="2" height="4" rx="1" transform="rotate(135 12 12)" />
        <rect x="11" y="1" width="2" height="4" rx="1" transform="rotate(180 12 12)" />
        <rect x="11" y="1" width="2" height="4" rx="1" transform="rotate(225 12 12)" />
        <rect x="11" y="1" width="2" height="4" rx="1" transform="rotate(270 12 12)" />
        <rect x="11" y="1" width="2" height="4" rx="1" transform="rotate(315 12 12)" />
      </g>
      <circle cx="12" cy="12" r="5" fill={fill} />
    </svg>
  );
}

// Same duotone style as the icons above — a solid crescent with a small
// secondary sparkle + star at reduced opacity, for the dark-mode side of the
// theme toggle.
export function MoonIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" fill={fill} />
        <path
          d="M17.5 3.5L18.1 4.9L19.5 5.5L18.1 6.1L17.5 7.5L16.9 6.1L15.5 5.5L16.9 4.9L17.5 3.5Z"
          fill={secondaryfill}
          fillOpacity="0.4"
        />
        <circle cx="20.5" cy="9.5" r="0.9" fill={secondaryfill} fillOpacity="0.4" />
      </g>
    </svg>
  );
}

// Same duotone style as the icons above — a solid front figure with a
// shorter secondary figure layered behind it at reduced opacity, for
// "members"/"people" actions (division card, etc).
export function PeopleIcon({
  fill = "currentColor",
  secondaryfill,
  width = "1em",
  height = "1em",
  ...props
}: IconProps) {
  secondaryfill = secondaryfill || fill;

  return (
    <svg
      height={height}
      width={width}
      viewBox="0 0 18 18"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g fill={fill}>
        <path
          d="M13.25 6.5C14.7688 6.5 16 7.7312 16 9.25C16 10.4497 15.2483 11.4737 14.1902 11.8632C15.8213 12.4155 17.0329 13.8752 17.2402 15.6398C17.2942 16.0954 16.9354 16.5 16.4767 16.5H14.75C14.75 14.9241 14.0135 13.5222 12.8672 12.6106C13.5921 11.9765 14 11.0136 14 10C14 8.7734 13.3908 7.6926 12.4581 7.0362C12.7 6.6926 12.9691 6.5 13.25 6.5Z"
          fill={secondaryfill}
          fillOpacity="0.4"
        />
        <circle cx="8" cy="5.5" r="3" fill={fill} />
        <path
          d="M8 10C10.7614 10 13 12.2386 13 15V15.75C13 16.1642 12.6642 16.5 12.25 16.5H3.75C3.3358 16.5 3 16.1642 3 15.75V15C3 12.2386 5.2386 10 8 10Z"
          fill={fill}
        />
      </g>
    </svg>
  );
}

// Real Microsoft PowerPoint orange -- fixed brand colors rather than
// `fill`/`secondaryfill`, since a file-type badge like this should read the
// same regardless of the app's own theme (a stray dark-mode swap would just
// make it unrecognizable).
export function PptIcon({ width = "1em", height = "1em", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg height={height} width={width} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M5 2.5C5 1.67157 5.67157 1 6.5 1H14.5L19 5.5V21.5C19 22.3284 18.3284 23 17.5 23H6.5C5.67157 23 5 22.3284 5 21.5V2.5Z"
        fill="#C43E1C"
      />
      <path d="M14.5 1L19 5.5H15.5C14.9477 5.5 14.5 5.05228 14.5 4.5V1Z" fill="#ED6C47" />
      <rect x="6.5" y="11" width="11" height="8" rx="1" fill="#ED6C47" />
      <path
        d="M9.6 13.2H12.1C13.1493 13.2 14 14.0507 14 15.1C14 16.1493 13.1493 17 12.1 17H10.7V18.5H9.6V13.2ZM10.7 14.2V16H12.05C12.5747 16 13 15.5747 13 15.05C13 14.5253 12.5747 14.1 12.05 14.1L10.7 14.1V14.2Z"
        fill="white"
      />
    </svg>
  );
}

// Real Microsoft Excel green, same fixed-brand-color reasoning as PptIcon.
export function XlsIcon({ width = "1em", height = "1em", ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg height={height} width={width} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        d="M5 2.5C5 1.67157 5.67157 1 6.5 1H14.5L19 5.5V21.5C19 22.3284 18.3284 23 17.5 23H6.5C5.67157 23 5 22.3284 5 21.5V2.5Z"
        fill="#107C41"
      />
      <path d="M14.5 1L19 5.5H15.5C14.9477 5.5 14.5 5.05228 14.5 4.5V1Z" fill="#3FA071" />
      <rect x="6.5" y="11" width="11" height="8" rx="1" fill="#21A366" />
      <path
        d="M9.3 13.2H10.6L11.7 14.9L12.8 13.2H14.1L12.35 15.85L14.1 18.5H12.8L11.7 16.8L10.6 18.5H9.3L11.05 15.85L9.3 13.2Z"
        fill="white"
      />
    </svg>
  );
}
