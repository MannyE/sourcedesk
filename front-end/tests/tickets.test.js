import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  WAITING, addTicketMessage, createTicket, findOpenTicket, lastMessage, markTicketSeen, migrateTicket, setTicketStatus, unreadFor,
} from '../src/services/demo.js';

const ticket = { id: 'SD-1002', question: 'Do you offer custom API integrations?', conversation: 'c1', status: 'Open', date: 'Dec 20, 2026', messages: [] };
const other = { id: 'SD-1001', question: 'Can I pay by invoice?', conversation: null, status: 'Open', date: 'Dec 19, 2026', messages: [] };
const tickets = [ticket, other];

test('createTicket starts an open ticket with an empty thread and the next id', () => {
  const created = createTicket(tickets, { question: 'Hello' }, 'Dec 21, 2026');
  assert.deepEqual(created, { id: 'SD-1003', question: 'Hello', conversation: null, status: 'Open', date: 'Dec 21, 2026', messages: [] });
});

test('a support reply waits on the user and is unread for them', () => {
  const [next, untouched] = addTicketMessage(tickets, 'SD-1002', { from: 'support', text: '  Not today.  ' }, 'Dec 21, 2026');
  assert.equal(next.status, WAITING);
  assert.equal(next.messages.length, 1);
  assert.equal(next.messages[0].from, 'support');
  assert.equal(next.messages[0].text, 'Not today.');
  assert.equal(unreadFor(next, 'user'), true);
  assert.equal(unreadFor(next, 'support'), false);
  assert.equal(untouched, other);
});

test('a user reply sends the ticket back to support', () => {
  let list = addTicketMessage(tickets, 'SD-1002', { from: 'support', text: 'Which camera?' });
  list = addTicketMessage(list, 'SD-1002', { from: 'user', text: 'The Dome D40.' });
  const [next] = list;
  assert.equal(next.status, 'Open');
  assert.equal(lastMessage(next).text, 'The Dome D40.');
  assert.equal(unreadFor(next, 'support'), true);
  assert.equal(unreadFor(next, 'user'), false);
});

test('send and resolve records a resolved event, and a user reply reopens it', () => {
  let list = addTicketMessage(tickets, 'SD-1002', { from: 'support', text: 'Fixed.', resolve: true }, 'Dec 21, 2026');
  assert.equal(list[0].status, 'Resolved');
  assert.equal(list[0].resolvedDate, 'Dec 21, 2026');
  assert.deepEqual(list[0].messages.map(m => m.event ?? m.from), ['support', 'resolved']);
  list = addTicketMessage(list, 'SD-1002', { from: 'user', text: 'Still broken.' });
  assert.equal(list[0].status, 'Open');
  assert.equal('resolvedDate' in list[0], false);
  assert.deepEqual(list[0].messages.map(m => m.event ?? m.from), ['support', 'resolved', 'user', 'reopened']);
  assert.equal(list[0].messages.at(-1).by, 'user');
});

test('users can resolve their own ticket, which flags it for support', () => {
  const [next] = setTicketStatus(tickets, 'SD-1002', 'Resolved', 'user', 'Dec 21, 2026');
  assert.equal(next.status, 'Resolved');
  assert.equal(next.messages.at(-1).event, 'resolved');
  assert.equal(next.messages.at(-1).by, 'user');
  assert.equal(unreadFor(next, 'support'), true);
  assert.equal(setTicketStatus(tickets, 'SD-1002', 'Open', 'support')[0], ticket);
});

test('blank messages and unknown ids change nothing; opening a ticket marks it seen', () => {
  assert.equal(addTicketMessage(tickets, 'SD-1002', { from: 'user', text: '   ' }), tickets);
  assert.deepEqual(addTicketMessage(tickets, 'SD-9999', { from: 'user', text: 'Hi' }), tickets);
  const list = addTicketMessage(tickets, 'SD-1002', { from: 'support', text: 'Hi' });
  assert.equal(unreadFor(markTicketSeen(list, 'SD-1002', 'user')[0], 'user'), false);
  assert.equal(markTicketSeen(tickets, 'SD-1002', 'user')[0], ticket);
});

test('older single-reply tickets migrate to a thread', () => {
  const migrated = migrateTicket({ id: 'SD-1000', question: 'Q', status: 'Resolved', date: 'Dec 1, 2026', reply: 'A', replySeen: false, resolvedDate: 'Dec 2, 2026' });
  assert.deepEqual(migrated.messages, [{ id: 'm-SD-1000', from: 'support', text: 'A', date: 'Dec 2, 2026' }]);
  assert.equal(unreadFor(migrated, 'user'), true);
  assert.equal('reply' in migrated, false);
  assert.deepEqual(migrateTicket({ id: 'SD-999', question: 'Q', status: 'Open', date: 'Dec 1, 2026' }).messages, []);
  assert.equal(migrateTicket(ticket), ticket);
});

test('findOpenTicket matches unresolved assistant tickets by normalized question', () => {
  const list = [
    { ...ticket, status: WAITING },
    { id: 'SD-1003', question: 'Can I pay by invoice?', conversation: 'c2', status: 'Resolved' },
    { ...other, question: 'My camera is broken' },
  ];
  assert.equal(findOpenTicket(list, '  do you OFFER custom api integrations ')?.id, 'SD-1002');
  assert.equal(findOpenTicket(list, 'Can I pay by invoice?'), null);
  assert.equal(findOpenTicket(list, 'My camera is broken'), null);
  assert.equal(findOpenTicket(list, '???'), null);
});
