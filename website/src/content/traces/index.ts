import { foundations } from "./foundations";
import { sequences } from "./sequences";
import { efficiency } from "./efficiency";
import { gradient } from "./gradient";
import type { Traces } from "./schema";

export const traces: Traces = {
  ...foundations,
  ...gradient,
  ...sequences,
  ...efficiency,
};
