<!-- 원문: https://networkx.org/documentation/stable/auto_examples/basic/plot_read_write.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 그래프 읽고 쓰기

그래프 읽고 쓰기

```Python
import io
import matplotlib.pyplot as plt
import networkx as nx

G = nx.grid_2d_graph(5, 5)  # 5x5 grid

# Use BytesIO as a virtual file handle.
# Replace with: `with open(<filename>, "wb") as fh:` to save to disk
fh = io.BytesIO()
# write edgelist to file
nx.write_edgelist(G, path=fh, delimiter=":")
# View file contents
print(fh.getvalue().decode())
# read edgelist from file
fh.seek(0)
```

```text
(0, 0):(1, 0):{}
(0, 0):(0, 1):{}
(0, 1):(1, 1):{}
(0, 1):(0, 2):{}
(0, 2):(1, 2):{}
(0, 2):(0, 3):{}
(0, 3):(1, 3):{}
(0, 3):(0, 4):{}
(0, 4):(1, 4):{}
(1, 0):(2, 0):{}
(1, 0):(1, 1):{}
(1, 1):(2, 1):{}
(1, 1):(1, 2):{}
(1, 2):(2, 2):{}
(1, 2):(1, 3):{}
(1, 3):(2, 3):{}
(1, 3):(1, 4):{}
(1, 4):(2, 4):{}
(2, 0):(3, 0):{}
(2, 0):(2, 1):{}
(2, 1):(3, 1):{}
(2, 1):(2, 2):{}
(2, 2):(3, 2):{}
(2, 2):(2, 3):{}
(2, 3):(3, 3):{}
(2, 3):(2, 4):{}
(2, 4):(3, 4):{}
(3, 0):(4, 0):{}
(3, 0):(3, 1):{}
(3, 1):(4, 1):{}
(3, 1):(3, 2):{}
(3, 2):(4, 2):{}
(3, 2):(3, 3):{}
(3, 3):(4, 3):{}
(3, 3):(3, 4):{}
(3, 4):(4, 4):{}
(4, 0):(4, 1):{}
(4, 1):(4, 2):{}
(4, 2):(4, 3):{}
(4, 3):(4, 4):{}

0
```

원래 그래프 `G`의 노드가 튜플이었다는 점에 유의하세요. 원래 노드의 형을 복원하려면 `nodetype` 키워드 인수를 사용해 파일에서 읽은 데이터를 올바르게 해석해야 합니다.

```Python
H = nx.read_edgelist(
    path=fh,
    # Convert from a string back to a tuple-of-int
    nodetype=lambda s: tuple(int(v) for v in s[1:-1].split(",")),
    delimiter=":",
)

nx.draw(H, pos={n: n for n in H})
plt.show()
```

![plot read write](../../../../networkx/_images/sphx_glr_plot_read_write_001.png)
