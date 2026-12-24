<!-- 원문: https://networkx.org/documentation/stable/auto_examples/drawing/plot_eigenvalues.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 고윳값

G{n,m} 무작위 그래프를 만들고 고윳값을 계산합니다.

![plot eigenvalues](../../../../networkx/_images/sphx_glr_plot_eigenvalues_001.png)

```text
Largest eigenvalue: (1.5924617911775893+0j)
Smallest eigenvalue: (5.13462203192646e-16+0j)
/tmp/venvs/networkx/lib/python3.13/site-packages/matplotlib/cbook.py:1811: ComplexWarning: Casting complex values to real discards the imaginary part
  return math.isfinite(val)
/tmp/venvs/networkx/lib/python3.13/site-packages/numpy/lib/_histograms_impl.py:853: ComplexWarning: Casting complex values to real discards the imaginary part
  indices = f_indices.astype(np.intp)
/tmp/venvs/networkx/lib/python3.13/site-packages/matplotlib/axes/_axes.py:7518: ComplexWarning: Casting complex values to real discards the imaginary part
  bins = np.array(bins, float)  # causes problems if float16
```

```Python
import matplotlib.pyplot as plt
import networkx as nx
import numpy as np

n = 1000  # 1000 nodes
m = 5000  # 5000 edges
G = nx.gnm_random_graph(n, m, seed=5040)  # Seed for reproducibility

L = nx.normalized_laplacian_matrix(G)
e = np.linalg.eigvals(L.toarray())
print("Largest eigenvalue:", max(e))
print("Smallest eigenvalue:", min(e))
plt.hist(e, bins=100)  # histogram with 100 bins
plt.xlim(0, 2)  # eigenvalues between 0 and 2
plt.show()
```
