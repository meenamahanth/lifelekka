/** Original landscape for the entry screen. */
export function Valley() {
  function grove(
    x: number,
    y: number,
    count: number,
    size: number,
    ink: string,
    step: number,
    slope: number,
  ) {
    return (
      <g fill={ink}>
        {Array.from({ length: count }, (_, i) => {
          const scale = size * (0.38 + 0.62 * Math.sin(i * 43 + x) ** 2);
          return (
            <use
              key={i}
              href="#pine"
              transform={`translate(${x + step * i} ${y + Math.cos(i * 34) * 7 + slope * i}) scale(${scale})`}
            />
          );
        })}
      </g>
    );
  }
  return (
    <svg
      className="valley"
      viewBox="0 0 700 600"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#d9ebe1" />
          <stop offset=".45" stopColor="#ffebc4" />
          <stop offset="1" stopColor="#ffca7e" />
        </linearGradient>
        <linearGradient id="gold">
          <stop stopColor="#eda663" />
          <stop offset="1" stopColor="#ffe4a0" />
        </linearGradient>
        <path
          id="pine"
          d="M-1 0V-14L-16 -10L-9 -22L-15 -20L-7 -34L-12 -31L-5 -46L-9 -43L0 -71L8 -44L5 -46L12 -30L6 -34L14 -19L8 -22L17 -10L2 -14V0Z"
        />
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".67"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path fill="url(#dawn)" d="M0 0H700V600H0Z" />
      <circle cx="512" cy="202" r="83" fill="#ffc46c" />
      <g fill="#fffae9" opacity=".86">
        <path d="M0 156H267Q238 148 223 149Q189 111 138 143Q75 132 0 156M420 176H700V157Q645 141 607 165Q569 154 547 169Z" />
      </g>
      <g fill="none" stroke="#376259" strokeWidth="3" strokeLinecap="round">
        <path d="M347 115q10 1 14 9 4-11 16-13M388 84q7 1 10 7 5-9 12-10M400 127q5 0 9 6 3-7 9-8" />
      </g>
      <path
        fill="#a4bfa8"
        d="M0 195L128 224L243 170L308 201L332 197L428 238L540 196L590 207L700 151V600H0Z"
      />
      <path
        fill="#729e8b"
        d="M0 160Q115 188 220 232T404 252L558 220L700 241V600H0Z"
      />
      <path
        fill="#44877a"
        d="M700 186Q545 225 479 267Q365 318 0 218V600H700Z"
      />
      <path fill="#24695e" d="M0 201Q134 261 216 267T488 343L0 482Z" />
      {grove(466, 312, 32, 0.72, "#1b6257", 8, -2)}
      <path fill="#67a174" d="M0 375Q195 329 351 329Q562 325 700 242V600H0Z" />
      <path fill="#b4c979" d="M0 411Q272 339 423 327Q536 318 700 366V600H0Z" />
      <path fill="#7eaf67" d="M0 310Q247 311 479 419T700 451V600H0Z" />
      <path fill="#448e68" d="M0 441Q315 484 700 371V600H0Z" />
      <path
        fill="url(#gold)"
        d="M435 324 Q315 349 433 367C636 396 491 415 342 461Q210 503 557 600H290Q117 497 326 448C495 408 567 393 419 372Q301 351 435 324"
      />
      <g transform="translate(191 329)">
        <path fill="#f9deb0" d="M0 0V-38L28 -63L61 -36V0Z" />
        <path fill="#d49260" d="M60 0V-37H115V0Z" />
        <path fill="#af5136" d="M-10 -35L23 -69H89L125 -34H55L23 -61L-2 -32Z" />
        <path
          fill="#24574a"
          d="M23 0V-25H39V0M73 -12V-26H86V-12M94 -12V-26H107V-12"
        />
      </g>
      {grove(82, 352, 6, 1.7, "#206354", 19, -1)}
      {grove(310, 328, 3, 1, "#245f52", 12, 2)}
      <path fill="#226d55" d="M0 330Q231 342 320 431Q204 462 175 600H0Z" />
      {grove(0, 410, 12, 2.3, "#115547", 20, 2)}
      {grove(548, 487, 10, 2.5, "#185847", 20, -5)}
      <path
        fill="#103f39"
        d="M0 375Q145 415 285 600H0ZM416 554Q543 469 700 405V600H513Z"
      />
      {grove(0, 540, 6, 3.5, "#103f39", 26, -1)}
      {grove(620, 515, 4, 4.3, "#103f39", 26, -6)}
      <path
        fill="#fff"
        filter="url(#grain)"
        opacity=".085"
        d="M0 0H700V600H0Z"
      />
    </svg>
  );
}
