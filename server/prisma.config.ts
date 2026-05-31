/**
 * Prisma v7 配置文件
 * 用于 CLI 命令（generate, db push 等）
 * 运行时连接通过 PrismaPg 适配器在代码中传入
 */
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    url: process.env.DATABASE_URL!,
  },
});
