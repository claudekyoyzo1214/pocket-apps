const fs=require("fs"),p=__dirname+"/src/";
const compose=require(p+"app.js");
fs.writeFileSync(__dirname+"/index.html",compose(fs.readFileSync(p+"style.css","utf8"),fs.readFileSync(p+"app.js","utf8"),JSON.parse(fs.readFileSync(p+"state.json","utf8"))));
