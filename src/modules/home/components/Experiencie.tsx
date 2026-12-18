import { experience } from '../data/experience';
import { ExperienceEntry } from './experience/JobItem';

export default function Experiencie() {
  return (
    <ul>
      {experience.map((roles) => (
        <ExperienceEntry key={roles[0].company + roles[0].start} roles={roles} />
      ))}
    </ul>
  );
}
