// // const { Client, GatewayIntentBits, Partials } = require("discord.js");
// // const client = new Client({
// //   intents: [
// //     GatewayIntentBits.Guilds,
// //     GatewayIntentBits.GuildMembers,
// //     GatewayIntentBits.GuildMessages,
// //     GatewayIntentBits.MessageContent,
// //   ],
// //   partials: [Partials.Message, Partials.Channel],
// // });

// // const TOKEN = "MTQxMTk3MTMzNDIzMzEyODk2MA.Ggb-XZ.5tKRrwlDYzkamSIBdZaraMhni9M4ZiPtk_9X1E";

// // // IDs
// // const CHAT_NORMAL = "1390452474799849503";
// // const CHAT_EVENT = "1411795318374400211";
// // const EVENT_ROLES = ["1411807245905432666",]; // حط IDs الرولات بتاعة الايفنت

// // // نخزن الرولات القديمة
// // let savedRoles = new Map(); // { userId: [roles] }

// // client.on("messageCreate", async (message) => {
// //   if (message.author.bot) return;

// //   const member = await message.guild.members.fetch(message.author.id);

// //   // كتب في روم فضفض
// //   if (message.channel.id === CHAT_NORMAL) {
// //     // لو هو دلوقتي ماسك رول الإيفنت → رجعله رولات الأصل
// //     if (member.roles.cache.has(EVENT_ROLES[0]) || member.roles.cache.has(EVENT_ROLES[1])) {
// //       const oldRoles = savedRoles.get(member.id);
// //       if (oldRoles) {
// //         await member.roles.set(oldRoles);
// //       }
// //     }

// //   // كتب في روم فضفض-المولد
// //   } else if (message.channel.id === CHAT_EVENT) {
// //     // لو متخزنتش رتبته قبل كده → خزّنها
// //     if (!savedRoles.has(member.id)) {
// //       savedRoles.set(member.id, member.roles.cache.map(r => r.id));
// //     }

// //     // ديله رولات الإيفنت بس
// //     await member.roles.set(EVENT_ROLES);
// //   }
// // });

// // client.login(TOKEN);




// const { Client, GatewayIntentBits, Partials } = require("discord.js");
// const sqlite3 = require("sqlite3").verbose();

// // ====== إعداد البوت ======
// const client = new Client({
//   intents: [
//     GatewayIntentBits.Guilds,
//     GatewayIntentBits.GuildMembers,
//     GatewayIntentBits.GuildMessages,
//     GatewayIntentBits.MessageContent,
//   ],
//   partials: [Partials.Message, Partials.Channel],
// });

// const TOKEN = "MTQxMTk3MTMzNDIzMzEyODk2MA.Ggb-XZ.5tKRrwlDYzkamSIBdZaraMhni9M4ZiPtk_9X1E";
// const CHAT_EVENT = "1411795318374400211"; // روم الإيفنت

// // ====== نظام الليفل ======
// const levelRewards = {
//   1: "1411807245905432666", // أول رسالة
//   5: "1411807521118752808",
//   8: "1411808892966539415",
//   12: "1411810432792133642",
//   16: "1411811774100930742",
//   20: "1411812764795670659",
//   24: "1411816239306772490",
//   28: "1411816937175908494",
// };

// const XP_PER_MSG = 10;
// const XP_PER_LEVEL = 100;

// // ====== قاعدة البيانات ======
// const db = new sqlite3.Database("./eventLevels.db", (err) => {
//   if (err) console.error("DB Error:", err.message);
//   else console.log("Database connected ✅");
// });

// // إنشاء جدول للمستويات
// db.run(`
//   CREATE TABLE IF NOT EXISTS levels (
//     userId TEXT PRIMARY KEY,
//     xp INTEGER DEFAULT 0,
//     level INTEGER DEFAULT 0
//   )
// `);

// // إنشاء جدول لحفظ الرتب الأصلية
// db.run(`
//   CREATE TABLE IF NOT EXISTS original_roles (
//     userId TEXT PRIMARY KEY,
//     roles TEXT
//   )
// `);

