import { RELATIVE_TIME_REFRESH_MS } from "../constants/polling.constants.js";
import { useNow } from "../hooks/use-now.hook.js";
import type { DateTimeProps } from "../types/component.types.js";
import { formatDateTime, formatRelative } from "../utils/format.utils.js";

export const DateTime = ({ iso }: DateTimeProps) => {
  const now = useNow(RELATIVE_TIME_REFRESH_MS);
  return (
    <time className="date-time" dateTime={iso}>
      <span className="date-time__absolute">{formatDateTime(iso)}</span>
      <span className="date-time__relative">{formatRelative(iso, now)}</span>
    </time>
  );
};
