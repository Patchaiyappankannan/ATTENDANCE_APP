export const IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';
export const IMAGE_HELP_TEXT = 'JPG, PNG, or WebP. Maximum size: 2 MB.';

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

export function validateImageFile(file) {
  if (!IMAGE_TYPES.has(file.type)) return 'Choose a JPG, PNG, or WebP image.';
  if (file.size > MAX_IMAGE_SIZE) return 'Image must be 2 MB or smaller.';
  return '';
}