// // ====== الكود الأساسي ======
// client.on("messageCreate", async (message) => {
//   if (message.author.bot) return;

//   const member = await message.guild.members.fetch(message.author.id);

//   // 📌 لو كتب في روم الإيفنت
//   if (message.channel.id === CHAT_EVENT) {
//     // نحفظ رتبته الأصلية أول مرة
//     db.get("SELECT roles FROM original_roles WHERE userId = ?", [member.id], async (err, row) => {
//       if (!row) {
//         const roles = member.roles.cache.map(r => r.id).filter(r => r !== message.guild.id); 
//         db.run("INSERT INTO original_roles (userId, roles) VALUES (?, ?)", [member.id, JSON.stringify(roles)]);
//         await member.roles.set([]); // نشيل كل الرتب
//       }
//     });

//     // نجيب بيانات العضو من DB
//     db.get("SELECT * FROM levels WHERE userId = ?", [member.id], async (err, row) => {
//       if (err) return console.error(err);

//       let xp = row ? row.xp : 0;
//       let level = row ? row.level : 0;

//       xp += XP_PER_MSG;
//       const newLevel = Math.floor(xp / XP_PER_LEVEL);

//       // أول رسالة = أول رول
//       if (level === 0 && !member.roles.cache.has(levelRewards[1])) {
//         await member.roles.add(levelRewards[1]);
//         message.channel.send(`${member} خد أول رول 🎉`);
//       }

//       if (newLevel > level) {
//         level = newLevel;
//         if (levelRewards[level]) {
//           await member.roles.add(levelRewards[level]);
//           message.channel.send(`${member} وصل لفل ${level} وخد رول جديد! 🎉`);
//         }
//       }

//       db.run(
//         "INSERT OR REPLACE INTO levels (userId, xp, level) VALUES (?, ?, ?)",
//         [member.id, xp, level]
//       );
//     });
//   } 
//   // 📌 لو كتب في روم عادي
//   else {
//     db.get("SELECT roles FROM original_roles WHERE userId = ?", [member.id], async (err, row) => {
//       if (row) {
//         const oldRoles = JSON.parse(row.roles);
//         await member.roles.set(oldRoles);
//         db.run("DELETE FROM original_roles WHERE userId = ?", [member.id]);
//         message.channel.send(`${member} رجع لرولاته الأصلية ✅`);
//       }
//     });
//   }
// });

// client.login(TOKEN);





// const { Client, GatewayIntentBits, Partials } = require("discord.js");
// const sqlite3 = require("sqlite3").verbose();

// // ====== إعداد البوت ======
// const client = new Client({
//   intents: [
//     GatewayIntentBits.Guilds,
//     GatewayIntentBits.GuildMembers,
//     GatewayIntentBits.GuildMessages,
//     GatewayIntentBits.MessageContent,
//   ],
//   partials: [Partials.Message, Partials.Channel],
// });

// const TOKEN = "MTQxMTk3MTMzNDIzMzEyODk2MA.Ggb-XZ.5tKRrwlDYzkamSIBdZaraMhni9M4ZiPtk_9X1E";
// const CHAT_EVENT = "1411795318374400211"; // روم الإيفنت

// // ====== نظام الليفل ======
// const levelRewards = {
//   1: "1411807245905432666",
//   5: "1411807521118752808",
//   8: "1411808892966539415",
//   12: "1411810432792133642",
//   16: "1411811774100930742",
//   20: "1411812764795670659",
//   24: "1411816239306772490",
//   28: "1411816937175908494",
// };

// const XP_PER_MSG = 100;
// const XP_PER_LEVEL = 100;

// // ====== قاعدة البيانات ======
// const db = new sqlite3.Database("./eventLevels.db", (err) => {
//   if (err) console.error("DB Error:", err.message);
//   else console.log("Database connected ✅");
// });

// db.run(`
//   CREATE TABLE IF NOT EXISTS levels (
//     userId TEXT PRIMARY KEY,
//     xp INTEGER DEFAULT 0,
//     level INTEGER DEFAULT 0
//   )
// `);

