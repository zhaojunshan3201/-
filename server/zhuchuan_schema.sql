-- 注窜井管理表
CREATE TABLE IF NOT EXISTS zhuchuan_wells (
  id INT AUTO_INCREMENT PRIMARY KEY,
  well_no VARCHAR(50) NOT NULL COMMENT '井号',
  block VARCHAR(50) COMMENT '区块',
  status ENUM('active', 'monitoring', 'resolved') DEFAULT 'active' COMMENT '状态：活跃/监测中/已解决',
  start_date DATE COMMENT '发现日期',
  water_content DECIMAL(5,2) COMMENT '含水率(%)',
  oil_production DECIMAL(10,2) COMMENT '日产油(t)',
  liquid_production DECIMAL(10,2) COMMENT '日产液(t)',
  severity ENUM('high', 'medium', 'low') DEFAULT 'medium' COMMENT '严重程度',
  notes TEXT COMMENT '备注',
  last_update DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后更新时间',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='注窜井管理表';

-- 插入示例数据
INSERT INTO zhuchuan_wells (well_no, block, status, start_date, water_content, oil_production, liquid_production, severity, notes) VALUES
('井001', '区块A', 'active', '2025-01-10', 85.00, 2.50, 15.80, 'high', '注窜严重，含水上升快速'),
('井015', '区块B', 'monitoring', '2025-01-15', 72.00, 4.20, 18.50, 'medium', '注窜趋势明显，需要继续监测'),
('井032', '区块C', 'resolved', '2025-01-05', 45.00, 6.80, 12.30, 'low', '注窜已得到控制，生产恢复'),
('井048', '区块A', 'active', '2025-01-18', 78.00, 3.10, 16.20, 'high', '新发现注窜，需要立即处理');
