import { createServer } from 'node:http'
import handle from '../api/store'
createServer((req, res) => {
  if (req.url === '/api/store') void handle(req, res)
  else {
    res.statusCode = 404
    res.end()
  }
}).listen(Number(process.env.PORT ?? 3019), '0.0.0.0')
