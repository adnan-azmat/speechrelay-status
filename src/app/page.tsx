import { STATUS_SOURCE } from "@/lib/status";
import { StatusView } from "./status-view";

export default function Page() {
  return <StatusView source={STATUS_SOURCE} />;
}
