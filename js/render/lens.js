// Fit the largest centred print inside the actual drawing buffer. Browser
// clients can have fractional DPR, so crop in physical pixels on download.
export function printSize(width, height, ratio) {
    const w = ratio ? Math.min(width, Math.round(height * ratio)) : width;
    const h = ratio ? Math.min(height, Math.round(width / ratio)) : height;
    return { x: Math.floor((width - w) / 2), y: Math.floor((height - h) / 2), w, h };
}

// Use the short side of a 35mm frame for either phone orientation.
export function focalAngle(mm, aspect) {
    return (360 / Math.PI) * Math.atan(12 / (mm * Math.min(1, aspect)));
}
