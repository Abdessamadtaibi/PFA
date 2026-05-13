import mysql from 'mysql2/promise';

if (!process.env.DATAWAREHOUSE_URL) {
    throw new Error("Missing DATAWAREHOUSE_URL in .env file");
}

// Create the connection pool using the full URL string
const dwPool = mysql.createPool(process.env.DATAWAREHOUSE_URL);

export default dwPool;