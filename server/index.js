import {createServer} from 'node:http';
import {db} from './db.js';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;
const CURRENT_USER = 'Nam';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const readJsonBody = async (request) => {
  let raw = '';
  for await (const chunk of request) raw += chunk;
  if (!raw) return {};
  return JSON.parse(raw);
};

const mapBookingRow = (row) => ({
  id: row.id,
  roomId: row.room_id,
  roomName: row.room_name,
  owner: row.owner,
  title: row.title,
  date: row.date,
  startTime: row.start_time,
  endTime: row.end_time,
  status: row.status,
});

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    const date = url.searchParams.get('date');
    if (date) {
      if (!ISO_DATE_RE.test(date)) {
        return send(response, 400, {error: 'Định dạng ngày không hợp lệ'});
      }
      const activeBookings = db
        .prepare(
          `SELECT id, room_id, start_time, end_time
           FROM bookings
           WHERE date = ? AND status != 'cancelled'
           ORDER BY start_time ASC, end_time ASC, id ASC`,
        )
        .all(date);
      const byRoom = new Map();
      for (const item of activeBookings) {
        if (!byRoom.has(item.room_id)) byRoom.set(item.room_id, []);
        byRoom.get(item.room_id).push({
          id: item.id,
          startTime: item.start_time,
          endTime: item.end_time,
        });
      }
      return send(
        response,
        200,
        rooms.map((room) => ({...room, bookings: byRoom.get(room.id) ?? []})),
      );
    }
    return send(response, 200, rooms);
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const date = url.searchParams.get('date');
    const conditions = [];
    const params = [];
    if (owner) {
      conditions.push('b.owner = ?');
      params.push(owner);
    }
    if (date) {
      if (!ISO_DATE_RE.test(date)) {
        return send(response, 400, {error: 'Định dạng ngày không hợp lệ'});
      }
      conditions.push('b.date = ?');
      params.push(date);
    }
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(
        `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         ${whereClause}
         ORDER BY b.date ASC, b.start_time ASC, b.id ASC`,
      )
      .all(...params);
    return send(response, 200, rows.map(mapBookingRow));
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let payload;
    try {
      payload = await readJsonBody(request);
    } catch {
      return send(response, 400, {error: 'Dữ liệu gửi lên không hợp lệ'});
    }
    const roomId = Number(payload.roomId);
    const owner = typeof payload.owner === 'string' ? payload.owner.trim() : '';
    const title = typeof payload.title === 'string' ? payload.title.trim() : '';
    const date = typeof payload.date === 'string' ? payload.date.trim() : '';
    const startTime = typeof payload.startTime === 'string' ? payload.startTime.trim() : '';
    const endTime = typeof payload.endTime === 'string' ? payload.endTime.trim() : '';

    if (
      !Number.isInteger(roomId) ||
      roomId <= 0 ||
      !owner ||
      !title ||
      !ISO_DATE_RE.test(date) ||
      !TIME_RE.test(startTime) ||
      !TIME_RE.test(endTime)
    ) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    if (endTime <= startTime) {
      return send(response, 400, {error: 'Giờ kết thúc phải sau giờ bắt đầu'});
    }

    const room = db.prepare('SELECT id FROM rooms WHERE id = ?').get(roomId);
    if (!room) {
      return send(response, 400, {error: 'Phòng họp không tồn tại'});
    }

    const clash = db
      .prepare(
        `SELECT id FROM bookings
         WHERE room_id = ? AND date = ? AND status != 'cancelled' AND start_time < ? AND end_time > ?`,
      )
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});

    const result = db
      .prepare(
        `INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
         VALUES (?, ?, ?, ?, ?, ?, 'booked')`,
      )
      .run(roomId, owner, title, date, startTime, endTime);
    return send(response, 201, {ok: true, id: Number(result.lastInsertRowid)});
  }

  const cancelMatch = /^\/api\/bookings\/(\d+)\/cancel$/.exec(url.pathname);
  if ((request.method === 'PATCH' || request.method === 'POST') && cancelMatch) {
    const bookingId = Number(cancelMatch[1]);
    const existing = db
      .prepare(
        `SELECT b.id, b.room_id, r.name AS room_name, b.owner, b.title, b.date, b.start_time, b.end_time, b.status
         FROM bookings b
         JOIN rooms r ON r.id = b.room_id
         WHERE b.id = ?`,
      )
      .get(bookingId);
    if (!existing) {
      return send(response, 404, {error: 'Không tìm thấy lịch đặt'});
    }
    if (existing.owner !== CURRENT_USER) {
      return send(response, 403, {error: 'Bạn không có quyền hủy lịch của người khác'});
    }
    if (existing.status !== 'cancelled') {
      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
      existing.status = 'cancelled';
    }
    return send(response, 200, mapBookingRow(existing));
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
