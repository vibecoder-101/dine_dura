import { cookies } from 'next/headers';
import { randomBytes, scrypt, createHash, timingSafeEqual } from 'node:crypto';
import { database } from './postgres';

type Customer = { id: string; name: string; email: string };
const sessionName = 'dd_customer';
const digest = (value: string) =>
  createHash('sha256').update(value).digest('hex');
const lifetime = 14 * 24 * 60 * 60;
const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key)),
    );
  });
export async function authenticate(
  email: string,
  password: string,
  name?: string,
): Promise<Customer | undefined> {
  const db = database();
  const bucket = digest(email);
  const count = await db.query(
    `INSERT INTO login_attempts AS a (bucket,attempts,expires_at) VALUES($1,1,now()+interval '10 minutes')
 ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN a.expires_at<=now() THEN 1 ELSE a.attempts+1 END,
 expires_at=CASE WHEN a.expires_at<=now() THEN excluded.expires_at ELSE a.expires_at END RETURNING attempts`,
    [bucket],
  );
  if (count.rows[0].attempts > 10) return;
  let customer: Customer;
  if (name) {
    const salt = randomBytes(16).toString('hex');
    const hash = await derive(password, salt);
    const result = await db.query(
      'INSERT INTO customers (name,email,password_hash) VALUES ($1,$2,$3) ON CONFLICT(email) DO NOTHING RETURNING id,name,email',
      [name, email, salt + ':' + hash.toString('hex')],
    );
    if (!result.rowCount) return;
    customer = result.rows[0];
  } else {
    const { rows } = await db.query(
      'SELECT id,name,email,password_hash FROM customers WHERE email=$1',
      [email],
    );
    const row = rows[0];
    const [salt, expected] = row?.password_hash.split(':') ?? [
      randomBytes(16).toString('hex'),
      '00'.repeat(64),
    ];
    const valid = timingSafeEqual(
      await derive(password, salt),
      Buffer.from(expected, 'hex'),
    );
    if (!valid || !row) return;
    customer = { id: row.id, name: row.name, email: row.email };
  }
  await db.query(
    'DELETE FROM login_attempts WHERE bucket=$1 OR expires_at<=now()',
    [bucket],
  );
  await endSession();
  const token = randomBytes(32).toString('hex');
  await db.query(
    "INSERT INTO customer_sessions(token_hash,customer_id,expires_at) VALUES($1,$2,now()+ interval '14 days')",
    [digest(token), customer.id],
  );
  const jar = await cookies();
  jar.set(sessionName, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: lifetime,
  });
  return customer;
}
export async function currentCustomer(): Promise<Customer | null> {
  const token = (await cookies()).get(sessionName)?.value;
  if (!token) return null;
  const res = await database().query(
    'SELECT c.id,c.name,c.email FROM customers c JOIN customer_sessions s ON c.id=s.customer_id WHERE s.token_hash=$1 AND s.expires_at>now()',
    [digest(token)],
  );
  return res.rows[0] ?? null;
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(sessionName)?.value;
  await database().query(
    'DELETE FROM customer_sessions WHERE expires_at<=now() OR token_hash=$1',
    [token ? digest(token) : null],
  );
  jar.delete(sessionName);
}
