import VideoModalButton from "../../components/ui/VideoModalButton";

const videoBase = "https://hmncqtdsgmabxkcaddza.supabase.co/storage/v1/object/public/exercise-videos/";

export type RoutineBlock = {
  t: "routines";
  sessions: {
    name: string;
    groups: {
      label: string;
      exercises: { name: string; sets: number; reps: string; video: string }[];
    }[];
  }[];
};

export function ArmCareRoutines({ sessions }: RoutineBlock) {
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
      {sessions.map(({ name, groups }, i) => (
        <section key={name} className="mu-session" aria-label={name} id={`arm-care-${i + 1}`}>
          <h4>{name}</h4>
          {groups.map(({ label, exercises }) => (
            <div key={label} className="mu-block">
              <div className="mu-block-head">
                <h5>{label}</h5>
                <span>{exercises.length} exercises</span>
              </div>
              <ul>
                {exercises.map(exercise => (
                  <li key={exercise.name}>
                    <VideoModalButton exercise={{
                      title: exercise.name,
                      src: videoBase + exercise.video,
                      prescription: `Sets ${exercise.sets} • Reps ${exercise.reps}`,
                    }} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </fieldset>
  );
}
