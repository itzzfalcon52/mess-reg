import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 50,
  duration: '15s',
};

const BASE_URL = 'http://localhost:3000';

export default function () {
  const userId = __VU;
  const username = `user${userId}`;
  const password = "password123";

  const loginRes = http.post(
    `${BASE_URL}/api/v1/auth/login`,
    JSON.stringify({ username, password }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  if (loginRes.status !== 200) {
    console.log(`Login failed ${username} → ${loginRes.status}`);
    return;
  }

  const token = loginRes.json('token');

  if (!token) {
    console.log(`No JWT returned for ${username}`);
    return;
  }

  const bookingRes = http.post(
    `${BASE_URL}/api/v1/mess/book`,
    JSON.stringify({ messId: 1 }),
    {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    }
  );

  check(bookingRes, {
    'valid booking response': (r) =>
      r.status === 200 || r.status === 400,
  });

  sleep(1);
}