// db.run(`
//   CREATE TABLE IF NOT EXISTS original_roles (
//     userId TEXT PRIMARY KEY,
//     roles TEXT
//   )
// `);

// // ====== الكود الأساسي ======
// client.on("messageCreate", async (message) => {
//   if (message.author.bot) return;

//   const member = await message.guild.members.fetch(message.author.id);

//   // 📌 لو كتب في روم الإيفنت
//   if (message.channel.id === CHAT_EVENT) {
//     db.get("SELECT roles FROM original_roles WHERE userId = ?", [member.id], async (err, row) => {
//       if (!row) {
//         // حفظ الرتب الأصلية
//         const roles = member.roles.cache.map(r => r.id).filter(r => r !== message.guild.id);
//         db.run("INSERT INTO original_roles (userId, roles) VALUES (?, ?)", [member.id, JSON.stringify(roles)]);
//         await member.roles.set([]); // نشيل كل الرتب

//         // 🎯 نديله أول رول (Level 1) مباشرة
//         if (levelRewards[1]) {
//           await member.roles.add(levelRewards[1]);
//           message.channel.send(`${member} خد أول رول 🎉`);
//           db.run(
//             "INSERT OR REPLACE INTO levels (userId, xp, level) VALUES (?, ?, ?)",
//             [member.id, XP_PER_MSG, 1]
//           );
//           return; // نوقف هنا عشان ماينفذش باقي الكود مرتين
//         }
//       }
//     });

//     // نظام الليفل
//     db.get("SELECT * FROM levels WHERE userId = ?", [member.id], async (err, row) => {
//       if (err) return console.error(err);

//       let xp = row ? row.xp : 0;
//       let level = row ? row.level : 0;

//       xp += XP_PER_MSG;
//       const newLevel = Math.floor(xp / XP_PER_LEVEL);

//       if (newLevel > level) {
//         for (let lvl = level + 1; lvl <= newLevel; lvl++) {
//           if (levelRewards[lvl] && !member.roles.cache.has(levelRewards[lvl])) {
//             await member.roles.add(levelRewards[lvl]);
//             message.channel.send(`${member} وصل لفل ${lvl} وخد رول جديد 🎉`);
//           }
//         }
//         level = newLevel;
//       }

//       db.run(
//         "INSERT OR REPLACE INTO levels (userId, xp, level) VALUES (?, ?, ?)",
//         [member.id, xp, level]
//       );
//     });
//   } 
//   // 📌 لو كتب في روم عادي
//   else {
//     db.get("SELECT roles FROM original_roles WHERE userId = ?", [member.id], async (err, row) => {
//       if (row) {
//         const oldRoles = JSON.parse(row.roles);
//         await member.roles.set(oldRoles);
//         db.run("DELETE FROM original_roles WHERE userId = ?", [member.id]);
//         message.channel.send(`${member} رجع لرولاته الأصلية ✅`);
//       }
//     });
//   }
// });

// client.login(TOKEN);



// const { Client, GatewayIntentBits, Partials } = require("discord.js");
// const sqlite3 = require("sqlite3").verbose();

// // ====== إعداد البوت ======
// const client = new Client({
//   intents: [
//     GatewayIntentBits.Guilds,
//     GatewayIntentBits.GuildMembers,
//     GatewayIntentBits.GuildMessages,
//     GatewayIntentBits.MessageContent,
//   ],
//   partials: [Partials.Message, Partials.Channel],
// });

// const TOKEN = "MTQxMTk3MTMzNDIzMzEyODk2MA.Ggb-XZ.5tKRrwlDYzkamSIBdZaraMhni9M4ZiPtk_9X1E";
// const CHAT_EVENT = "1411795318374400211"; // روم الإيفنت

// // ====== نظام الليفل ======
// const levelRewards = {
//   1: "1411807245905432666",
//   5: "1411807521118752808",
//   8: "1411808892966539415",
//   12: "1411810432792133642",
//   16: "1411811774100930742",
//   20: "1411812764795670659",
//   24: "1411816239306772490",
//   28: "1411816937175908494",
// };

