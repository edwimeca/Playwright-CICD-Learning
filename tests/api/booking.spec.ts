
import { test, expect } from '@playwright/test';

test('Get booking by ID', async ({ request }) => {

  const response = await request.get(
    'https://restful-booker.herokuapp.com/booking/1'
  );

  // Validate HTTP status
  expect(response.status()).toBe(200);

  // Convert response to JSON
  const booking = await response.json();

  // Validate response structure
  expect(booking).toHaveProperty('firstname');
  expect(booking).toHaveProperty('lastname');
  expect(booking).toHaveProperty('totalprice');
  expect(booking).toHaveProperty('bookingdates');

});
