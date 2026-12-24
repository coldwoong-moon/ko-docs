<!-- 원문: https://networkx.org/documentation/stable/auto_examples/3d_drawing/plot_3d_animation_basic.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 기본 애니메이션

NetworkX는 시각화를 위한 여러 3D 레이아웃 함수를 지원합니다. 이 레이아웃은 [matplotlib.animation](https://matplotlib.org/stable/api/animation_api.html)와 결합해 3D 그래프를 시각화할 수 있습니다.

이 예제는 카메라 시점을 조금씩 옮기는 기본 애니메이션을 보여 줍니다.

```Python
import numpy as np
import networkx as nx
import matplotlib.pyplot as plt
from matplotlib import animation
```

## 플롯할 그래프를 정의합니다.

3D로 시각화할 그래프를 고릅니다. 예를 들어 플라톤 입체 중 하나를 고릅니다.

```Python
G = nx.dodecahedral_graph()
pos = nx.spectral_layout(G, dim=3)
nodes = np.array([pos[v] for v in G])
edges = np.array([(pos[u], pos[v]) for u, v in G.edges()])
```

## 회전하는 3D 그래프 애니메이션

이 예제에서 프레임 갱신은 주어진 3D 그래프의 회전뿐입니다.

```Python
def init():
    ax.clear()
    ax.scatter(*nodes.T, alpha=0.2, s=100, color="blue")
    for vizedge in edges:
        ax.plot(*vizedge.T, color="gray")
    ax.grid(False)
    ax.set_axis_off()

def _frame_update(index):
    ax.view_init(index * 0.2, index * 0.5)

fig = plt.figure()
ax = fig.add_subplot(111, projection="3d")
fig.tight_layout()

ani = animation.FuncAnimation(
    fig,
    _frame_update,
    init_func=init,
    interval=50,
    cache_frame_data=False,
    frames=100,
)

plt.show()
```

![../../../../../networkx/_images/sphx_glr_plot_3d_animation_basic_001.gif.webp](../../../../networkx/_images/sphx_glr_plot_3d_animation_basic_001.gif.webp)
