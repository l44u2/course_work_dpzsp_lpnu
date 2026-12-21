const timeZone = 'Europe/Kyiv';

const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {timeZone, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
const dayFormat = new Intl.DateTimeFormat('en-GB', {timeZone, weekday: 'short', day: 'numeric', month: 'short'});
const timeFormat = new Intl.DateTimeFormat('en-GB', {timeZone, hour: '2-digit', minute: '2-digit'});
const partsFormat = new Intl.DateTimeFormat('en-US', {timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'});

type KyivParts = Record<'year' | 'month' | 'day' | 'hour' | 'minute' | 'second', string>;

export function formatMoney(amount: number): string {
    return `${(amount / 100).toFixed(2)} UAH`;
}

export function formatDateTime(value: string): string {
    return dateTimeFormat.format(new Date(value));
}

export function formatTime(value: string): string {
    return timeFormat.format(new Date(value));
}

export function formatDay(key: string): string {
    return dayFormat.format(new Date(`${key}T12:00:00Z`));
}

export function formatCountdown(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export function toDateKey(value: string | Date): string {
    const { year, month, day } = kyivParts(new Date(value));
    return `${year}-${month}-${day}`;
}

export function todayKey(): string {
    return toDateKey(new Date());
}

export function addDays(key: string, days: number): string {
    const date = new Date(`${key}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

export function toKyivInput(value: string): string {
    const { year, month, day, hour, minute } = kyivParts(new Date(value));
    return `${year}-${month}-${day}T${hour}:${minute}`;
}

export function fromKyivInput(value: string): string {
    const [year, month, day, hour, minute] = value.split(/[-T:]/).map(Number);
    const wallTime = Date.UTC(year, month - 1, day, hour, minute);
    const guess = wallTime - kyivOffset(wallTime);
    return new Date(wallTime - kyivOffset(guess)).toISOString();
}

function kyivOffset(time: number): number {
    const { year, month, day, hour, minute, second } = kyivParts(new Date(time));
    const wallTime = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
    return wallTime - Math.floor(time / 1000) * 1000;
}

function kyivParts(date: Date): KyivParts {
    return Object.fromEntries(partsFormat.formatToParts(date).map(part => [part.type, part.value])) as KyivParts;
}
