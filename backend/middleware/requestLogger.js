module.exports = (req, res, next) => {
  const start = Date.now();
  const path = req.originalUrl;
  // 'finish' fires after the response is sent, so the status code is final
  res.on('finish', () => {
    console.log(`[${req.method}] [${path}] [${res.statusCode}] [${Date.now() - start} ms]`);
  });
  next();
};
