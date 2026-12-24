<!-- 원문: https://scikit-learn.org/stable/modules/random_projection.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 8.6. 무작위 투영

[`sklearn.random_projection`](https://scikit-learn.org/stable/api/sklearn.random_projection.html#module-sklearn.random_projection "(sklref에서)") 모듈은 제어된 양의 정확도를 (추가 분산으로) 희생하는 대신 처리 시간을 줄이고 모델 크기를 작게 해, 데이터의 차원 수를 줄이는 간단하고 계산 효율적인 방법을 구현합니다. 이 모듈은 두 가지 유형의 비구조적 무작위 행렬인 [가우스 무작위 행렬](#gaussian-random-matrix)과 [희소 무작위 행렬](#sparse-random-matrix)을 구현합니다.

무작위 투영 행렬의 차원과 분포는 데이터셋의 임의의 두 샘플 사이의 쌍별 거리를 보존하도록 제어됩니다. 따라서 무작위 투영은 거리 기반 방법에 적합한 근사 기법입니다.

참고 문헌

- Sanjoy Dasgupta. 2000.
  [Experiments with random projection.](https://cseweb.ucsd.edu/~dasgupta/papers/randomf.pdf)
  In Proceedings of the Sixteenth conference on Uncertainty in artificial
  intelligence (UAI’00), Craig Boutilier and Moisés Goldszmidt (Eds.). Morgan
  Kaufmann Publishers Inc., San Francisco, CA, USA, 143-151.
- Ella Bingham and Heikki Mannila. 2001.
  [Random projection in dimensionality reduction: applications to image and text data.](https://cs-people.bu.edu/evimaria/cs565/kdd-rp.pdf)
  In Proceedings of the seventh ACM SIGKDD international conference on
  Knowledge discovery and data mining (KDD ‘01). ACM, New York, NY, USA,
  245-250.

## 8.6.1. 존슨-린덴스트라우스 보조정리

무작위 투영의 효율을 뒷받침하는 주요 이론적 결과는 [존슨-린덴스트라우스 보조정리(위키백과 인용)](https://en.wikipedia.org/wiki/Johnson%E2%80%93Lindenstrauss_lemma)입니다.

> 수학에서 존슨-린덴스트라우스 보조정리는 고차원 유클리드 공간에서 저차원 유클리드 공간으로의 점의 저왜곡 임베딩에 관한 결과이다. 이 보조정리는 고차원 공간에 있는 작은 점의 집합을, 점 사이의 거리가 거의 보존되는 방식으로 훨씬 더 낮은 차원의 공간에 임베딩할 수 있다고 말한다. 임베딩에 사용하는 맵은 적어도 립시츠이며, 직교 투영으로 할 수도 있다.

[`johnson_lindenstrauss_min_dim`](https://scikit-learn.org/stable/modules/generated/sklearn.random_projection.johnson_lindenstrauss_min_dim.html#sklearn.random_projection.johnson_lindenstrauss_min_dim "(sklref에서)")은 샘플의 수만 알고 있으면 무작위 투영으로 생기는 왜곡이 제한됨을 보장하는 무작위 부분 공간의 최소 크기를 보수적으로 추정합니다:

```python
>>> from sklearn.random_projection import johnson_lindenstrauss_min_dim
>>> johnson_lindenstrauss_min_dim(n_samples=1e6, eps=0.5)
np.int64(663)
>>> johnson_lindenstrauss_min_dim(n_samples=1e6, eps=[0.5, 0.1, 0.01])
array([    663,   11841, 1112658])
>>> johnson_lindenstrauss_min_dim(n_samples=[1e4, 1e5, 1e6], eps=0.1)
array([ 7894,  9868, 11841])
```

[![../../../../scikit-learn/_images/sphx_glr_plot_johnson_lindenstrauss_bound_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_johnson_lindenstrauss_bound_001.png.webp)](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_johnson_lindenstrauss_bound.html)

[![../../../../scikit-learn/_images/sphx_glr_plot_johnson_lindenstrauss_bound_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_johnson_lindenstrauss_bound_002.png.webp)](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_johnson_lindenstrauss_bound.html)

예제

- 존슨-린덴스트라우스 보조정리에 대한 이론적 설명과 희소 무작위 행렬을 사용한 경험적 검증은 [The Johnson-Lindenstrauss bound for embedding with random projections](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_johnson_lindenstrauss_bound.html#sphx-glr-auto-examples-miscellaneous-plot-johnson-lindenstrauss-bound-py "(sklref에서)")를 참고하세요.

참고 문헌

- Sanjoy Dasgupta and Anupam Gupta, 1999.
  [An elementary proof of the Johnson-Lindenstrauss Lemma.](https://cseweb.ucsd.edu/~dasgupta/papers/jl.pdf)

## 8.6.2. 가우스 무작위 투영

[`GaussianRandomProjection`](https://scikit-learn.org/stable/modules/generated/sklearn.random_projection.GaussianRandomProjection.html#sklearn.random_projection.GaussianRandomProjection "(sklref에서)")은 성분을 다음 분포에서 추출한 무작위로 생성된 행렬에 원래 입력 공간을 투영해 차원 수를 줄입니다: \(N(0, \frac{1}{n_{components}})\).

다음은 가우스 무작위 투영 변환기를 사용하는 방법을 보여 주는 짧은 코드입니다:

```python
>>> import numpy as np
>>> from sklearn import random_projection
>>> X = np.random.rand(100, 10000)
>>> transformer = random_projection.GaussianRandomProjection()
>>> X_new = transformer.fit_transform(X)
>>> X_new.shape
(100, 3947)
```

## 8.6.3. 희소 무작위 투영

[`SparseRandomProjection`](https://scikit-learn.org/stable/modules/generated/sklearn.random_projection.SparseRandomProjection.html#sklearn.random_projection.SparseRandomProjection "(sklref에서)")은 희소 무작위 행렬을 사용해 원래 입력 공간을 투영해 차원 수를 줄입니다.

희소 무작위 행렬은 밀집 가우스 무작위 투영 행렬의 대안으로, 비슷한 임베딩 품질을 보장하면서 메모리 효율이 훨씬 좋고 투영된 데이터를 더 빠르게 계산할 수 있습니다.

`s = 1 / density`로 정의하면 무작위 행렬의 요소는 다음에서 추출됩니다.

\[\begin{split}\left\{
\begin{array}{c c l}
-\sqrt{\frac{s}{n_{\text{components}}}} & & 1 / 2s\\
0 &\text{with probability} & 1 - 1 / s \\
+\sqrt{\frac{s}{n_{\text{components}}}} & & 1 / 2s\\
\end{array}
\right.\end{split}\]

여기서 \(n_{\text{components}}\)는 투영된 부분 공간의 크기입니다. 기본적으로 0이 아닌 요소의 밀도는 Ping Li et al.이 권장한 최소 밀도로 설정됩니다: \(1 / \sqrt{n_{\text{features}}}\).

다음은 희소 무작위 투영 변환기를 사용하는 방법을 보여 주는 짧은 코드입니다:

```python
>>> import numpy as np
>>> from sklearn import random_projection
>>> X = np.random.rand(100, 10000)
>>> transformer = random_projection.SparseRandomProjection()
>>> X_new = transformer.fit_transform(X)
>>> X_new.shape
(100, 3947)
```

참고 문헌

- D. Achlioptas. 2003.
  [Database-friendly random projections: Johnson-Lindenstrauss with binary
  coins](https://www.sciencedirect.com/science/article/pii/S0022000003000254).
  Journal of Computer and System Sciences 66 (2003) 671-687.
- Ping Li, Trevor J. Hastie, and Kenneth W. Church. 2006.
  [Very sparse random projections.](https://web.stanford.edu/~hastie/Papers/Ping/KDD06_rp.pdf)
  In Proceedings of the 12th ACM SIGKDD international conference on
  Knowledge discovery and data mining (KDD ‘06). ACM, New York, NY, USA, 287-296.

## 8.6.4. 역변환

무작위 투영 변환기에는 `compute_inverse_components` 매개변수가 있습니다. True로 설정하면 학습 중에 무작위 `components_` 행렬을 만든 다음, 변환기가 이 행렬의 유사 역행렬을 계산해 `inverse_components_`로 저장합니다. `inverse_components_` 행렬의 형상은 \(n_{features} \times n_{components}\)이며, 성분 행렬이 희소인지 밀집인지와 관계없이 항상 밀집 행렬입니다. 따라서 특성과 성분의 수에 따라 메모리를 많이 사용할 수 있습니다.

`inverse_transform` 메서드를 호출하면 입력 `X`와 역성분의 전치의 곱을 계산합니다. 학습 중에 역성분을 계산했으면 `inverse_transform`을 호출할 때마다 재사용합니다. 그렇지 않으면 매번 다시 계산하며, 이는 비용이 클 수 있습니다. `X`가 희소하더라도 결과는 항상 밀집입니다.

다음은 역변환 기능을 사용하는 방법을 보여 주는 짧은 코드 예입니다:

```python
>>> import numpy as np
>>> from sklearn.random_projection import SparseRandomProjection
>>> X = np.random.rand(100, 10000)
>>> transformer = SparseRandomProjection(
...   compute_inverse_components=True
... )
...
>>> X_new = transformer.fit_transform(X)
>>> X_new.shape
(100, 3947)
>>> X_new_inversed = transformer.inverse_transform(X_new)
>>> X_new_inversed.shape
(100, 10000)
>>> X_new_again = transformer.transform(X_new_inversed)
>>> np.allclose(X_new, X_new_again)
True
```
