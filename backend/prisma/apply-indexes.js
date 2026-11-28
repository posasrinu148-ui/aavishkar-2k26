import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Client } = pg;

async function applyIndexes() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  try {
    await client.connect();
    console.log('Connected to database to check columns and apply partial indexes...');

    const colRes = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'certificates';
    `);
    console.log('Certificates columns:', colRes.rows.map(r => r.column_name));

    // The column name is "productId" with quotes
    await client.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "unique_active_certificate_per_product" 
      ON "certificates"("productId") 
      WHERE "status" = 'ACTIVE';
    `);
    console.log('SUCCESS: Created partial unique index on certificates("productId") WHERE status = \'ACTIVE\'');

    await client.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "unique_active_tag_per_product" 
      ON "verification_tags"("productId") 
      WHERE "status" = 'ACTIVE';
    `);
    console.log('SUCCESS: Created partial unique index on verification_tags("productId") WHERE status = \'ACTIVE\'');

    const indexRes = await client.query(`
      SELECT indexname, indexdef 
      FROM pg_indexes 
      WHERE tablename = 'certificates' AND indexname = 'unique_active_certificate_per_product';
    `);
    console.log('VERIFIED IN POSTGRESQL ENGINE:');
    console.log(indexRes.rows[0].indexname);
    console.log(indexRes.rows[0].indexdef);
  } catch (error) {
    console.error('Failed to apply partial unique index:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

applyIndexes();
