import LoadingScene from './LoadingScene';
const STEPS=['Finding places','Grouping your stops','Finishing your plan'];
export default function TripProgress({ phase,days }: { phase: number; days: number }) {
  return <div className="tap-trip-progress">
    <LoadingScene section="trip-builder" compact message={`${STEPS[phase]} for ${days} ${days===1 ? 'day' : 'days'} in London.`} />
    <ol aria-label="Trip building progress">{STEPS.map((step,index)=><li key={step} aria-current={phase===index ? 'step' : undefined} data-complete={phase>index}><span aria-hidden="true">{phase>index ? '✓' : index+1}</span>{step}</li>)}</ol>
  </div>;
}
