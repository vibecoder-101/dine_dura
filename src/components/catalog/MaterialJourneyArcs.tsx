import { Reveal } from '@/components/MotionPrimitives';
import * as sc from './art/sugarcane';
import * as wb from './art/whiteSugarcane';
import * as ar from './art/areca';
import s from './MaterialJourneyArcs.module.css';

type ArcPoint = [number, number];

/** Ensure desktop & mobile inline SVGs never collide on <defs> IDs in Chromium/Safari. */
function scopeSvg(svg: string, scope: string): string {
  return svg
    .replace(/\bid="((?:sc|wb|ar)_[^"]+)"/g, `id="${scope}_$1"`)
    .replace(/url\(#((?:sc|wb|ar)_[^)]+)\)/g, `url(#${scope}_$1)`);
}

function arcPt(cx: number, cy: number, rx: number, ry: number, deg: number): ArcPoint {
  const rad = (deg * Math.PI) / 180;
  return [cx + rx * Math.cos(rad), cy + ry * Math.sin(rad)];
}

function arcPath(cx: number, cy: number, rx: number, ry: number, startDeg: number, endDeg: number) {
  const st = arcPt(cx, cy, rx, ry, startDeg);
  const en = arcPt(cx, cy, rx, ry, endDeg);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg > startDeg ? 1 : 0;
  return `M${st[0].toFixed(2)} ${st[1].toFixed(2)} A${rx} ${ry} 0 ${large} ${sweep} ${en[0].toFixed(2)} ${en[1].toFixed(2)}`;
}

function arcArrow(cx: number, cy: number, rx: number, ry: number, deg: number, color: string, size = 7.4) {
  const rad = (deg * Math.PI) / 180;
  const x = cx + rx * Math.cos(rad);
  const y = cy + ry * Math.sin(rad);
  const ang = (Math.atan2(ry * Math.cos(rad), -rx * Math.sin(rad)) * 180) / Math.PI;
  return (
    <g key={deg} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})`}>
      <path d={`M${-size * 0.9} ${-size * 0.7} L${size * 0.85} 0 L${-size * 0.9} ${size * 0.7} L${-size * 0.4} 0 Z`} fill={color} />
    </g>
  );
}

function bezierAt(p0: ArcPoint, p1: ArcPoint, p2: ArcPoint, p3: ArcPoint, t: number) {
  const mt = 1 - t;
  const x = mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];
  const y = mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];
  const dx = 3 * mt * mt * (p1[0] - p0[0]) + 6 * mt * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * mt * mt * (p1[1] - p0[1]) + 6 * mt * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  return { x, y, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
}

function ArcBackdrop({
  id,
  gradColors,
  accent,
  softTint,
  dotColor,
}: {
  id: string;
  gradColors: [string, string, string, string];
  accent: string;
  softTint: string;
  dotColor: string;
}) {
  const cx = 552, cy = 466;
  const mainRx = 312, mainRy = 216;
  const innerRx = 278, innerRy = 190;
  const outerRx = 336, outerRy = 236;
  const nodeAngles = [194, 224, 250, 290, 316, 346];
  const anchors: ArcPoint[] = [
    [208, 464], [242, 260], [398, 224], [706, 224], [862, 260], [896, 464],
  ];
  const [rX, rY] = arcPt(cx, cy, mainRx, mainRy, 346);
  const [lX, lY] = arcPt(cx, cy, mainRx, mainRy, 194);
  const rp0: ArcPoint = [rX, rY], rp1: ArcPoint = [rX + 12, rY + 150], rp2: ArcPoint = [cx + 210, 622], rp3: ArcPoint = [cx, 622];
  const lp0: ArcPoint = [cx, 622], lp1: ArcPoint = [cx - 210, 622], lp2: ArcPoint = [lX - 12, lY + 150], lp3: ArcPoint = [lX, lY];
  const returnLoop = `M${rp0[0].toFixed(1)} ${rp0[1].toFixed(1)} C${rp1[0].toFixed(1)} ${rp1[1].toFixed(1)}, ${rp2[0].toFixed(1)} ${rp2[1].toFixed(1)}, ${rp3[0].toFixed(1)} ${rp3[1].toFixed(1)} C${lp1[0].toFixed(1)} ${lp1[1].toFixed(1)}, ${lp2[0].toFixed(1)} ${lp2[1].toFixed(1)}, ${lp3[0].toFixed(1)} ${lp3[1].toFixed(1)}`;
  const aR = bezierAt(rp0, rp1, rp2, rp3, 0.44);
  const aL = bezierAt(lp0, lp1, lp2, lp3, 0.56);

  const ticks = [];
  for (let i = 0; i <= 32; i++) {
    const rad = ((194 + ((346 - 194) * i) / 32) * Math.PI) / 180;
    const len = i % 6 === 0 ? 7 : 3.5;
    ticks.push(
      <line
        key={i}
        x1={(cx + (innerRx - 6) * Math.cos(rad)).toFixed(1)}
        y1={(cy + (innerRy - 6) * Math.sin(rad)).toFixed(1)}
        x2={(cx + (innerRx - 6 + len) * Math.cos(rad)).toFixed(1)}
        y2={(cy + (innerRy - 6 + len) * Math.sin(rad)).toFixed(1)}
        stroke={dotColor}
        strokeWidth={i % 6 === 0 ? 1.2 : 0.8}
        strokeOpacity={0.21}
        strokeLinecap="round"
      />,
    );
  }

  return (
    <svg className={s.arcBg} viewBox="0 0 1104 668" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}_track`} x1="0%" y1="60%" x2="100%" y2="60%">
          <stop offset="0%" stopColor={gradColors[0]} />
          <stop offset="32%" stopColor={gradColors[1]} />
          <stop offset="68%" stopColor={gradColors[2]} />
          <stop offset="100%" stopColor={gradColors[3]} />
        </linearGradient>
        <radialGradient id={`${id}_hubglow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={softTint} stopOpacity={0.92} />
          <stop offset="68%" stopColor={softTint} stopOpacity={0.38} />
          <stop offset="100%" stopColor="#fbf9f1" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={396} rx={250} ry={170} fill={`url(#${id}_hubglow)`} />
      <path d={arcPath(cx, cy, outerRx, outerRy, 186, 354)} fill="none" stroke={dotColor} strokeWidth={0.9} strokeOpacity={0.18} strokeDasharray="2 7" />
      <path d={arcPath(cx, cy, innerRx, innerRy, 190, 350)} fill="none" stroke={dotColor} strokeWidth={0.95} strokeOpacity={0.17} />
      {ticks}
      <ellipse cx={cx} cy={376} rx={200} ry={116} fill="none" stroke={accent} strokeWidth={1.2} strokeOpacity={0.34} strokeDasharray="4 6" />
      <path d={returnLoop} fill="none" stroke={accent} strokeWidth={1.7} strokeOpacity={0.58} strokeDasharray="6 6" strokeLinecap="round" />
      <g transform={`translate(${aR.x.toFixed(1)} ${aR.y.toFixed(1)}) rotate(${aR.ang.toFixed(1)})`}><path d="M-5.5 -4.2 L6 0 L-5.5 4.2 L-2.4 0 Z" fill={accent} /></g>
      <g transform={`translate(${aL.x.toFixed(1)} ${aL.y.toFixed(1)}) rotate(${aL.ang.toFixed(1)})`}><path d="M-5.5 -4.2 L6 0 L-5.5 4.2 L-2.4 0 Z" fill={accent} /></g>
      <path d={arcPath(cx, cy, mainRx, mainRy, 189, 351)} fill="none" stroke={softTint} strokeWidth={18} strokeLinecap="round" />
      <path d={arcPath(cx, cy, mainRx, mainRy, 191, 349)} fill="none" stroke={`url(#${id}_track)`} strokeWidth={3.8} strokeLinecap="round" />
      {nodeAngles.map((deg, idx) => {
        const [nx, ny] = arcPt(cx, cy, mainRx, mainRy, deg);
        const [ax, ay] = anchors[idx];
        return (
          <g key={`l-${deg}`}>
            <line x1={nx.toFixed(1)} y1={ny.toFixed(1)} x2={ax.toFixed(1)} y2={ay.toFixed(1)} stroke={accent} strokeWidth={1.25} strokeOpacity={0.44} strokeDasharray="2.5 3.5" strokeLinecap="round" />
            <circle cx={ax.toFixed(1)} cy={ay.toFixed(1)} r={2.6} fill={accent} fillOpacity={0.62} />
          </g>
        );
      })}
      {[209, 237, 270, 303, 331].map((deg) => arcArrow(cx, cy, mainRx, mainRy, deg, accent))}
      {nodeAngles.map((deg) => {
        const [x, y] = arcPt(cx, cy, mainRx, mainRy, deg);
        return (
          <g key={`n-${deg}`}>
            <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r={10} fill="#fbf9f1" stroke={dotColor} strokeWidth={1.9} />
            <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r={4.2} fill={accent} />
          </g>
        );
      })}
    </svg>
  );
}

