import { STATUS_LABEL } from '../lib/engine.js';

export default function StatusStamp({ status }) {
  return (
    <span className={'status status-' + status}>
      {STATUS_LABEL[status]}
    </span>
  );
}
