import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// 获取值班名单
router.get('/roster', async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM duty_roster WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
    );
    res.json({ items: rows });
  } catch (err) {
    console.error('获取值班名单失败:', err);
    res.status(500).json({ error: '获取值班名单失败' });
  }
});

// 添加值班人员（管理员）
router.post('/roster', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const { name, position, phone, sort_order } = req.body;
  if (!name) {
    return res.status(400).json({ error: '姓名不能为空' });
  }
  try {
    await pool.query<ResultSetHeader>(
      'INSERT INTO duty_roster (name, position, phone, sort_order) VALUES (?, ?, ?, ?)',
      [name, position || '', phone || '', sort_order || 0]
    );
    res.json({ message: '添加成功' });
  } catch (err) {
    console.error('添加值班人员失败:', err);
    res.status(500).json({ error: '添加失败' });
  }
});

// 更新值班人员（管理员）
router.patch('/roster/:id', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, position, phone, sort_order, is_active } = req.body;
  try {
    const updates: string[] = [];
    const values: any[] = [];
    if (name !== undefined) { updates.push('name = ?'); values.push(name); }
    if (position !== undefined) { updates.push('position = ?'); values.push(position); }
    if (phone !== undefined) { updates.push('phone = ?'); values.push(phone); }
    if (sort_order !== undefined) { updates.push('sort_order = ?'); values.push(sort_order); }
    if (is_active !== undefined) { updates.push('is_active = ?'); values.push(is_active); }
    if (updates.length === 0) {
      return res.status(400).json({ error: '没有要更新的字段' });
    }
    values.push(id);
    await pool.query<ResultSetHeader>(
      `UPDATE duty_roster SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    res.json({ message: '更新成功' });
  } catch (err) {
    console.error('更新值班人员失败:', err);
    res.status(500).json({ error: '更新失败' });
  }
});


// 删除值班人员（管理员）
router.delete('/roster/:id', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await pool.query<ResultSetHeader>('DELETE FROM duty_roster WHERE id = ?', [id]);
    res.json({ message: '删除成功' });
  } catch (err) {
    console.error('删除值班人员失败:', err);
    res.status(500).json({ error: '删除失败' });
  }
});

// 获取今日值班信息
router.get('/today', async (_req: Request, res: Response) => {
  try {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    
    // 检查是否有手动覆盖
    const [overrides] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM duty_overrides WHERE duty_date = ?',
      [dateStr]
    );
    
    if (overrides.length > 0) {
      const override = overrides[0];
      // 获取交接班时间配置
      const [config] = await pool.query<RowDataPacket[]>(
        "SELECT config_value FROM site_config WHERE config_key = 'duty_shift_time'"
      );
      const shiftTime = config.length > 0 ? config[0].config_value : '16:30';
      
      return res.json({
        name: override.name,
        position: override.position,
        shiftTime,
        isOverride: true
      });
    }
    
    // 获取值班名单
    const [roster] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM duty_roster WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
    );
    
    if (roster.length === 0) {
      return res.json({ name: '暂无', position: '', shiftTime: '16:30', isOverride: false });
    }
    
    // 计算今日值班人员（年内天数 % 名单人数）
    const startOfYear = new Date(today.getFullYear(), 0, 0);
    const diff = today.getTime() - startOfYear.getTime();
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    const index = dayOfYear % roster.length;
    const dutyPerson = roster[index];
    
    // 获取交接班时间配置
    const [config] = await pool.query<RowDataPacket[]>(
      "SELECT config_value FROM site_config WHERE config_key = 'duty_shift_time'"
    );
    const shiftTime = config.length > 0 ? config[0].config_value : '16:30';
    
    res.json({
      name: dutyPerson.name,
      position: dutyPerson.position || '',
      shiftTime,
      isOverride: false
    });
  } catch (err) {
    console.error('获取今日值班失败:', err);
    res.status(500).json({ error: '获取今日值班失败' });
  }
});

// 设置值班覆盖（管理员）
router.post('/override', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const { duty_date, name, position, reason } = req.body;
  if (!duty_date || !name) {
    return res.status(400).json({ error: '日期和姓名不能为空' });
  }
  try {
    await pool.query<ResultSetHeader>(
      `INSERT INTO duty_overrides (duty_date, name, position, reason) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), position = VALUES(position), reason = VALUES(reason)`,
      [duty_date, name, position || '', reason || '']
    );
    res.json({ message: '设置成功' });
  } catch (err) {
    console.error('设置值班覆盖失败:', err);
    res.status(500).json({ error: '设置失败' });
  }
});

// 删除值班覆盖（管理员）
router.delete('/override/:date', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  const { date } = req.params;
  try {
    await pool.query<ResultSetHeader>('DELETE FROM duty_overrides WHERE duty_date = ?', [date]);
    res.json({ message: '删除成功' });
  } catch (err) {
    console.error('删除值班覆盖失败:', err);
    res.status(500).json({ error: '删除失败' });
  }
});

// 获取所有覆盖记录（管理员）
router.get('/overrides', requireAuth, requireAdmin, async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM duty_overrides ORDER BY duty_date DESC'
    );
    res.json({ items: rows });
  } catch (err) {
    console.error('获取覆盖记录失败:', err);
    res.status(500).json({ error: '获取覆盖记录失败' });
  }
});

export default router;