// const XP_PER_MSG = 100;
// const XP_PER_LEVEL = 100;

// // ====== قاعدة البيانات ======
// const db = new sqlite3.Database("./eventLevels.db", (err) => {
//   if (err) console.error("DB Error:", err.message);
//   else console.log("Database connected ✅");
// });

// db.run(`
//   CREATE TABLE IF NOT EXISTS levels (
//     userId TEXT PRIMARY KEY,
//     xp INTEGER DEFAULT 0,
//     level INTEGER DEFAULT 0
//   )
// `);

// db.run(`
//   CREATE TABLE IF NOT EXISTS original_roles (
//     userId TEXT PRIMARY KEY,
//     roles TEXT
//   )
// `);

// // ====== الكود الأساسي ======
// client.on("messageCreate", async (message) => {
//   if (message.author.bot) return;

//   const member = await message.guild.members.fetch(message.author.id);

//   // 📌 لو كتب في روم الإيفنت
//   if (message.channel.id === CHAT_EVENT) {
//     db.get("SELECT roles FROM original_roles WHERE userId = ?", [member.id], async (err, row) => {
//       if (!row) {
//         // حفظ الرتب الأصلية
//         const roles = member.roles.cache
//           .filter(r => r.id !== message.guild.id) // استبعاد @everyone
//           .map(r => r.id);
//         db.run("INSERT OR REPLACE INTO original_roles (userId, roles) VALUES (?, ?)", [member.id, JSON.stringify(roles)]);

//         // نشيل الرتب اللي البوت يقدر يشيلها فقط
//         const rolesToRemove = member.roles.cache
//           .filter(r => r.id !== message.guild.id && r.editable)
//           .map(r => r.id);
//         if (rolesToRemove.length > 0) {
//           await member.roles.remove(rolesToRemove).catch(() => {});
//         }

//         // 🎯 نديله أول رول (Level 1) مباشرة
//         if (levelRewards[1]) {
//           await member.roles.add(levelRewards[1]).catch(() => {});
//           message.channel.send(`${member} خد أول رول 🎉`);
//           db.run(
//             "INSERT OR REPLACE INTO levels (userId, xp, level) VALUES (?, ?, ?)",
//             [member.id, XP_PER_MSG, 1]
//           );
//           return;
//         }
//       }
//     });

//     // نظام الليفل
//     db.get("SELECT * FROM levels WHERE userId = ?", [member.id], async (err, row) => {
//       if (err) return console.error(err);

//       let xp = row ? row.xp : 0;
//       let level = row ? row.level : 0;

//       xp += XP_PER_MSG;
//       const newLevel = Math.floor(xp / XP_PER_LEVEL);

//       if (newLevel > level) {
//         for (let lvl = level + 1; lvl <= newLevel; lvl++) {
//           if (levelRewards[lvl] && !member.roles.cache.has(levelRewards[lvl])) {
//             await member.roles.add(levelRewards[lvl]).catch(() => {});
//             message.channel.send(`${member} وصل لفل ${lvl} وخد رول جديد 🎉`);
//           }
//         }
//         level = newLevel;
//       }

//       db.run(
//         "INSERT OR REPLACE INTO levels (userId, xp, level) VALUES (?, ?, ?)",
//         [member.id, xp, level]
//       );
//     });
//   } 
//   // 📌 لو كتب في روم عادي
// // 📌 لو كتب في روم عادي
// else {
//   db.get("SELECT roles FROM original_roles WHERE userId = ?", [member.id], async (err, row) => {
//     if (row) {
//       const oldRoles = JSON.parse(row.roles);
//       await member.roles.set(oldRoles).catch(() => {});
//       message.channel.send(`${member} رجع لرولاته الأصلية ✅`);
//       // ❌ متحذفش السطر بتاع DELETE
//       // db.run("DELETE FROM original_roles WHERE userId = ?", [member.id]);
//     }

//     });
//   }
// });

// client.login(TOKEN);




// const { Client, GatewayIntentBits, Partials } = require("discord.js");
// const sqlite3 = require("sqlite3").verbose();

