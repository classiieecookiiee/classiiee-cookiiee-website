import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shouldSend,run} from '../src/index.js';

test('every other day before launch, launch day, then Tuesdays and Thursdays', () => {
  for (const date of ['2027-01-01','2027-01-03','2027-01-27','2027-01-28','2027-02-02','2027-02-04']) assert.equal(shouldSend(date),true,date);
  for (const date of ['2027-01-02','2027-01-26','2027-01-29','2027-02-03','2027-02-05']) assert.equal(shouldSend(date),false,date);
});

test('disabled deployment cannot touch Klaviyo', async () => {
  assert.deepEqual(await run({SEND_ENABLED:'false'},new Date('2027-02-02T18:50:00Z')),{date:'2027-02-02',status:'disabled'});
});

test('missing content skips send even when enabled', async () => {
  const result = await run({SEND_ENABLED:'true',KLAVIYO_PRIVATE_API_KEY:'test',KLAVIYO_LIST_ID:'test',SEND_STATE:{}},new Date('2027-03-02T18:50:00Z'));
  assert.deepEqual(result,{date:'2027-03-02',status:'content-missing'});
});
