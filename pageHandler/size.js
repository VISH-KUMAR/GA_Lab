const PAGE_SIZES = {
  A3: { width: 420, height: 297 }
};

export function getPageSize(name = "A3") {
  const size = PAGE_SIZES[name];
  
  if (!size) throw new Error(`Unsupported paper size: ${name}.`);

  return { name, ...size };
}