// // ================= إعداد البوت =================
// const client = new Client({
//   intents: [
//     GatewayIntentBits.Guilds,
//     GatewayIntentBits.GuildMembers,
//     GatewayIntentBits.GuildMessages,
//     GatewayIntentBits.MessageContent,
//   ],
//   partials: [Partials.Message, Partials.Channel],
// });

// const TOKEN = "MTQxMTk3MTMzNDIzMzEyODk2MA.Ggb-XZ.5tKRrwlDYzkamSIBdZaraMhni9M4ZiPtk_9X1E"; 
// const CHAT_EVENT = "1411795318374400211"; // روم الإيفنت

// // ================= نظام الليفل =================
// const levelRewards = {
//   1: "1411807245905432666",
//   5: "1411807521118752808",
//   8: "1411808892966539415",
//   12: "1411810432792133642",
//   16: "1411811774100930742",
//   20: "1411812764795670659",
//   24: "1411816239306772490",
//   28: "1411816937175908494",
// };

// const XP_PER_MSG = 100;   // كل رسالة = 100 إكس بي
// const XP_PER_LEVEL = 100; // كل 100 إكس بي = ليفل جديد

// // ================= قاعدة البيانات =================
// const db = new sqlite3.Database("./eventLevels.db", (err) => {
//   if (err) console.error("❌ DB Error:", err.message);
//   else console.log("✅ Database connected");
// });

// db.run(`
//   CREATE TABLE IF NOT EXISTS levels (
//     userId TEXT PRIMARY KEY,
//     xp INTEGER DEFAULT 0,
//     level INTEGER DEFAULT 0
//   )
// `);

// db.run(`
//   CREATE TABLE IF NOT EXISTS original_roles (
//     userId TEXT PRIMARY KEY,
//     roles TEXT,
//     eventRoles TEXT DEFAULT '[]'
//   )
// `);

// // ================= دوال مساعدة =================
// function getUserLevels(userId) {
//   return new Promise((resolve, reject) => {
//     db.get("SELECT * FROM levels WHERE userId = ?", [userId], (err, row) => {
//       if (err) reject(err);
//       else resolve(row);
//     });
//   });
// }

// function saveUserLevels(userId, xp, level) {
//   return new Promise((resolve, reject) => {
//     db.run("INSERT OR REPLACE INTO levels (userId, xp, level) VALUES (?, ?, ?)", [userId, xp, level], (err) => {
//       if (err) reject(err);
//       else resolve();
//     });
//   });
// }

// function getOriginalRoles(userId) {
//   return new Promise((resolve, reject) => {
//     db.get("SELECT roles, eventRoles FROM original_roles WHERE userId = ?", [userId], (err, row) => {
//       if (err) reject(err);
//       else resolve(row ? { roles: JSON.parse(row.roles), eventRoles: JSON.parse(row.eventRoles) } : null);
//     });
//   });
// }

// function saveOriginalRoles(userId, roles, eventRoles) {
//   return new Promise((resolve, reject) => {
//     db.run("INSERT OR REPLACE INTO original_roles (userId, roles, eventRoles) VALUES (?, ?, ?)", 
//            [userId, JSON.stringify(roles), JSON.stringify(eventRoles || [])], (err) => {
//       if(err) reject(err); else resolve();
//     });
//   });
// }

// function updateEventRoles(userId, eventRoles) {
//   return new Promise((resolve, reject) => {
//     db.run("UPDATE original_roles SET eventRoles=? WHERE userId=?", [JSON.stringify(eventRoles), userId], (err)=>{
//       if(err) reject(err); else resolve();
//     });
//   });
// }

// // ================= الكود الأساسي =================
// client.on("messageCreate", async (message) => {
//   if (message.author.bot) return;

//   const member = await message.guild.members.fetch(message.author.id);

//   try {
//     if (message.channel.id === CHAT_EVENT) {
//       // 🔹 جلب بيانات الشخص
//       let data = await getOriginalRoles(member.id);

