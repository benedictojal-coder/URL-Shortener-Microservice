var express = require('express');
var app = express();

var cors = require('cors');
app.use(cors({ optionsSuccessStatus: 200 }));

app.use(express.static('public'));

var bodyParser = require('body-parser');
var dns = require('dns');
var urlModule = require('url');
app.use(bodyParser.urlencoded({ extended: false }));

app.get("/", function (req, res) {
  res.sendFile(__dirname + '/views/index.html');
});

app.get("/api/hello", function (req, res) {
  res.json({ greeting: 'hello API' });
});

let urlDatabase = [];
let urlId = 1;

app.post('/api/shorturl', (req, res) => {
  let original_url = req.body.url;

  let hostname;
  try {
    hostname = new URL(original_url).hostname;
  } catch {
    return res.json({ error: 'invalid url' });
  }

  dns.lookup(hostname, (err) => {
    if (err) return res.json({ error: 'invalid url' });

    const short_url = urlId++;
    urlDatabase.push({ original_url, short_url });

    res.json({ original_url, short_url });
  });
});

app.get('/api/shorturl/:short_url', (req, res) => {
  const short_url = parseInt(req.params.short_url);
  const entry = urlDatabase.find(u => u.short_url === short_url);

  if (entry) {
    res.redirect(entry.original_url);
  } else {
    res.json({ error: 'No short URL found for the given input' });
  }
});

var listener = app.listen(process.env.PORT || 3000, function () {
  console.log('Your app is listening on port ' + listener.address().port);
});

