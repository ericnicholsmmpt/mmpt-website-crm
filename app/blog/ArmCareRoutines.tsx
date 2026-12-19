import { prescriptionFor, type Exercise } from "./publicWarmup";
import VideoModalButton from "../../components/ui/VideoModalButton";

const videoBase = "https://hmncqtdsgmabxkcaddza.supabase.co/storage/v1/object/public/exercise-videos/";

export type RoutineBlock = {
  t: "routines";
  sessions: {
    name: string;
    duration?: string;
    groups: {
      label: string;
      exercises: Exercise[];
    }[];
  }[];
};

export function ArmCareRoutines({ sessions }: RoutineBlock) {
  const single = sessions.length === 1;
  const cards = sessions.map(({ name, duration, groups }, i) => (
    <section key={name} className="mu-session" aria-label={name} id={single ? undefined : `arm-care-${i + 1}`}>
      {!single && <h4>{name}</h4>}
      {groups.map(({ label, exercises }) => (
        <div key={label} className="mu-block">
          <div className="mu-block-head">
            {single ? <h3>{label}</h3> : <h5>{label}</h5>}
            <span>{duration && `${duration} · `}{exercises.length} {exercises.length === 1 ? "exercise" : "exercises"}</span>
          </div>
          <ul>
            {exercises.map((exercise, index) => {
              const prescription = prescriptionFor(exercise);
              return (
                <li key={index}>
                  {exercise.video ? (
                    <VideoModalButton exercise={{
                      title: exercise.name, src: videoBase + exercise.video, prescription,
                    }} />
                  ) : (
                    <div className="mu-exercise">
                      <strong>{exercise.name}</strong>
                      {prescription && <span>{prescription}</span>}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  ));

  if (single) {
    return (
      <div className="mu-sessions mu-single" id="warm-up-activation">
        <h2>{sessions[0].name}</h2>
        {cards}
      </div>
    );
  }

  return (
    <fieldset className="mu-sessions" id="arm-care-routines">
      <legend>Arm care routines</legend>
      {sessions.map(({ name }, i) => (
        <label key={name}>
          <input type="radio" name="arm-care-routine" defaultChecked={i === 0}
            value={name} aria-controls={`arm-care-${i + 1}`} />
          <span>{name}</span>
        </label>
      ))}
      {cards}
    </fieldset>
  );
}
