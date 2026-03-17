

/**
* SVEIKOS GYVENSENOS IR EKOLOGIJOS PROGRAMĖLĖ (ECO-TRACKER)
* Versija: 1.0
* Kalba: Lietuvių
*/

const LEVELS_THRESHOLD = [0, 100, 300, 600, 1000, 2000]; 
const WATER_DAILY_GOAL = 8; 

class EcoApp {
   constructor() {
       this.currentUser = null;
       this.allUsers = JSON.parse(localStorage.getItem('ecoUsers')) || [];
       this.dailyTasks = [
           { id: 1, text: "Išgerti 6+ stiklines vandens", points: 10, category: 'health' },
           { id: 2, text: "Nueiti 5000 žingsnių", points: 15, category: 'health' },
           { id: 3, text: "Nenaudoti plastiko (maišelių/buteliukų)", points: 20, category: 'eco' },
           { id: 4, text: "Rūšiuoti visas šiandienos šiukšles", points: 15, category: 'eco' },
           { id: 5, text: "Išjungti nenaudojamus prietaisus", points: 10, category: 'eco' }
       ];
       this.init();
   }
   init() {
       const savedUser = sessionStorage.getItem('activeUser');
       if (savedUser) {
           this.currentUser = JSON.parse(savedUser);
           this.checkDayReset();
           this.updateUI();
       }
       this.renderLeaderboard();
       this.updateEcoStatus();
   }

   register(nickname, email) {
       if (nickname.length < 3) return alert("Slapyvardis per trumpas!");
       if (!email.includes('@')) return alert("Neteisingas el. pašto formatas!");
       const exists = this.allUsers.find(u => u.nickname === nickname);
       if (exists) return alert("Šis slapyvardis jau užimtas!");
       const newUser = {
           nickname: nickname,
           email: email,
           points: 0,
           level: 1,
           completedTasksCount: 0,
           waterToday: 0,
           waterHistory: [],
           achievements: [],
           lastLogin: new Date().toDateString(),
           completedDailyIds: []
       };
       this.allUsers.push(newUser);
       this.saveData();
       this.login(nickname);
   }
   login(nickname) {
       const user = this.allUsers.find(u => u.nickname === nickname);
       if (user) {
           this.currentUser = user;
           sessionStorage.setItem('activeUser', JSON.stringify(user));
           this.updateUI();
           alert(Sveikas sugrįžęs, ${nickname}!);
       }
   }

   completeTask(taskId) {
       if (this.currentUser.completedDailyIds.includes(taskId)) return;
       const task = this.dailyTasks.find(t => t.id === taskId);
       this.currentUser.points += task.points;
       this.currentUser.completedDailyIds.push(taskId);
       this.currentUser.completedTasksCount++;
       this.checkLevelUp();
       this.checkAchievements();
       this.saveData();
       this.updateUI();
       this.showMotivation(Šaunu! Gavai ${task.points} taškų.);
   }

   addWater() {
       this.currentUser.waterToday++;
       this.currentUser.points += 2; 
       if (this.currentUser.waterToday === WATER_DAILY_GOAL) {
           this.currentUser.points += 20; 
           this.showMotivation("Dienos vandens tikslas pasiektas! +20 taškų");
       }
       this.checkLevelUp();
       this.saveData();
       this.updateUI();
   }

   addBonusActivity(type) {
       const bonuses = {
           'bike': { p: 30, text: "Važiavimas dviračiu" },
           'cleanup': { p: 50, text: "Šiukšlių rinkimas" },
           'plant': { p: 40, text: "Augalo sodinimas" }
       };

if (bonuses[type]) {
           this.currentUser.points += bonuses[type].p;
           this.saveData();
           this.updateUI();
           this.showMotivation(Bonus: ${bonuses[type].text}! +${bonuses[type].p} taškų.);
       }
   }

   checkLevelUp() {
       let newLevel = 1;
       LEVELS_THRESHOLD.forEach((pts, index) => {
           if (this.currentUser.points >= pts) {
               newLevel = index + 1;
           }
       });
       if (newLevel > this.currentUser.level) {
           this.currentUser.level = newLevel;
           alert(VALIO! Pasiektas ${newLevel} lygis!);
       }
   }

   checkAchievements() {
       const ach = this.currentUser.achievements;
       if (this.currentUser.completedTasksCount >= 10 && !ach.includes('Aktyvus dalyvis')) {
           ach.push('Aktyvus dalyvis');
           this.showMotivation("Apdovanojimas: Aktyvus dalyvis!");
       }
       if (this.currentUser.points >= 500 && !ach.includes('Ekologijos herojus')) {
           ach.push('Ekologijos herojus');
       }
   }

   renderLeaderboard() {
       const sorted = [...this.allUsers].sort((a, b) => b.points - a.points);
       console.log("Reitingų lentelė:", sorted.map(u => ${u.nickname}: ${u.points} taškų (Lvl ${u.level})));
        document.getElementById('leaderboard').innerHTML = ...
   }

   updateEcoStatus() {
       const statuses = ["Gera", "Vidutinė", "Padidėjusi tarša"];
       const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
       const tip = randomStatus === "Gera" ? "Puikus metas pasivaikščioti!" : "Venkite pagrindinių gatvių.";
       console.log(Oro kokybė: ${randomStatus}. Patarimas: ${tip});
   }

   checkDayReset() {
       const today = new Date().toDateString();
       if (this.currentUser.lastLogin !== today) {
           this.currentUser.waterHistory.push({ date: this.currentUser.lastLogin, amount: this.currentUser.waterToday });

           this.currentUser.waterToday = 0;
           this.currentUser.completedDailyIds = [];
           this.currentUser.lastLogin = today;
           this.saveData();
           console.log("Nauja diena! Užduotys atnaujintos.");
       }
   }

   saveData() {
       const index = this.allUsers.findIndex(u => u.nickname === this.currentUser.nickname);
       if (index !== -1) this.allUsers[index] = this.currentUser;
       localStorage.setItem('ecoUsers', JSON.stringify(this.allUsers));
       sessionStorage.setItem('activeUser', JSON.stringify(this.currentUser));
   }
   updateUI() {
       if (!this.currentUser) return;

       try {
           document.getElementById('user-name').innerText = this.currentUser.nickname;
           document.getElementById('user-points').innerText = this.currentUser.points;
           document.getElementById('user-level').innerText = this.currentUser.level;
           document.getElementById('water-count').innerText = this.currentUser.waterToday;

           const progress = (this.currentUser.waterToday / WATER_DAILY_GOAL) * 100;
           document.getElementById('water-bar').style.width = ${Math.min(progress, 100)}%;
       } catch (e) {
           console.log("UI elementai dar nesukurti, bet duomenys paruošti.");
       }
   }
   showMotivation(msg) {
       console.log(%c MOTYVACIJA: ${msg}, "color: green; font-weight: bold;");
   }
}

const app = new EcoApp();

window.registerUser = () => {
   const nick = document.getElementById('reg-nick').value;
   const email = document.getElementById('reg-email').value;
   app.register(nick, email);
};
window.drinkWater = () => app.addWater();
window.completeTask = (id) => app.completeTask(id);s