//       // أول مرة يدخل الإيفنت
//       if (!data) {
//         const roles = member.roles.cache.filter(r => r.id !== message.guild.id).map(r => r.id);
//         await saveOriginalRoles(member.id, roles, []);
//       } else if (data.eventRoles.length > 0) {
//         // ⚡ شيل الرتب الأساسية أولاً
//         const rolesToRemove = member.roles.cache
//           .filter(r => r.id !== message.guild.id && r.editable)
//           .map(r => r.id);

//         if (rolesToRemove.length > 0) {
//           await member.roles.remove(rolesToRemove).catch(() => {});
//         }

//         // 🔹 رجع رتب الإيفنت المحفوظة
//         await member.roles.add(data.eventRoles).catch(()=>{});
//       }

//       // 🔹 نظام الليفل
//       let userLevel = await getUserLevels(member.id);
//       let xp = userLevel ? userLevel.xp + XP_PER_MSG : XP_PER_MSG;
//       let level = userLevel ? userLevel.level : 0;
//       const newLevel = Math.floor(xp / XP_PER_LEVEL);

//       // أول مرة ياخد رول Level 1
//       if (!userLevel && levelRewards[1]) {
//         await member.roles.add(levelRewards[1]).catch(() => {});
//         message.channel.send(`${member} خد أول رول 🎉`);
//         level = 1;
//       }

//       // إضافة رولات الليفل الجديد لو وصل
//       if (newLevel > level) {
//         for (let lvl = level + 1; lvl <= newLevel; lvl++) {
//           if (levelRewards[lvl] && !member.roles.cache.has(levelRewards[lvl])) {
//             await member.roles.add(levelRewards[lvl]).catch(() => {});
//             message.channel.send(`${member} وصل لفل ${lvl} وخد رول جديد 🎉`);
//           }
//         }
//         level = newLevel;
//       }

//       await saveUserLevels(member.id, xp, level);

//       // 🔹 حفظ رتب الإيفنت الحالية
//       const currentRoles = member.roles.cache.map(r => r.id);
//       await updateEventRoles(member.id, currentRoles);

//     } else {
//       // لو كتب في روم عادي نرجعله الرتب الأصلية
//       const data = await getOriginalRoles(member.id);
//       if (data && data.roles.length > 0) {
//         await member.roles.set(data.roles).catch(() => {});
//         // message.channel.send(`${member} رجع لرولاته الأصلية ✅`);
//       }
//     }
//   } catch (err) {
//     console.error("Error:", err);
//   }
// });

// client.login(TOKEN);




const { Client, GatewayIntentBits, Partials } = require("discord.js");
const sqlite3 = require("sqlite3").verbose();

// ================= إعداد البوت =================
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Message, Partials.Channel],
});

const TOKEN = "MTQxMTk3MTMzNDIzMzEyODk2MA.Ggb-XZ.5tKRrwlDYzkamSIBdZaraMhni9M4ZiPtk_9X1E"; 
const CHAT_EVENT = "1411795318374400211"; // روم الإيفنت

// ================= نظام الليفل =================
const levelRewards = {
  1: "1411807245905432666",
  5: "1411807521118752808",
  8: "1411808892966539415",
  12: "1411810432792133642",
  16: "1411811774100930742",
  20: "1411812764795670659",
  24: "1411816239306772490",
  28: "1411816937175908494",
};

const XP_PER_MSG = 2;   // كل رسالة = 100 إكس بي
const XP_PER_LEVEL = 150; // كل 100 إكس بي = ليفل جديد

// ================= قاعدة البيانات =================
const db = new sqlite3.Database("./eventLevels.db", (err) => {
  if (err) console.error("❌ DB Error:", err.message);
  else console.log("✅ Database connected");
});

db.run(`
  CREATE TABLE IF NOT EXISTS levels (
    userId TEXT PRIMARY KEY,
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 0
  )
`);

db.run(`
  CREATE TABLE IF NOT EXISTS original_roles (
    userId TEXT PRIMARY KEY,
    roles TEXT,
    eventRoles TEXT DEFAULT '[]'
  )
`);

