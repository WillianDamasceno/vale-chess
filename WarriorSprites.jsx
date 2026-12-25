import React from "react";

export function WarriorSprites() {
  return (
    <g
      stroke="#191523"
      strokeWidth="1.35"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g id="body-r">
        <path
          d="M-7-11L-14-29M-4-12L-9-31"
          stroke="#efce85"
          strokeWidth="1.8"
        />
        <path
          fill="#c54a31"
          d="M-12-24L-17-27L-16-32L-12-29ZM-8-26L-12-30L-9-35L-6-31Z"
        />
        <path fill="#82452b" d="M-14-21L-6-24L0-8L-8-6Z" />
        <path fill="#302431" d="M-5-10H5L8 0H4L0-6L-4 0H-8Z" />
        <path fill="currentColor" stroke="#c49b54" d="M-5-19H5L8-6H-9Z" />
        <path d="M-5-18L5-9M-6-10H6" stroke="#885332" strokeWidth="2.5" />
        <path d="M3-16H14" stroke="currentColor" strokeWidth="4" />
      </g>
      <g id="head-r">
        <path
          fill="currentColor"
          stroke="#d4ac64"
          d="M-9-31Q4-32 8-23L5-17L-8-16L-5-25Z"
        />
        <path fill="#282331" d="M-2-24L6-23L5-18H-3Z" />
        <path stroke="#ffdb89" d="M1-22H5" />
      </g>
      <g id="body-n">
        <path
          fill="#624134"
          d="M-11-13Q-19-16-18-5L-14-9V0H-10L-8-7H5L7 0H11L10-11L14-15L18-13L20-17L12-26L10-22L7-24L4-14Z"
        />
        <path fill="currentColor" stroke="#d8aa5c" d="M-11-14H7L4-5L-7-7Z" />
        <path fill="currentColor" d="M-9-14L-5-26H3L6-14Z" />
        <path stroke="#efbb63" d="M7-15L13-21L18-15M-3-17L-1-9" />
        <circle cx="14" cy="-20" r="1" fill="white" stroke="none" />
      </g>
      <g id="head-n">
        <path fill="#c23b29" d="M-3-31Q-6-42-16-31L-11-32L-13-27Q-8-32-3-29Z" />
        <path fill="#adb7bd" d="M-8-23V-29Q-3-38 4-30L6-24L0-21Z" />
        <path strokeWidth="2.5" d="M-2-27H5" />
      </g>
      <g id="weapon-n">
        <path stroke="#dbac61" strokeWidth="2.6" d="M-2 1L12-23" />
        <path fill="#edfaff" d="M8-20L16-30L14-18Z" />
      </g>
      <g id="mantle">
        <path
          fill="currentColor"
          stroke="#dfb668"
          d="M-7-21H6L11-2Q0 1-12-2Z"
        />
        <path fill="#935435" d="M-4-21H3L5-3H-6Z" />
        <path fill="#efc06b" d="M-9-19L0-14L8-19L0-10Z" />
      </g>
      <g id="body-b">
        <use href="#mantle" />
        <path stroke="#ffdb86" strokeWidth="2" d="M0-12V-4M-3-9H3" />
      </g>
      <g id="head-b">
        <path fill="#604039" d="M-5-24H5V-18L0-14L-5-18Z" />
        <path
          fill="currentColor"
          stroke="#f2c366"
          strokeWidth="2"
          d="M-7-22L-6-30L0-39L7-29V-22Z"
        />
        <path stroke="#cc8e32" strokeWidth="2.5" d="M0-26L5-32" />
      </g>
      <g id="weapon-b">
        <path stroke="#e6b450" strokeWidth="2.8" d="M8 12V-19" />
        <circle
          cx="8"
          cy="-20"
          r="5"
          fill="#67e9d0"
          stroke="#f6d387"
          strokeWidth="2"
        />
      </g>
      <g id="body-q">
        <path fill="#682352" d="M-5-22L-16-2H8L5-21Z" />
        <path
          fill="currentColor"
          stroke="#f5c168"
          d="M-7-20H7L3-13L11-1H-10L-3-13Z"
        />
        <path fill="#ca3885" d="M-4-17L0-21L4-17L0-11Z" />
      </g>
      <g id="head-q">
        <path fill="#842b5d" d="M-7-27H6L8-16L0-20L-10-14Z" />
        <path fill="#e3ad81" d="M-4-25H6V-20L1-17L-4-20Z" />
        <path fill="#ffdd79" d="M-6-24L-10-35L-4-30L0-39L4-30L10-35L6-24Z" />
        <circle cy="-28" r="2.5" fill="#ec468a" />
      </g>
      <g id="weapon-q">
        <path stroke="#ffda77" strokeWidth="2.6" d="M8 3V-16" />
        <path fill="#f690ef" stroke="#fff1b6" d="M8-27L13-19L8-13L3-19Z" />
      </g>
      <g id="body-k">
        <path fill="#a92226" d="M-8-19L-16-1H7L4-18Z" />
        <use href="#mantle" />
        <path stroke="#f5e8cb" strokeWidth="4" d="M-10-17L0-13L9-17" />
        <circle cy="-13" r="3" fill="#c42e26" stroke="#ffda75" />
      </g>
      <g id="head-k">
        <path fill="#dfaa71" d="M-6-25H7V-17L1-12L-6-17Z" />
        <path fill="#ebe6d3" d="M-6-22L1-19L7-22V-17L1-11L-6-17Z" />
        <path fill="#f4bc44" d="M-7-24L-9-33L-4-29L0-34L4-29L9-33L7-24Z" />
        <path stroke="#ffe185" strokeWidth="3" d="M0-40V-31M-4-37H4" />
      </g>
      <g id="weapon-k">
        <path fill="#eafcff" d="M5-5V-23L9-30L13-23V-5Z" />
        <path stroke="#809bb3" d="M9-24V-7" />
        <path stroke="#ffd272" strokeWidth="3" d="M2-6H16M9-5V1" />
      </g>
    </g>
  );
}

export function Bow() {
  return (
    <g transform="translate(4 -16)">
      <path d="M2-16Q19 0 2 16" stroke="#42271b" strokeWidth="4" fill="none" />
      <path d="M2-16Q19 0 2 16" stroke="#f2b957" strokeWidth="2" fill="none" />
      <path
        className="bowstring"
        d="M2-16L-5 0L2 16"
        stroke="#fff1ce"
        strokeWidth="1"
        fill="none"
      />
      <g className="arrow">
        <path stroke="#ffdf95" strokeWidth="1.6" d="M-5 0H18" />
        <path fill="#e7f8ff" d="M15-3L23 0L15 3Z" />
        <path fill="#c54a31" d="M0 0L-6-3V3Z" />
      </g>
    </g>
  );
}
