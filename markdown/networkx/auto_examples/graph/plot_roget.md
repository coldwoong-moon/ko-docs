<!-- 원문: https://networkx.org/documentation/stable/auto_examples/graph/plot_roget.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Roget

로제 유의어 사전(Roget’s Thesaurus) 1879년판에 정의된 1022개의 범주와 5075개의 상호 참조로 유향 그래프를 만듭니다. 이 예제는 다음 문헌의 1.2절에 설명되어 있습니다.

> Donald E. Knuth, “The Stanford GraphBase: A Platform for Combinatorial
> Computing”, ACM Press, New York, 1993.
> <http://www-cs-faculty.stanford.edu/~knuth/sgb.html>

5075개의 상호 참조 중 하나는 자기 루프이지만, 표준 networkx `DiGraph` 클래스가 자기 루프를 허용하므로 여기서 만든 그래프에 포함되어 있다는 점에 유의하세요. (400pungency:400 401 403 405 참고).

데이터 파일은 다음에서 찾을 수 있습니다.

- <https://github.com/networkx/networkx/blob/main/examples/graph/roget_dat.txt.gz>

![plot roget](../../../../networkx/_images/sphx_glr_plot_roget_001.png.webp)

```text
skipping self loop 400 400
Loaded roget_dat.txt containing 1022 categories.
DiGraph with 1022 nodes and 5075 edges
21 connected components
```

```Python
import gzip
import re
import sys

import matplotlib.pyplot as plt
import networkx as nx

def roget_graph():
    """Return the thesaurus graph from the roget.dat example in
    the Stanford Graph Base.
    """
    # open file roget_dat.txt.gz
    fh = gzip.open("roget_dat.txt.gz", "r")

    G = nx.DiGraph()

    for line in fh.readlines():
        line = line.decode()
        if line.startswith("*"):  # skip comments
            continue
        if line.startswith(" "):  # this is a continuation line, append
            line = oldline + line
        if line.endswith("\\\n"):  # continuation line, buffer, goto next
            oldline = line.strip("\\\n")
            continue

        (headname, tails) = line.split(":")

        # head
        numfind = re.compile(r"^\d+")  # re to find the number of this word
        head = numfind.findall(headname)[0]  # get the number

        G.add_node(head)

        for tail in tails.split():
            if head == tail:
                print("skipping self loop", head, tail, file=sys.stderr)
            G.add_edge(head, tail)

    return G

G = roget_graph()
print("Loaded roget_dat.txt containing 1022 categories.")
print(G)
UG = G.to_undirected()
print(nx.number_connected_components(UG), "connected components")

options = {
    "node_color": "black",
    "node_size": 1,
    "edge_color": "gray",
    "linewidths": 0,
    "width": 0.1,
}
nx.draw_circular(UG, **options)
plt.show()
```
