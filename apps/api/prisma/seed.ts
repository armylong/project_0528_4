import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('market123', 10);
  
  const marketer = await prisma.user.upsert({
    where: { email: 'marketer@example.com' },
    update: {},
    create: {
      email: 'marketer@example.com',
      password: hashedPassword,
      name: '市场人员',
      role: 'MARKETER',
    },
  });

  console.log('✅ 测试用户创建成功');
  console.log('   邮箱: marketer@example.com');
  console.log('   用户名: marketer');
  console.log('   密码: market123');

  const now = new Date();
  const oneWeekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const oneWeekLaterEnd = new Date(oneWeekLater.getTime() + 3 * 60 * 60 * 1000);

  const existingCampaign = await prisma.campaign.findFirst({
    where: { title: '2024产品发布会' },
  });

  if (!existingCampaign) {
    const campaign = await prisma.campaign.create({
      data: {
        title: '2024产品发布会',
        description: '年度新产品发布，诚邀各界合作伙伴参加。本次活动将展示我们最新的技术成果和产品创新。',
        status: 'PUBLISHED',
        organizerId: marketer.id,
        sessions: {
          create: [
            {
              name: '主会场',
              startTime: oneWeekLater,
              endTime: oneWeekLaterEnd,
              capacity: 2,
              usedCapacity: 0,
              location: '线上会议 Zoom',
            },
            {
              name: 'VIP 专场',
              startTime: new Date(oneWeekLater.getTime() + 4 * 60 * 60 * 1000),
              endTime: new Date(oneWeekLater.getTime() + 6 * 60 * 60 * 1000),
              capacity: 10,
              usedCapacity: 0,
              location: '线下 VIP 会议室',
            },
          ],
        },
      },
      include: {
        sessions: true,
      },
    });

    console.log('\n✅ 示例活动创建成功');
    console.log('   活动名称:', campaign.title);
    console.log('   活动状态:', campaign.status);
    console.log('   场次数量:', campaign.sessions.length);
    console.log('   活动 ID:', campaign.id);
    console.log('   报名页地址: http://localhost:3000/register/' + campaign.id);
  } else {
    console.log('\nℹ️  示例活动已存在，跳过创建');
  }

  console.log('\n🎉 Seed 数据初始化完成！');
  console.log('📍 访问地址:');
  console.log('   前端: http://localhost:3000');
  console.log('   API:  http://localhost:3001');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
