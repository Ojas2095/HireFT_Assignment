const express = require('express');
const path = require('path');
const jobsRoutes = require('./routes/jobsRoutes');
const applicationsRoutes = require('./routes/applicationsRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/health', (_req, res) => {
	res.status(200).json({ data: { status: 'ok' } });
});

app.use('/jobs', jobsRoutes);
app.use('/applications', applicationsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
