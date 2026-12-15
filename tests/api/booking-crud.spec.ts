
import { test, expect, APIRequestContext } from '@playwright/test';


const API_URL = process.env.API_URL;
const API_USERNAME = process.env.API_USERNAME;
const API_PASSWORD = process.env.API_PASSWORD;

// Test data
const bookingData = {
  firstname: 'Edwin',
  lastname: 'Mejia',
  totalprice: 150,
  depositpaid: true,
  bookingdates: {
    checkin: '2026-12-15',
    checkout: '2026-12-20',
  },
  additionalneeds: 'Breakfast',
};


// Helper: create a booking
async function createBooking(request: APIRequestContext) {
  const response = await request.post(`${API_URL}/booking`, {
    data: bookingData,
  });

  expect(response.status()).toBe(200);

  const body = await response.json();

  return body.bookingid;
}

// Helper: get authentication token

async function getToken(request: APIRequestContext) {
  const response = await request.post(`${API_URL}/auth`, {
    data: {
      username: API_USERNAME,
      password: API_PASSWORD,
    },
  });

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body).toHaveProperty('token');
  expect(body.token).toBeTruthy();

  return body.token;
}


// POST: Create a new booking
test('POST - Create a booking',{tag: ['@api', '@smoke'],}, async ({ request }) => {
  const response = await request.post(`${API_URL}/booking`, {
    data: bookingData,
  });

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body).toHaveProperty('bookingid');
  expect(body.booking.firstname).toBe('Edwin');
  expect(body.booking.lastname).toBe('Mejia');

  console.log('Created booking ID:', body.bookingid);
});

// PUT: Update an existing booking
test('PUT - Update a booking',{tag: ['@api', '@regression'],}, async ({ request }) => {
  // Create a booking to update
  const bookingId = await createBooking(request);

  // Get authentication token
  const token = await getToken(request);

  const response = await request.put(
    `${API_URL}/booking/${bookingId}`,
    {
      headers: {
        Cookie: `token=${token}`,
      },
      data: {
        ...bookingData,
        firstname: 'Updated Edwin',
        lastname: 'Updated Mejia',
      },
    }
  );

  expect(response.status()).toBe(200);

  const body = await response.json();

  expect(body.firstname).toBe('Updated Edwin');
  expect(body.lastname).toBe('Updated Mejia');
});

// DELETE: Delete an existing booking
test('DELETE - Delete a booking',{tag: ['@api', '@regression'],}, async ({ request }) => {
  // Create a booking to delete
  const bookingId = await createBooking(request);

  // Get authentication token
  const token = await getToken(request);

  const response = await request.delete(
    `${API_URL}/booking/${bookingId}`,
    {
      headers: {
        Cookie: `token=${token}`,
      },
    }
  );

  expect(response.status()).toBe(201);

  // Verify that the booking no longer exists
  const verificationResponse = await request.get(
    `${API_URL}/booking/${bookingId}`
  );

  expect(verificationResponse.status()).toBe(404);
});