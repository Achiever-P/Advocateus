// Validate a tag (no spaces, not empty, max 20 chars)
export function validateTag(tag) {
  return (
    typeof tag === 'string' &&
    tag.trim() !== '' &&
    tag.length <= 20 &&
    !/\s/.test(tag)
  );
}

// Filter tags by search string
export function filterTags(tags, search) {
  if (!search) return tags;
  return tags.filter((tag) => tag.toLowerCase().includes(search.toLowerCase()));
}

// Format tag (capitalize first letter)
export function formatTag(tag) {
  if (!tag) return '';
  return tag.charAt(0).toUpperCase() + tag.slice(1);
}
