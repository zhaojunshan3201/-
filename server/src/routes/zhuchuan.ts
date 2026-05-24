import { Router, Request, Response } from 'express';
import { getDb } from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// 获取所有注窜井
router.get('/', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      'SELECT * FROM zhuchuan_wells ORDER BY severity DESC, last_update DESC'
    );
    res.json({ items: rows });
  } catch (err: any) {
    console.error('获取注窜井失败:', err);
    res.status(500).json({ error: err.message });
  }
});

// 创建注窜井 (管理员)
router.post('/', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { well_no, block, status, start_date, water_content, oil_production, liquid_production, severity, notes } = req.body;
    const db = await getDb();
    await db.run(
      `INSERT INTO zhuchuan_wells (well_no, block, status, start_date, water_content, oil_production, liquid_production, severity, notes, last_update)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now','localtime'))`,
      [well_no, block, status || 'active', start_date, water_content, oil_production, liquid_production, severity || 'medium', notes]
    );
    res.json({ message: '添加成功' });
  } catch (err: any) {
    console.error('添加注窜井失败:', err);
    res.status(500).json({ error: err.message });
  }
});

// 更新注窜井 (管理员)
router.patch('/:id', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { well_no, block, status, start_date, water_content, oil_production, liquid_production, severity, notes } = req.body;
    const db = await getDb();
    await db.run(
      `UPDATE zhuchuan_wells SET well_no=?, block=?, status=?, start_date=?, water_content=?, oil_production=?, liquid_production=?, severity=?, notes=?, last_update=datetime('now','localtime') WHERE id=?`,
      [well_no, block, status, start_date, water_content, oil_production, liquid_production, severity, notes, id]
    );
    res.json({ message: '更新成功' });
  } catch (err: any) {
    console.error('更新注窜井失败:', err);
    res.status(500).json({ error: err.message });
  }
});

// 删除注窜井 (管理员)
router.delete('/:id', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const db = await getDb();
    await db.run('DELETE FROM zhuchuan_wells WHERE id=?', [id]);
    res.json({ message: '删除成功' });
  } catch (err: any) {
    console.error('删除注窜井失败:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
