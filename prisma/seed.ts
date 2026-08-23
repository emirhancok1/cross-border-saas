import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "deniz@trdeconsulting.com" },
    update: {},
    create: { email: "deniz@trdeconsulting.com", name: "Deniz Aydın" },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: "tr-de-trade-consulting" },
    update: {},
    create: {
      name: "TR-DE Trade Consulting",
      slug: "tr-de-trade-consulting",
      members: {
        create: { userId: user.id, role: "OWNER" },
      },
    },
  });

  const machineryExportProject = await prisma.project.create({
    data: {
      name: "Almanya Makine İhracatı",
      description:
        "Türk makine üreticilerini Alman alıcılarla eşleştiren ihracat danışmanlığı hattı.",
      workspaceId: workspace.id,
    },
  });

  const realEstateFundProject = await prisma.project.create({
    data: {
      name: "TR Gayrimenkul Yatırım Fonu",
      description:
        "Türkiye gayrimenkul projelerine yönelik Alman kurumsal yatırımcı geliştirme hattı.",
      workspaceId: workspace.id,
    },
  });

  const bayerischeMaschinenbau = await prisma.company.create({
    data: {
      name: "Bayerische Maschinenbau GmbH",
      domain: "bayerische-maschinenbau.de",
      industry: "Makine İmalatı",
      country: "DE",
      employeeRange: "201-500",
      projectId: machineryExportProject.id,
    },
  });

  const anadoluMakine = await prisma.company.create({
    data: {
      name: "Anadolu Makine Sanayi A.Ş.",
      domain: "anadolumakine.com.tr",
      industry: "Makine İmalatı",
      country: "TR",
      employeeRange: "51-200",
      projectId: machineryExportProject.id,
    },
  });

  const rheinlandKapital = await prisma.company.create({
    data: {
      name: "Rheinland Kapitalanlage GmbH",
      domain: "rheinland-kapital.de",
      industry: "Yatırım / Finans",
      country: "DE",
      employeeRange: "11-50",
      projectId: realEstateFundProject.id,
    },
  });

  const istanbulGayrimenkul = await prisma.company.create({
    data: {
      name: "İstanbul Gayrimenkul Geliştirme A.Ş.",
      domain: "istanbulgayrimenkul.com.tr",
      industry: "Gayrimenkul Geliştirme",
      country: "TR",
      employeeRange: "51-200",
      projectId: realEstateFundProject.id,
    },
  });

  await prisma.lead.createMany({
    data: [
      {
        firstName: "Klaus",
        lastName: "Hoffmann",
        email: "k.hoffmann@bayerische-maschinenbau.de",
        phone: "+49 89 5550 1234",
        status: "NEW",
        position: 0,
        companyId: bayerischeMaschinenbau.id,
      },
      {
        firstName: "Stefan",
        lastName: "Wagner",
        email: "s.wagner@bayerische-maschinenbau.de",
        phone: "+49 89 5550 5678",
        status: "NEW",
        position: 1,
        companyId: bayerischeMaschinenbau.id,
      },
      {
        firstName: "Mehmet",
        lastName: "Yılmaz",
        email: "mehmet.yilmaz@anadolumakine.com.tr",
        phone: "+90 224 555 01 23",
        status: "RESEARCHING",
        position: 0,
        companyId: anadoluMakine.id,
      },
      {
        firstName: "Fatma",
        lastName: "Kaya",
        email: "fatma.kaya@anadolumakine.com.tr",
        phone: "+90 224 555 04 56",
        status: "RESEARCHING",
        position: 1,
        companyId: anadoluMakine.id,
      },
      {
        firstName: "Anna",
        lastName: "Schmidt",
        email: "a.schmidt@rheinland-kapital.de",
        phone: "+49 69 5550 9012",
        status: "CONTACTED",
        position: 0,
        companyId: rheinlandKapital.id,
      },
      {
        firstName: "Ayşe",
        lastName: "Demir",
        email: "ayse.demir@istanbulgayrimenkul.com.tr",
        phone: "+90 212 555 07 89",
        status: "QUALIFIED",
        position: 0,
        companyId: istanbulGayrimenkul.id,
      },
    ],
  });

  const [klaus, mehmet, ayse] = await Promise.all([
    prisma.lead.findFirstOrThrow({ where: { email: "k.hoffmann@bayerische-maschinenbau.de" } }),
    prisma.lead.findFirstOrThrow({ where: { email: "mehmet.yilmaz@anadolumakine.com.tr" } }),
    prisma.lead.findFirstOrThrow({ where: { email: "ayse.demir@istanbulgayrimenkul.com.tr" } }),
  ]);

  await prisma.communication.createMany({
    data: [
      // Klaus Hoffmann — email thread, positive
      {
        leadId: klaus.id,
        type: "EMAIL",
        direction: "OUTBOUND",
        content:
          "Merhaba Klaus, Anadolu Makine Sanayi ile aranızda bir distribütörlük görüşmesi ayarlamak isteriz. Uygun olduğunuz bir tarih var mı?",
        sentiment: "NEUTRAL",
        workspaceId: workspace.id,
      },
      {
        leadId: klaus.id,
        type: "EMAIL",
        direction: "INBOUND",
        content:
          "Merhaba, teklifiniz ilgimizi çekti. Önümüzdeki hafta salı günü görüşebiliriz, detayları paylaşır mısınız?",
        sentiment: "POSITIVE",
        workspaceId: workspace.id,
      },
      {
        leadId: klaus.id,
        type: "EMAIL",
        direction: "OUTBOUND",
        content:
          "Harika, salı 14:00 için bir görüşme ayarlıyorum. Toplantı öncesi şirket sunumumuzu ve referanslarımızı ileteceğim.",
        sentiment: "NEUTRAL",
        workspaceId: workspace.id,
      },
      // Mehmet Yılmaz — WhatsApp thread, neutral/positive
      {
        leadId: mehmet.id,
        type: "WHATSAPP",
        direction: "OUTBOUND",
        content:
          "Merhaba Mehmet Bey, Almanya'daki makine ihracatı fırsatı hakkında kısa bir bilgi notu iletmek isterim.",
        sentiment: "NEUTRAL",
        workspaceId: workspace.id,
      },
      {
        leadId: mehmet.id,
        type: "WHATSAPP",
        direction: "INBOUND",
        content: "Merhaba, ilgileniyoruz. Minimum sipariş miktarı ve teslim süresi nedir?",
        sentiment: "NEUTRAL",
        workspaceId: workspace.id,
      },
      // Ayşe Demir — LinkedIn thread, hesitant/negative
      {
        leadId: ayse.id,
        type: "LINKEDIN",
        direction: "OUTBOUND",
        content:
          "Merhaba Ayşe Hanım, İstanbul Gayrimenkul için Alman kurumsal yatırımcılarla eşleşme fırsatlarını görüşmek isteriz.",
        sentiment: "NEUTRAL",
        workspaceId: workspace.id,
      },
      {
        leadId: ayse.id,
        type: "LINKEDIN",
        direction: "INBOUND",
        content:
          "Şu anda başka bir danışmanlık firmasıyla süreçteyiz, şimdilik ek bir görüşmeye zamanımız yok.",
        sentiment: "NEGATIVE",
        workspaceId: workspace.id,
      },
    ],
  });

  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
