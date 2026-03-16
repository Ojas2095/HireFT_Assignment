function sendData(res, statusCode, data) {
  return res.status(statusCode).json({ data });
}

function sendError(res, statusCode, message) {
  return res.status(statusCode).json({ error: message });
}

module.exports = {
  sendData,
  sendError
};
