import TechnicianJobs from "./TechnicianJobs";

/** Jobs the admin has assigned to themselves, in one list. */
export default function AdminMyJobs() {
  return (
    <TechnicianJobs
      title="My jobs"
      intro="Everything you've assigned to yourself: calls, visits, repairs and tickets."
    />
  );
}
