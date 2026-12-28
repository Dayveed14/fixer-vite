import TechnicianAppointments from "./TechnicianAppointments";
import TechnicianRepairs from "./TechnicianRepairs";

/** Jobs the admin has assigned to themselves, with the technician tools. */
export default function AdminMyJobs() {
  return (
    <>
      <TechnicianAppointments />
      <TechnicianRepairs />
    </>
  );
}
