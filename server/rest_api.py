from bottle import Bottle, route, run, request, response
import logging, json
logging.basicConfig(level=logging.DEBUG)

from collections import defaultdict

app = Bottle()

calendars = defaultdict(list)

class CalendarAPI:
    def __init__(self, db):
        self.db = db
        self.app = Bottle()

        self.app.get('/<cid>/<version:int>')(self.require_api_key(self.fetch))
        self.app.post("/<cid>/<version:int>")(self.require_api_key(self.push))
    

    def fetch(self, cid, version):
        response.set_header('Access-Control-Allow-Origin', '*')
        user = request.user

        delta = calendars[cid]
        return json.dumps({"version": len(delta), "deta":delta[version:]})


    def push(self, cid, version):
        response.set_header('Access-Control-Allow-Origin', '*')
        user = request.user
        
        delta = request.body.read()
        orig = calendars[cid]

        print(delta)

        calendars[cid].append(delta)
        return delta


    def require_api_key(self, func):
        def wrapper(*args, **kwargs):
            auth = request.headers.get("Authorization")
            if not auth or not auth.startswith("ApiKey "):
                response.status = 401
                return {"error", "Missing or invalid API key"}
            
            key = auth.split(" ", 1)[1]

            user = self.db.query_user_by_api_key(key)

            if not user:
                response.code = 401
                return {"error", "API key missmatch"}
            
            request.user = user
            return func(*args, **kwargs)
        return wrapper


if __name__ == "__main__":
    app.run(host='localhost', port=5000)








"""
from flask import Flask, request
import logging, sys

from flask_cors import CORS
app = Flask(__name__)
CORS(app)


@app.route("/<cid>/<int:version>",  methods=['GET'])
def fetch(cid, version):
    delta = calendars[cid]
    return {"version": len(delta), "deta":delta[version:]}

@app.route("/<cid>/<int:version>",  methods=['POST'])
def push(cid, version):
    delta = request.data
    orig = calendars[cid]

    app.logger.info(delta, file=sys.stdout)

    calendars[cid].append(delta)
    return ""
    #return "Hello, World!"

"""