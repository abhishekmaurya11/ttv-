export async function exportCanvasToWebM({ canvas, renderer, duration, fps = 30 }) {
  if (!canvas.captureStream || typeof MediaRecorder === 'undefined') {
    throw new Error('This browser does not support canvas capture or MediaRecorder.');
  }

  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, {
    mimeType: 'video/webm;codecs=vp9',
    videoBitsPerSecond: 8_000_000,
  });

  const chunks = [];
  recorder.addEventListener('dataavailable', (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  });

  const completion = new Promise((resolve) => {
    recorder.addEventListener('stop', () => {
      resolve(new Blob(chunks, { type: 'video/webm' }));
    });
  });

  recorder.start();

  const frameDuration = 1000 / fps;
  const totalFrames = Math.ceil(duration * fps);
  for (let frame = 0; frame < totalFrames; frame += 1) {
    const timestamp = frame / fps;
    renderer.drawFrameAt(timestamp);
    await new Promise((resolve) => setTimeout(resolve, frameDuration));
  }

  recorder.stop();
  return completion;
}
