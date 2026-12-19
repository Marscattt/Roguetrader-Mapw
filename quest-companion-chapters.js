/*
 * 同伴任务章节手填表
 *
 * key   = 任务蓝图名（quest.name），不是中文标题
 * value = 章节数字，1 = 第一章，2 = 第二章……；留空或 0 会显示“章节待补”
 *
 * 例：
 *   "NavigatorQ1_quest": 2,
 *   "NavigatorQ2_quest": 4,
 *
 * 这里只放人工确认过的章节；游戏原始数据里没有可靠章节的同伴任务，
 * 统一保留占位符，避免把 Q1/Q2 误当成章节。
 */
window.COMPANION_CHAPTERS = {
  // 卡西娅·奥塞罗
  "NavigatorQ1_quest": 0, // 导航宗族的职责
  "NavigatorQ2_quest": 0, // 力量的代价
};

