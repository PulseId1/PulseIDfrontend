import { redirect } from "next/navigation";

export default function PatientDoctorRedirectPage() {
  redirect("/patient/doctors");
}
