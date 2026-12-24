<!-- 원문: https://networkx.org/documentation/stable/auto_examples/external/javascript_force.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# JavaScript

JSON 형식의 그래프 데이터를 쓰고 D3 JavaScript 라이브러리를 사용해 HTML/JavaScript 그림을 만드는 예제입니다.

다음 디렉터리를 내려받아야 합니다.

- <https://github.com/networkx/networkx/tree/main/examples/external/force>

```Python
import json

import flask
import networkx as nx

G = nx.barbell_graph(6, 3)
# this d3 example uses the name attribute for the mouse-hover value,
# so add a name to each node
for n in G:
    G.nodes[n]["name"] = n
# write json formatted data
d = nx.json_graph.node_link_data(G, edges="links")  # node-link format to serialize
# write json
json.dump(d, open("force/force.json", "w"))
print("Wrote node-link JSON data to force/force.json")

# Serve the file over http to allow for cross origin requests
app = flask.Flask(__name__, static_folder="force")

@app.route("/")
def static_proxy():
    return app.send_static_file("force.html")

print("\nGo to http://localhost:8000 to see the example\n")
app.run(port=8000)
```