// ================= دوال مساعدة =================
function getUserLevels(userId) {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM levels WHERE userId = ?", [userId], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function saveUserLevels(userId, xp, level) {
  return new Promise((resolve, reject) => {
    db.run("INSERT OR REPLACE INTO levels (userId, xp, level) VALUES (?, ?, ?)", [userId, xp, level], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

function getOriginalRoles(userId) {
  return new Promise((resolve, reject) => {
    db.get("SELECT roles, eventRoles FROM original_roles WHERE userId = ?", [userId], (err, row) => {
      if (err) reject(err);
      else resolve(row ? { roles: JSON.parse(row.roles), eventRoles: JSON.parse(row.eventRoles) } : null);
    });
  });
}

function saveOriginalRoles(userId, roles, eventRoles) {
  return new Promise((resolve, reject) => {
    db.run("INSERT OR REPLACE INTO original_roles (userId, roles, eventRoles) VALUES (?, ?, ?)", 
           [userId, JSON.stringify(roles), JSON.stringify(eventRoles || [])], (err) => {
      if(err) reject(err); else resolve();
    });
  });
}

function updateEventRoles(userId, eventRoles) {
  return new Promise((resolve, reject) => {
    db.run("UPDATE original_roles SET eventRoles=? WHERE userId=?", [JSON.stringify(eventRoles), userId], (err)=>{
      if(err) reject(err); else resolve();
    });
  });
}

// ================= الكود الأساسي =================
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  const member = await message.guild.members.fetch(message.author.id);

  try {
    if (message.channel.id === CHAT_EVENT) {
      // 🔹 جلب بيانات الشخص
      let data = await getOriginalRoles(member.id);

      // أول مرة يدخل الإيفنت
      if (!data) {
        const roles = member.roles.cache.filter(r => r.id !== message.guild.id).map(r => r.id);
        await saveOriginalRoles(member.id, roles, []);
        data = { roles, eventRoles: [] };
      }

      const eventRoles = data.eventRoles;

      // ⚡ شيل كل الرتب القديمة غير رتب الإيفنت
      const rolesToRemove = member.roles.cache
        .filter(r => r.id !== message.guild.id && r.editable && !eventRoles.includes(r.id))
        .map(r => r.id);

      if (rolesToRemove.length > 0) {
        await member.roles.remove(rolesToRemove).catch(() => {});
      }

      // 🔹 اضف رتب الإيفنت
      if (eventRoles.length > 0) {
        await member.roles.add(eventRoles).catch(() => {});
      }

      // 🔹 نظام الليفل
      let userLevel = await getUserLevels(member.id);
      let xp = userLevel ? userLevel.xp + XP_PER_MSG : XP_PER_MSG;
      let level = userLevel ? userLevel.level : 0;
      const newLevel = Math.floor(xp / XP_PER_LEVEL);

      // أول مرة ياخد رول Level 1
      if (!userLevel && levelRewards[1]) {
        await member.roles.add(levelRewards[1]).catch(() => {});
        message.channel.send(`${member} خد أول رول 🎉`);
        level = 1;
      }

      // إضافة رولات الليفل الجديد لو وصل
      if (newLevel > level) {
        for (let lvl = level + 1; lvl <= newLevel; lvl++) {
          if (levelRewards[lvl] && !member.roles.cache.has(levelRewards[lvl])) {
            await member.roles.add(levelRewards[lvl]).catch(() => {});
            message.channel.send(`${member} وصل لفل ${lvl} وخد رول جديد 🎉`);
          }
        }
        level = newLevel;
      }

      await saveUserLevels(member.id, xp, level);

      // 🔹 حفظ رتب الإيفنت الحالية
      const currentRoles = member.roles.cache.map(r => r.id);
      await updateEventRoles(member.id, currentRoles);

    } else {
      // لو كتب في روم عادي نرجعله الرتب الأصلية
      const data = await getOriginalRoles(member.id);
      if (data && data.roles.length > 0) {
        await member.roles.set(data.roles).catch(() => {});
      }
    }
  } catch (err) {
    console.error("Error:", err);
  }
});



client.login(TOKEN);

