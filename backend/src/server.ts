import app from './app.js';

const PORT = process.env.PORT || 5000;
const databaseUrl = process.env.DATABASE_URL?.trim();

if (!databaseUrl) {
    throw new Error('DATABASE_URL is required before starting the server.');
}

app.listen(PORT, () => {
    console.log(`NoryFix API running on port ${PORT}`);
});
