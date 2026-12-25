import Image from 'next/image';
import { PlayOnView } from './PlayOnView';
import './packJourney.css';

const ART = '/images/journey/';

/** Drawings share one ground line, so each is placed by its own size. */
const art = {
  cane: [260, 216],
  pulp: [260, 216],
  mould: [260, 216],
  palm: [260, 216],
  dry: [260, 216],
  heatpress: [260, 216],
  box: [420, 356],
  van: [260, 156],
  table: [260, 198],
  bag: [260, 216],
} as const;

type Step = { art: keyof typeof art; title: string; text: string };
const cane: Step[] = [
  {
    art: 'cane',
    title: 'Press the cane',
    text: 'Pressing out the juice leaves a fibre called bagasse.',
  },
  {
    art: 'pulp',
    title: 'Make the pulp',
    text: 'The fibre is separated and mixed into a soft pulp.',
  },
  {
    art: 'mould',
    title: 'Mould the plate',
    text: 'Heat and pressure set the pulp into plates, trays and bowls.',
  },
];
const palm: Step[] = [
  {
    art: 'palm',
    title: 'Gather the sheath',
    text: 'The broad base of the leaf falls from the palm by itself.',
  },
  {
    art: 'dry',
    title: 'Wash and dry',
    text: 'Each sheath is cleaned, then dried before pressing.',
  },
  {
    art: 'heatpress',
    title: 'Press the shape',
    text: 'A heated mould shapes the sheath. The grain of the leaf stays.',
  },
];
const table: Step[] = [
  {
    art: 'van',
    title: 'Send it out',
    text: 'One box comes to your address.',
  },
  {
    art: 'table',
    title: 'Set the table',
    text: 'Every guest’s pieces are already counted.',
  },
  {
    art: 'bag',
    title: 'Clear up',
    text: 'Used pieces go in the waste bag from the box.',
  },
];

function Steps({ steps, from = 1 }: { steps: Step[]; from?: number }) {
  return (
    <ol start={from}>
      {steps.map((step, i) => {
        const [w, h] = art[step.art];
        return (
          <li key={step.art} className={'catStep catStep-' + step.art}>
            <Image
              unoptimized
              src={ART + step.art + '.svg'}
              width={w}
              height={h}
              alt=""
            />
            <h4>
              <span>{from + i}</span> {step.title}
            </h4>
            <p>{step.text}</p>
          </li>
        );
      })}
    </ol>
  );
}

/** From cane and palm to the packed box, drawn as two cords that meet. */
export function PackJourney() {
  return (
    <PlayOnView className="catMapFrame">
      <div className="catMap">
        <Image unoptimized className="catCords" src={ART + 'cords-wide.svg'} width={1440} height={720} alt="" />
        <div className="catLane catLaneCane">
          <h3>Sugarcane</h3>
          <Steps steps={cane} />
        </div>
        <div className="catLane catLanePalm">
          <h3>Areca palm leaf</h3>
          <Steps steps={palm} />
        </div>
        <Image unoptimized className="catJoinCords" src={ART + 'cords-join.svg'} width={360} height={96} alt="" />
        <div className="catHub">
          <Image unoptimized src={ART + 'box.svg'} width={420} height={356} alt="" />
          <h3>
            <span>4</span> Count and pack
          </h3>
          <p>
            This is our part. We count the pieces for your guests, add
            cutlery, napkins and a waste bag, and tick off every item before
            the box is closed.
          </p>
        </div>
        <Image unoptimized className="catOutCord" src={ART + 'cord-out.svg'} width={360} height={64} alt="" />
        <div className="catAfter">
          <h3>At your table</h3>
          <Steps steps={table} from={5} />
        </div>
      </div>
    </PlayOnView>
  );
}
