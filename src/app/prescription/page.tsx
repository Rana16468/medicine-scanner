import RequireRole from "@/components/layout/RequireRole";
import PrescriptionWorkspace from "@/components/prescription/PrescriptionWorkspace";

export default function Page() {
  return (
    <RequireRole roles={["DOCTOR"]}>
      <PrescriptionWorkspace />
    </RequireRole>
  );
}
