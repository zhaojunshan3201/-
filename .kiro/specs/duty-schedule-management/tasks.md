# Implementation Plan

## 任务列表

- [x] 1. 创建数据库表和后端 API












  - [-] 1.1 创建值班相关数据库表







    - 在 schema.sql 添加 duty_roster 表
    - 在 schema.sql 添加 duty_overrides 表


    - _Requirements: 1.1, 3.3_

  - [ ] 1.2 创建值班管理路由文件

    - 创建 server/src/routes/duty.ts
    - 实现 GET /api/duty/roster 获取值班名单
    - 实现 POST /api/duty/roster 添加值班人员（管理员）

    - 实现 PATCH /api/duty/roster/:id 更新值班人员（管理员）
    - 实现 DELETE /api/duty/roster/:id 删除值班人员（管理员）
    - _Requirements: 1.1, 1.2, 1.3, 6.2_

  - [ ] 1.3 实现今日值班计算接口

    - 实现 GET /api/duty/today 获取今日值班信息

    - 实现值班轮换算法（年内天数 % 名单人数）
    - 检查是否有手动覆盖
    - 返回交接班时间配置
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 1.4 实现值班覆盖管理接口



    - 实现 POST /api/duty/override 设置手动覆盖（管理员）


    - 实现 DELETE /api/duty/override/:date 清除覆盖（管理员）
    - 实现 GET /api/duty/overrides 获取所有覆盖记录（管理员）


    - _Requirements: 3.3, 3.4, 6.3, 6.4_

  - [ ] 1.5 注册路由到主应用



    - 在 server/src/index.ts 中引入并注册 duty 路由
    - _Requirements: 1.1_

- [ ] 2. 更新前端 API 和首页组件




  - [ ] 2.1 添加值班管理 API 方法

    - 在 api.ts 添加 getDutyRoster, addDutyPerson, updateDutyPerson, deleteDutyPerson
    - 添加 getTodayDuty, setDutyOverride, deleteDutyOverride


    - _Requirements: 1.1, 3.1_

  - [x] 2.2 更新 MiniCalendar 组件



    - 从 API 获取今日值班信息
    - 显示值班人员姓名和职务


    - 显示交接班时间
    - _Requirements: 2.2, 3.1_

  - [ ] 2.3 添加安全生产天数显示


    - 在首页添加"已安全生产 XX 天"显示
    - 计算从本年1月1日至今的天数
    - 使用醒目样式展示
    - _Requirements: 4.1, 4.2_


  - [ ] 2.4 修复常用资料下载功能

    - 确保 getFullUrl 正确处理相对路径
    - 添加下载属性确保文件下载而非预览
    - _Requirements: 5.1, 5.2, 5.3_



- [ ] 3. 添加后台管理界面



  - [ ] 3.1 在 AdminPanel 添加值班管理标签页
    - 添加"值班管理"标签到 tabs 数组
    - 创建值班名单管理界面
    - 支持添加、编辑、删除值班人员
    - 支持拖拽排序或手动调整顺序
    - _Requirements: 6.1, 6.2_

  - [ ] 3.2 添加交接班时间配置

    - 在值班管理界面添加交接班时间设置
    - 使用 site_config API 保存配置


    - _Requirements: 2.1_

  - [ ] 3.3 添加手动覆盖管理

    - 显示当前覆盖记录列表
    - 支持添加新的覆盖（选择日期、输入姓名职务）
    - 支持删除覆盖记录
    - _Requirements: 6.3, 6.4_

- [ ] 4. Checkpoint - 确保功能正常

  - Ensure all tests pass, ask the user if questions arise.

- [ ]* 5. 编写属性测试

  - [ ]* 5.1 编写值班轮换算法测试
    - **Property 2: Duty Rotation Determinism**
    - **Validates: Requirements 3.1, 3.2**

  - [ ]* 5.2 编写覆盖优先级测试
    - **Property 3: Override Takes Precedence**
    - **Validates: Requirements 3.3, 3.4, 6.3, 6.4**

  - [ ]* 5.3 编写安全天数计算测试
    - **Property 4: Safety Days Calculation**
    - **Validates: Requirements 4.1, 4.2**

- [-] 6. Final Checkpoint - 确保所有功能正常






  - Ensure all tests pass, ask the user if questions arise.

