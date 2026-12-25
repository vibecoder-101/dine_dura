import Image from 'next/image';

export function DineDuraLogo({
  variant = 'light',
}: {
  variant?: 'light' | 'dark';
}) {
  const light = variant === 'light';
  const greenInk = light ? '#fffbee' : '#123e1c';
  const brownInk = light ? '#f3d5aa' : '#58250f';
  const lineInk = light ? '#c9b88e' : '#58250f';

  return (
    <span
      className="wordmark"
      role="img"
      aria-label="Dine Dura – Premium Eco Tableware. The art of nature, packed for every moment."
    >
      <Image
        unoptimized
        priority={!light}
        src="/brand/mark.svg"
        width={52}
        height={54}
        alt=""
      />
      <svg viewBox="0 0 570 218" aria-hidden="true" fill={greenInk}>
        <path
          fillRule="evenodd"
          d="M2 35H49C114 35 115 127 47 127H2V122Q13 122 13 112V49Q13 40 2 40ZM32 43V112Q32 120 44 120C91 120 87 43 47 43Z"
        />
        <path d="M103 60H134V64Q126 64 126 72V115Q126 123 134 123V127H103V123Q111 123 111 115V72Q111 64 103 64ZM139 60H164L199 104V72Q199 64 189 64V60H214V64Q206 64 206 72V128H198L154 76V114Q154 123 164 123V127H138V123Q147 123 147 114V71L139 64ZM218 60H260V75H256Q254 66 245 66H235V89H250Q256 89 256 81H260V104H256Q256 96 250 96H235V116Q235 121 241 121H248Q257 121 263 109H267L262 127H209V123Q219 123 219 115V73Q219 64 211 64V60Z" />
        <path
          fill={light ? '#c1dd82' : '#568512'}
          d="M108 49Q103 17 151 4Q147 49 111 52L137 22Q117 38 108 49Z"
        />
        <g fill={brownInk}>
          <path
            fillRule="evenodd"
            d="M283 35H330C395 35 396 127 328 127H283V122Q294 122 294 112V49Q294 40 283 40ZM313 43V112Q313 120 325 120C372 120 368 43 328 43Z"
          />
          <path d="M375 60H408V64Q399 64 399 72V102C399 129 432 125 432 102V73Q432 64 422 64V60H449V64Q440 64 440 73V101C440 140 382 137 382 103V72Q382 64 375 64Z" />
          <path
            fillRule="evenodd"
            d="M448 60H478C509 60 512 87 490 95L508 119L512 123V127H491L472 98H470V115Q470 123 478 123V127H446V123Q454 123 454 115V72Q454 64 448 64ZM470 66V92C492 92 490 66 470 66Z"
          />
          <path
            fillRule="evenodd"
            d="M499 127V123Q507 123 511 113L534 58H541L564 116Q566 122 570 123V127H539V123Q549 123 546 116L542 106H519L515 116Q512 123 523 123V127ZM522 100H540L531 77Z"
          />
        </g>
        <text
          x="285"
          y="168"
          textAnchor="middle"
          fontFamily="Arial,sans-serif"
          fontSize="24"
          fontWeight="700"
          letterSpacing="6"
        >
          PREMIUM ECO TABLEWARE
        </text>
        <line
          x1="4"
          y1="201"
          x2="34"
          y2="201"
          stroke={lineInk}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <text
          x="285"
          y="207"
          textAnchor="middle"
          fontFamily="Arial,sans-serif"
          fontSize="17"
          fontWeight="700"
          letterSpacing="1.2"
        >
          <tspan fill={brownInk}>THE ART OF NATURE,</tspan>
          <tspan fill={greenInk}> PACKED FOR EVERY MOMENT</tspan>
        </text>
        <line
          x1="536"
          y1="201"
          x2="566"
          y2="201"
          stroke={lineInk}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