const DESKTOP_POS = [
  { left: '-0.8%', top: '57.6%' },
  { left: '1.2%', top: '21.0%' },
  { left: '25.4%', top: '-1.2%' },
  { left: '54.2%', top: '-1.2%' },
  { left: '78.4%', top: '21.0%' },
  { left: '80.6%', top: '57.6%' },
];

type JourneySheetProps = {
  id: string;
  theme: 'cane' | 'white' | 'areca';
  eyebrow: string;
  titleLead: string;
  titleEm: string;
  pill?: string;
  subtitle: string;
  gradColors: [string, string, string, string];
  accent: string;
  softTint: string;
  dotColor: string;
  stages: { num: string; title: string; desc: string; svg: string }[];
  heroSvg: string;
  hubEyebrow: string;
  hubTitle: string;
  hubSub: string;
  returnSvg: string;
  returnTitle: string;
  returnDesc: string;
  pieces: { svg: string; label: string; spec: string }[];
  highlights: { svg: string; title: string; text: string }[];
  noteLabel: string;
  noteText: string;
};

function JourneySheet(props: JourneySheetProps) {
  return (
    <section className={`catSheet ${s.sheet}`} data-theme={props.theme}>
      <Reveal y={16} className="print:opacity-100! print:transform-none!">
        <header className={s.head}>
          <div className={s.eyebrow}>
            <span className={s.rule} />
            {props.eyebrow}
          </div>
          <h2>
            {props.titleLead} <em>{props.titleEm}</em>
            {props.pill && <span className={s.pill}>{props.pill}</span>}
          </h2>
          <p>{props.subtitle}</p>
        </header>
      </Reveal>

      {/* Desktop 1:1 sweeping vector arc */}
      <div className={s.arcCanvas}>
        <ArcBackdrop
          id={props.id}
          gradColors={props.gradColors}
          accent={props.accent}
          softTint={props.softTint}
          dotColor={props.dotColor}
        />

        <div className={s.hub}>
          <div className={s.hubArt} dangerouslySetInnerHTML={{ __html: scopeSvg(props.heroSvg, `${props.id}_d`) }} />
          <div className={s.hubCaption}>
            <span className={s.hubKicker}>{props.hubEyebrow}</span>
            <h3>{props.hubTitle}</h3>
            <span className={s.hubSub}>{props.hubSub}</span>
          </div>
        </div>

        {props.stages.map((st, i) => (
          <div
            key={st.num}
            className={s.stage}
            style={{ left: DESKTOP_POS[i].left, top: DESKTOP_POS[i].top }}
          >
            <div className={s.stageArt} dangerouslySetInnerHTML={{ __html: scopeSvg(st.svg, `${props.id}_d`) }} />
            <div className={s.stageTag}>
              <span className={s.stageNum}>{st.num}</span>
              <span className={s.stageTitle}>{st.title}</span>
            </div>
            <p className={s.stageDesc}>{st.desc}</p>
          </div>
        ))}

        <div className={s.returnPill}>
          <div className={s.returnMedallion} dangerouslySetInnerHTML={{ __html: scopeSvg(props.returnSvg, `${props.id}_d`) }} />
          <div>
            <strong>{props.returnTitle}</strong>
            <span>{props.returnDesc}</span>
          </div>
        </div>
      </div>

      {/* Tablet & Phone responsive vertical journey timeline */}
      <div className={s.mobileFlow}>
        <div className={s.mobileHero}>
          <div className={s.mobileHeroArt} dangerouslySetInnerHTML={{ __html: scopeSvg(props.heroSvg, `${props.id}_m`) }} />
          <span className={s.hubKicker}>{props.hubEyebrow}</span>
          <h3>{props.hubTitle}</h3>
          <span className={s.hubSub}>{props.hubSub}</span>
        </div>
        <ol className={s.mobileSteps}>
          {props.stages.map((st) => (
            <li key={st.num}>
              <div className={s.mobileStepArt} dangerouslySetInnerHTML={{ __html: scopeSvg(st.svg, `${props.id}_m`) }} />
              <div>
                <div className={s.stageTag}>
                  <span className={s.stageNum}>{st.num}</span>
                  <span className={s.stageTitle}>{st.title}</span>
                </div>
                <p>{st.desc}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className={s.mobileReturn}>
          <div className={s.returnMedallion} dangerouslySetInnerHTML={{ __html: scopeSvg(props.returnSvg, `${props.id}_m`) }} />
          <div>
            <strong>{props.returnTitle}</strong>
            <span>{props.returnDesc}</span>
          </div>
        </div>
      </div>

      <div className={s.bottomBand} data-cols={props.pieces.length}>
        <div className={s.piecesCol}>
          <h3>What it becomes</h3>
          <div className={s.piecesRow}>
            {props.pieces.map((p) => (
              <div key={p.label} className={s.pieceItem}>
                <div className={s.pieceIcon} dangerouslySetInnerHTML={{ __html: scopeSvg(p.svg, `${props.id}_p`) }} />
                <strong>{p.label}</strong>
                <span>{p.spec}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={s.hiCol}>
          {props.highlights.map((h) => (
            <div key={h.title} className={s.hiCell}>
              <div className={s.hiIco} dangerouslySetInnerHTML={{ __html: scopeSvg(h.svg, `${props.id}_h`) }} />
              <div>
                <strong>{h.title}</strong>
                <span>{h.text}</span>
              </div>
            </div>
          ))}
        </div>

        <div className={s.noteCol}>
          <span>{props.noteLabel}</span>
          <p>{props.noteText}</p>
        </div>
      </div>
    </section>
  );
}

export function MaterialJourneyArcs({ bleached }: { bleached: boolean }) {
  const cane = bleached ? wb : sc;
  return (
    <>
      <JourneySheet
        id={bleached ? 'web_wbarc' : 'web_scarc'}
        theme={bleached ? 'white' : 'cane'}
        eyebrow={
          bleached
            ? 'OCCASION PACKS · BLEACHED EDITION · 01 OF 02'
            : 'MATERIAL JOURNEY · 01 OF 02'
        }
        titleLead="Sugarcane"
        titleEm="bagasse"
        pill={bleached ? 'Bleached edition' : undefined}
        subtitle={
          bleached
            ? 'Leftover sugarcane fibre moulded into clean, light plates, trays and bowls — packed ready for your gathering.'
            : 'Juice fills the glass. The fibre left behind becomes light, rigid plates, bowls and trays — ready for your table.'
        }
        gradColors={
          bleached
            ? ['#7b9c92', '#366156', '#123f30', '#4d7368']
            : ['#6f9558', '#2c6239', '#123f30', '#4a6741']
        }
        accent={bleached ? '#2a5a50' : '#2c6239'}
        softTint={bleached ? '#e7efed' : '#e6ede0'}
        dotColor="#123f30"
        stages={[
          { num: '01', title: 'Harvest the cane', desc: 'Tall stalks regrow each season as a renewable farm crop.', svg: cane.stages.s1 },
          { num: '02', title: 'Juice & bagasse', desc: 'Crushing removes the juice; clean plant fibre remains.', svg: cane.stages.s2 },
          bleached
            ? { num: '03', title: 'Pulp & whitening', desc: 'Fibres are washed, loosened and whitened for a clean finish.', svg: cane.stages.s3 }
            : { num: '03', title: 'Blend into pulp', desc: 'Fibres are loosened, washed and mixed into soft wet pulp.', svg: cane.stages.s3 },
          { num: '04', title: 'Mould with heat', desc: 'Heated dies press the pulp into crisp plates, bowls and trays.', svg: cane.stages.s4 },
          { num: '05', title: 'Counted & packed', desc: 'Boxed with cups, wooden cutlery, napkins and a waste bag.', svg: cane.stages.s5 },
          { num: '06', title: 'Serve & return', desc: 'Collect used pieces; check local organic-waste rules.', svg: cane.stages.s6 },
        ]}
        heroSvg={cane.hero}
        hubEyebrow={bleached ? 'MOULDED SUGARCANE FIBRE' : 'NATURAL MOULDED FIBRE'}
        hubTitle={bleached ? 'Clean finish, ready to serve' : 'From field stalk to table'}
        hubSub={
          bleached
            ? 'Zero trees felled · Bleached sugarcane pulp'
            : 'Zero trees felled · Unlaminated fibre'
        }
        returnSvg={cane.returnMedallion}
        returnTitle="Back to the soil"
        returnDesc="Scrape off leftover food and use local organic collection where accepted."
        pieces={[
          { svg: cane.miniPieces.plate, label: 'Round plates', spec: '7, 10 & 11 inch' },
          { svg: cane.miniPieces.tray, label: 'Meal tray', spec: '10 in · 3-comp' },
          { svg: cane.miniPieces.bowl, label: 'Bowl', spec: '180 ml' },
        ]}
        highlights={[
          { svg: cane.icons.fiber, title: 'Upcycled fibre', text: 'Left after juicing cane' },
          bleached
            ? { svg: cane.icons.tree, title: 'Clean table finish', text: 'Suited to any occasion' }
            : { svg: cane.icons.tree, title: 'Fast-regrowing crop', text: 'No trees cut down' },
          { svg: cane.icons.sturdy, title: 'Light & rigid', text: 'Raised rims & dividers' },
          { svg: cane.icons.box, title: 'One counted box', text: 'Cutlery & waste bag inside' },
        ]}
        noteLabel={bleached ? 'Bleaching & material note' : 'Material note'}
        noteText={
          bleached
            ? 'Please confirm the bleaching process with Dine Dura before ordering. Avoid leaving boiling liquids in them until batch thermal limits are confirmed. Oil-barrier additive status is unconfirmed.'
            : 'Suited to dry and semi-wet meals. Avoid leaving boiling liquids in them until batch thermal limits are confirmed. Oil-barrier additive status is not yet confirmed.'
        }
      />

      <JourneySheet
        id={bleached ? 'web_b_ararc' : 'web_ararc'}
        theme="areca"
        eyebrow={
          bleached
            ? 'OCCASION PACKS · BLEACHED EDITION · 02 OF 02'
            : 'MATERIAL JOURNEY · 02 OF 02'
        }
        titleLead="Areca palm"
        titleEm="leaf"
        pill={bleached ? 'Paired in 4 packs' : undefined}
        subtitle={
          bleached
            ? 'Included alongside sugarcane bagasse in Eco Fusion, Pooja, Prasad and Custom packs — keeping the leaf’s natural grain.'
            : 'No tree is cut down. Fallen palm sheaths are washed, dried and heat-pressed — keeping the singular grain of the leaf.'
        }
        gradColors={['#c89b60', '#93532e', '#6b3716', '#9a6134']}
        accent="#93532e"
        softTint="#f3e7d2"
        dotColor="#6b3716"
        stages={[
          { num: '01', title: 'Palm sheds sheath', desc: 'Broad leaf bases drop naturally from the areca palm.', svg: ar.stages.s1 },
          { num: '02', title: 'Gather by hand', desc: 'Fallen sheaths are collected cleanly from the grove floor.', svg: ar.stages.s2 },
          { num: '03', title: 'Wash & sun-dry', desc: 'Each sheath is rinsed clean, opened flat and dried well.', svg: ar.stages.s3 },
          { num: '04', title: 'Heat-press mould', desc: 'A heated mould curves each sheath into a plate or bowl.', svg: ar.stages.s4 },
          { num: '05', title: 'Counted & packed', desc: 'Checked and boxed with cups, cutlery, napkins and a bag.', svg: ar.stages.s5 },
          { num: '06', title: 'Serve & return', desc: 'Distinct leaf grain at every seat; collect after the meal.', svg: ar.stages.s6 },
        ]}
        heroSvg={ar.hero}
        hubEyebrow={bleached ? 'PAIRED IN THIS EDITION' : 'NATURALLY SHED SHEATH'}
        hubTitle="Also known as “arka”"
        hubSub={
          bleached
            ? 'Eco Fusion · Pooja · Prasad · Custom packs'
            : 'Every plate carries its own grain'
        }
        returnSvg={ar.returnMedallion}
        returnTitle="Back to earth"
        returnDesc="Made from dry plant leaf. Check local rules before home or municipal composting."
        pieces={[
          { svg: ar.miniPieces.plate, label: 'Round plates', spec: '8, 10 & 12 inch' },
          { svg: ar.miniPieces.bowl, label: 'Bowl', spec: '4 inch' },
        ]}
        highlights={[
          { svg: ar.icons.leaf, title: 'Naturally fallen', text: 'Collected as palms shed' },
          { svg: ar.icons.noTree, title: 'No trees cut', text: 'Zero felling required' },
          { svg: ar.icons.grain, title: 'One-of-a-kind grain', text: 'No two plates match' },
          { svg: ar.icons.festive, title: 'Festive heritage', text: 'Poojas, prasad & snacks' },
        ]}
        noteLabel="Provisional notice"
        noteText="Independent food-contact testing for areca pieces is not yet complete. Best kept to dry snacks, prasad and short meals until testing is finished."
      />
    </>
  );
}
