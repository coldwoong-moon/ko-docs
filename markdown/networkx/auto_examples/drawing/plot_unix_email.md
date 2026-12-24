<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_unix_email.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Unix 이메일

unix 메일함에서 다중 간선과 자기 루프를 허용하는 유향 그래프를 만듭니다. 노드는 이메일 주소이고, 링크는 보낸 사람에서 받는 사람으로 향합니다. 간선 데이터는 이메일 메시지 데이터를 모두 담은 Python email.Message 객체입니다.

이 예제는 임의의 Python 객체(이 경우 이메일 메시지의 리스트)를 간선 데이터로 담을 수 있는 `DiGraph`의 강력함을 보여 줍니다.

“unix_email.mbox”라는 예제 unix 이메일 메일함은 다음에서 찾을 수 있습니다.

- <https://github.com/networkx/networkx/blob/main/examples/drawing/unix_email.mbox>

![plot unix email](../../../../networkx/_images/sphx_glr_plot_unix_email_001.png.webp)

```text
From: alice@edu To: bob@gov Subject: NetworkX
From: bob@gov To: alice@edu Subject: Re: NetworkX
From: bob@gov To: ted@com Subject: Re: Graph package in Python?
From: ted@com To: bob@gov Subject: Graph package in Python?
From: ted@com To: bob@gov Subject: get together for lunch to discuss Networks?
From: ted@com To: carol@gov Subject: get together for lunch to discuss Networks?
From: ted@com To: alice@edu Subject: get together for lunch to discuss Networks?
```

```Python
from email.utils import getaddresses, parseaddr
import mailbox

import matplotlib.pyplot as plt
import networkx as nx

# unix mailbox recipe
# see https://docs.python.org/3/library/mailbox.html

def mbox_graph():
    mbox = mailbox.mbox("unix_email.mbox")  # parse unix mailbox

    G = nx.MultiDiGraph()  # create empty graph

    # parse each messages and build graph
    for msg in mbox:  # msg is python email.Message.Message object
        (source_name, source_addr) = parseaddr(msg["From"])  # sender
        # get all recipients
        # see https://docs.python.org/3/library/email.html
        tos = msg.get_all("to", [])
        ccs = msg.get_all("cc", [])
        resent_tos = msg.get_all("resent-to", [])
        resent_ccs = msg.get_all("resent-cc", [])
        all_recipients = getaddresses(tos + ccs + resent_tos + resent_ccs)
        # now add the edges for this mail message
        for target_name, target_addr in all_recipients:
            G.add_edge(source_addr, target_addr, message=msg)

    return G

G = mbox_graph()

# print edges with message subject
for u, v, d in G.edges(data=True):
    print(f"From: {u} To: {v} Subject: {d['message']['Subject']}")

pos = nx.spring_layout(G, iterations=10, seed=227)
nx.draw(G, pos, node_size=0, alpha=0.4, edge_color="r", font_size=16, with_labels=True)
ax = plt.gca()
ax.margins(0.08)
plt.show()
```
