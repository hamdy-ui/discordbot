const { Client, GatewayIntentBits, Partials } = require("discord.js");
const sqlite3 = require("sqlite3").verbose();

// إنشاء اتصال بقاعدة البيانات
const db = new sqlite3.Database("./levels.db", (err) => {
  if (err) console.error(err);
  else console.log("📂 Connected to SQLite Database");
});

// إنشاء الجدول لو مش موجود
db.run(`CREATE TABLE IF NOT EXISTS users (
  userId TEXT PRIMARY KEY,
  xp INTEGER,
  level INTEGER
)`);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Message, Partials.Channel],
});

const TOKEN = "MTQxMTk3MTMzNDIzMzEyODk2MA.Ggb-XZ.5tKRrwlDYzkamSIBdZaraMhni9M4ZiPtk_9X1E"

// روم الإيفنت
const CHAT_EVENT = "1411795318374400211";

// الرولات حسب الليفل
const levelRewards = {
  1: "1411807245905432666", // أول رول مع أول رسالة
  5: "1411807521118752808",
  8: "1411808892966539415",
  12: "1411810432792133642",
  16: "1411811774100930742",
  20: "1411812764795670659",
  24: "1411816239306772490",
  28: "1411816937175908494",
};

// كل رسالة = 10 XP
const XP_PER_MSG = 100;
const XP_PER_LEVEL = 100;

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (message.channel.id !== CHAT_EVENT) return;

  const member = await message.guild.members.fetch(message.author.id);

  // هات بيانات العضو من الداتابيز
  db.get("SELECT * FROM users WHERE userId = ?", [member.id], async (err, row) => {
    if (err) return console.error(err);

    let xp = row ? row.xp : 0;
    let level = row ? row.level : 0;

    // زود XP
    xp += XP_PER_MSG;

    // احسب الليفل الجديد
    const newLevel = Math.floor(xp / XP_PER_LEVEL) + 1;

    // لو أول رسالة → يديله أول رول ويشيل أي رولات تانية
    if (!row) {
      await member.roles.set([levelRewards[1]]);
      message.channel.send(`${member} خد أول رول 🎉`);
    }

    // لو العضو وصل لفل جديد
    if (newLevel > level) {
      level = newLevel;

      if (levelRewards[level]) {
        await member.roles.add(levelRewards[level]);
        message.channel.send(`${member} وصل لفل ${level} وخد رول جديد 🎉`);
      }
    }

    // حفظ البيانات
    db.run(
      `INSERT INTO users(userId, xp, level) VALUES (?, ?, ?)
       ON CONFLICT(userId) DO UPDATE SET xp = ?, level = ?`,
      [member.id, xp, level, xp, level]
    );
  });
});

client.login(TOKEN);
