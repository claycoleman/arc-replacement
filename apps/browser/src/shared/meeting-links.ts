const MEETING_HOSTS = new Set([
  'meet.google.com',
  'zoom.us',
  'teams.microsoft.com',
  'teams.live.com',
  'webex.com',
  'whereby.com',
  'around.co',
  'discord.com',
]);

export function isMeetingLink(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return [...MEETING_HOSTS].some((meeting) => host === meeting || host.endsWith(`.${meeting}`));
  } catch {
    return false;
  }
}
