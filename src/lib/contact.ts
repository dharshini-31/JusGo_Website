/** Single source for the public contact details used across the site. */
export const CONTACT_EMAIL = "aakavidigitalventures.space@gmail.com";
/** Opens Gmail's compose window (in the browser) with the contact email pre-filled, instead of a mailto: link. */
export function gmailComposeUrl(subject?: string): string {
  const params = new URLSearchParams({ view: "cm", fs: "1", to: CONTACT_EMAIL });
  if (subject) params.set("su", subject);
  return `https://mail.google.com/mail/?${params.toString()}`;
}
/**
 * onClick for a Gmail compose link: opens it in a small centred popup window instead of a new tab.
 * If the browser blocks the popup, the link's normal behaviour (new tab) is left to run.
 */
export function openGmailPopup(event: { currentTarget: HTMLAnchorElement; preventDefault: () => void }): void {
  const width = 640;
  const height = 620;
  const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
  const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
  const popup = window.open(event.currentTarget.href, "jusgo-gmail", `popup,width=${width},height=${height},left=${left},top=${top}`);
  if (!popup) return;
  popup.opener = null;
  popup.focus();
  event.preventDefault();
}
export const CONTACT_PHONE_DISPLAY = "+91 90958 21333";
export const CONTACT_PHONE_HREF = "tel:+919095821333";

/**
 * Social profile URLs for the footer icons. Left empty on purpose: an icon with no URL is shown as a plain
 * (non-clickable) icon, and becomes a link as soon as a URL is filled in here.
 */
export const SOCIAL_LINKS: Record<"instagram" | "linkedin" | "facebook", string> = {
  instagram: "",
  linkedin: "",
  facebook: "",
};
