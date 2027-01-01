import {messages} from './content.js';

const REVISION = '2026-10-15';
const API = 'https://a.klaviyo.com/api';

export function shouldSend(date) {
  if (date >= '2027-01-01' && date <= '2027-01-27') {
    const day = Math.round((Date.parse(date + 'T00:00:00Z') - Date.parse('2027-01-01T00:00:00Z')) / 86400000);
    return day % 2 === 0;
  }
  if (date === '2027-01-28') return true;
  if (date < '2027-01-29') return false;
  return [2, 4].includes(new Date(date + 'T00:00:00Z').getUTCDay());
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function html(message, date) {
  const url = date < '2027-01-28' ? 'https://classiieecookiiee.com/music' : 'https://classiieecookiiee.com/music';
  const button = date < '2027-01-28' ? 'Listen to the previews' : 'Explore Roots & Royalty';
  return `<html><body style="background:#fff;color:#010203;font-family:Arial,sans-serif"><div style="max-width:600px;margin:auto;padding:32px"><h1 style="color:#033BF1">Roots &amp; Royalty</h1><p>Hi {{ first_name|default:'there' }},</p><p>${escapeHtml(message.body)}</p><p><a href="${url}" style="background:#033BF1;color:#fff;padding:12px 20px;text-decoration:none">${button}</a></p><p>Signed,<br><strong>Cookie</strong><br>Founder, Classiiee Cookiiee</p><p style="font-size:12px">{% unsubscribe 'Unsubscribe' %}</p></div></body></html>`;
}

async function klaviyo(env, path, method, data) {
  const response = await fetch(API + path, {
    method,
    headers: {'Authorization': `Klaviyo-API-Key ${env.KLAVIYO_PRIVATE_API_KEY}`, 'revision': REVISION, 'content-type':'application/vnd.api+json', 'accept':'application/vnd.api+json'},
    ...(data ? {body:JSON.stringify(data)} : {})
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Klaviyo ${path}: ${response.status} ${body.slice(0,500)}`);
  return body ? JSON.parse(body) : {};
}

export async function run(env, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone:'America/Phoenix',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p => [p.type,p.value]));
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  if (!shouldSend(date)) return {date,status:'off-day'};
  if (env.SEND_ENABLED !== 'true') return {date,status:'disabled'};
  if (!env.KLAVIYO_PRIVATE_API_KEY || !env.KLAVIYO_LIST_ID || !env.SEND_STATE) throw new Error('Missing Klaviyo key, list or SEND_STATE KV binding');
  const message = messages[date];
  if (!message) { console.error(`No approved music email for ${date}; no send attempted`); return {date,status:'content-missing'}; }
  // Persist the campaign ID before scheduling. Retries must never create a second campaign.
  const key = `music-${date}`;
  let state = await env.SEND_STATE.get(key, 'json');
  if (state?.status === 'scheduled') return {date,status:'already-scheduled'};
  if (!state) {
    // A daily named campaign protects against duplicate creation after a worker crash.
    const name = `Music | Roots & Royalty | ${date}`;
    const found = await klaviyo(env, `/campaigns?filter=${encodeURIComponent(`contains(name,'${name}')`)}&include=campaign-messages`, 'GET');
    if (found.data?.length) {
      const campaign = found.data[0];
      state = {campaignId:campaign.id, messageId:campaign.relationships?.['campaign-messages']?.data?.[0]?.id};
    } else {
      const template = await klaviyo(env, '/templates', 'POST', {data:{type:'template',attributes:{name,editor_type:'CODE',html:html(message,date)}}});
      const created = await klaviyo(env, '/campaigns', 'POST', {data:{type:'campaign',attributes:{definition:{name,builder:'wizard',send_settings:{send_timezone:'America/Phoenix',send_strategy:'STATIC',send_passed_rltz_immediately:false,exit_condition_enabled:false}},audiences:[{temporary_id:'music',included:[env.KLAVIYO_LIST_ID],excluded:[]}],messages:[{audience_temporary_id:'music',definition:{name,variations:[{definition:{name:'Email',details:{channel:'email',template_id:template.data.id,subject:message.subject,preview_text:message.body.slice(0,110),from_email:env.FROM_EMAIL,from_label:env.FROM_NAME}}}]}}]}}});
      state = {campaignId:created.data.id, messageId:created.data.relationships?.['campaign-messages']?.data?.[0]?.id};
    }
    if (!state.messageId) throw new Error('Campaign created without message ID; inspect Klaviyo before retry');
    await env.SEND_STATE.put(key, JSON.stringify(state));
  }
  const scheduled = await klaviyo(env, '/campaign-message-schedule', 'POST', {data:{type:'campaign-message-schedule',attributes:{send_time:`${date}T12:00:00-07:00`,strategy:'static'},relationships:{'campaign-message':{data:{type:'campaign-message',id:state.messageId}}}}});
  await env.SEND_STATE.put(key, JSON.stringify({...state,status:'scheduled',scheduleId:scheduled.data?.id}));
  return {date,status:'scheduled',campaignId:state.campaignId};
}

export default {
  async scheduled(_event, env, ctx) { ctx.waitUntil(run(env)); }
};
