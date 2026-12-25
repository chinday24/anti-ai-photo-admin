// A running interval consumes credit only through its authorized end.
// All amounts and timestamps are integer milliseconds, never rounded hours.
export const HOUR_MS = 3_600_000;
export const MAX_HOURS = 87_600;
const check = (ok, error) => { if (!ok) throw new Error(error); };
const whole = n => Number.isSafeInteger(n) && n >= 0;

export function quote(plan, quantity) {
  check(plan && typeof plan.id === 'string' && plan.id && whole(plan.price) && plan.price > 0 &&
    whole(plan.hours), 'Kiểm tra lại gói trong Bảng giá.');
  const usage = plan.hours === 1;
  const hours = usage ? quantity : plan.hours;
  check(whole(hours) && (!usage || hours > 0) && hours <= MAX_HOURS, 'Số giờ không hợp lệ.');
  const amount = plan.price * (usage ? hours : 1);
  check(whole(amount), 'Số tiền không hợp lệ.');
  return { billing: usage ? 'usage' : hours === 0 ? 'lifetime' : 'calendar',
    packageId: plan.id, packageName: plan.name, unitPrice: plan.price,
    hours, amount, lifetime: hours === 0 };
}

export function newMeter(hours) {
  check(whole(hours) && hours > 0 && hours <= MAX_HOURS, 'Số giờ không hợp lệ.');
  return {balanceMs: hours * HOUR_MS, startedMs: 0, untilMs: 0, revision: 1};
}

function valid(m) {
  return m && whole(m.balanceMs) && whole(m.startedMs) && whole(m.untilMs)
    && m.startedMs <= m.untilMs && m.untilMs - m.startedMs <= m.balanceMs
    && (m.startedMs > 0 || m.untilMs === 0) && whole(m.revision);
}

export function remaining(m, now) {
  check(valid(m) && whole(now), 'Không đọc được số dư giờ sử dụng.');
  return m.balanceMs - Math.max(0, Math.min(now, m.untilMs) - m.startedMs);
}
export function clock(ms) {
  const s = Math.ceil(ms / 1000);
  return [Math.floor(s / 3600),Math.floor(s / 60) % 60,s % 60].map(n=>String(n).padStart(2,'0')).join(':');
}

// The caller reads the credit and license together, then commits both in one transaction.
export function changeMeter(m, op, now, {hours = 0, revision = m.revision, limitMs = Infinity} = {}) {
  check(revision === m.revision, 'Phiên đã thay đổi. Vui lòng tải lại.');
  let balanceMs = remaining(m, now);
  check(now > 0 && now >= m.startedMs, 'Thời gian không đồng bộ. Hãy thử lại.');
  let running = now < m.untilMs;
  switch (op) {
    case 'start':
      check(!running, 'KEY đang tính giờ.');
      check(balanceMs > 0, 'KEY đã hết giờ sử dụng.');
      running = true;
      break;
    case 'stop':
      check(m.startedMs > 0, 'KEY đã tạm dừng.');
      running = false;
      break;
    case 'lock':
    case 'unbind':
      running = false;
      break;
    case 'credit':
    case 'undo':
      check(whole(hours) && hours > 0 && hours <= MAX_HOURS, 'Số giờ không hợp lệ.');
      balanceMs += (op === 'credit' ? 1 : -1) * hours * HOUR_MS;
      check(whole(balanceMs) && balanceMs <= MAX_HOURS * HOUR_MS,
        op === 'undo' ? 'Số giờ còn lại không đủ để hoàn tác.' : 'Vượt giới hạn giờ tích luỹ.');
      running = running && balanceMs > 0;
      break;
    default: throw Error('Thao tác tính giờ không hợp lệ.');
  }
  const startedMs = running ? now : 0;
  const untilMs = running ? now + Math.min(balanceMs,limitMs) : 0;
  const next = {balanceMs, startedMs, untilMs, revision:m.revision+1};
  check(valid(next), 'Khoảng thời gian không hợp lệ.');
  return next;
}
