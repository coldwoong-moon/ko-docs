<!-- 원문: https://scikit-learn.org/stable/modules/manifold.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 2.2. 매니폴드 학습

Look for the bare necessities

The simple bare necessities

Forget about your worries and your strife

I mean the bare necessities

Old Mother Nature’s recipes

That bring the bare necessities of life

– 발루의 노래 [정글북]

[![../../../../scikit-learn/_images/sphx_glr_plot_compare_methods_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_compare_methods_001.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_compare_methods.html)

**[![manifold_img3](../../../scikit-learn/_images/sphx_glr_plot_compare_methods_003.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_compare_methods.html) [![manifold_img4](../../../scikit-learn/_images/sphx_glr_plot_compare_methods_004.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_compare_methods.html) [![manifold_img5](../../../scikit-learn/_images/sphx_glr_plot_compare_methods_005.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_compare_methods.html) [![manifold_img6](../../../scikit-learn/_images/sphx_glr_plot_compare_methods_006.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_compare_methods.html)**

매니폴드 학습은 비선형 차원 축소의 한 접근법입니다. 이 작업을 위한 알고리즘은 많은 데이터셋의 차원이 인위적으로 높을 뿐이라는 생각에 기반합니다.

## 2.2.1. 소개

고차원 데이터셋은 시각화하기가 매우 어려울 수 있습니다. 2차원이나 3차원 데이터는 그래프로 그려 데이터의 내재된 구조를 보여 줄 수 있지만, 이에 상응하는 고차원 그래프는 훨씬 덜 직관적입니다. 데이터셋 구조의 시각화를 돕기 위해서는 어떤 식으로든 차원을 줄여야 합니다.

이런 차원 축소를 달성하는 가장 간단한 방법은 데이터를 무작위로 투영하는 것입니다. 이렇게 하면 데이터 구조를 어느 정도 시각화할 수 있지만, 무작위로 선택한다는 점에서 아쉬움이 많습니다. 무작위 투영에서는 데이터 안의 더 흥미로운 구조가 손실될 가능성이 높습니다.

**[![digits_img](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_001.png)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html) [![projected_img](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_002.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html)**

이 문제를 해결하기 위해 주성분 분석(PCA), 독립 성분 분석, 선형 판별 분석 등 여러 지도 및 비지도 선형 차원 축소 프레임워크가 설계되었습니다. 이 알고리즘들은 데이터의 “흥미로운” 선형 투영을 선택하는 구체적인 기준을 정의합니다. 이 방법들은 강력할 수 있지만 데이터의 중요한 비선형 구조를 놓치는 경우가 많습니다.

**[![PCA_img](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_003.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html) [![LDA_img](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_004.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html)**

매니폴드 학습은 PCA 같은 선형 프레임워크를 데이터의 비선형 구조에 민감하도록 일반화하려는 시도로 볼 수 있습니다. 지도 방식의 변형도 있지만 전형적인 매니폴드 학습 문제는 비지도입니다. 즉 미리 정해진 분류를 사용하지 않고 데이터 자체에서 데이터의 고차원 구조를 학습합니다.

예제

- 손글씨 숫자의 차원 축소 예는 [Manifold learning on handwritten digits: Locally Linear Embedding, Isomap...](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html#sphx-glr-auto-examples-manifold-plot-lle-digits-py "(sklref에서)")를 참고하세요.
- 토이 “S-곡선” 데이터셋의 차원 축소 예는 [Comparison of Manifold Learning methods](https://scikit-learn.org/stable/auto_examples/manifold/plot_compare_methods.html#sphx-glr-auto-examples-manifold-plot-compare-methods-py "(sklref에서)")를 참고하세요.
- 과거 주가에 기반해 주식 시장 구조를 매핑하는 데 매니폴드 학습을 사용하는 예는 [Visualizing the stock market structure](https://scikit-learn.org/stable/auto_examples/applications/plot_stock_market.html#sphx-glr-auto-examples-applications-plot-stock-market-py "(sklref에서)")를 참고하세요.
- 구형 데이터셋에 매니폴드 학습 기법을 적용한 예는 [Manifold Learning methods on a severed sphere](https://scikit-learn.org/stable/auto_examples/manifold/plot_manifold_sphere.html#sphx-glr-auto-examples-manifold-plot-manifold-sphere-py "(sklref에서)")를 참고하세요.
- 스위스 롤 데이터셋에 매니폴드 학습 기법을 사용하는 예는 [Swiss Roll And Swiss-Hole Reduction](https://scikit-learn.org/stable/auto_examples/manifold/plot_swissroll.html#sphx-glr-auto-examples-manifold-plot-swissroll-py "(sklref에서)")를 참고하세요.

scikit-learn에서 사용할 수 있는 매니폴드 학습 구현은 아래에 정리되어 있습니다.

## 2.2.2. Isomap

매니폴드 학습의 가장 초기 접근법 중 하나는 등거리 매핑(Isometric Mapping)을 줄인 Isomap 알고리즘입니다. Isomap은 다차원 척도법(MDS)이나 커널 PCA의 확장으로 볼 수 있습니다. Isomap은 모든 점 사이의 측지 거리를 유지하는 더 낮은 차원의 임베딩을 찾습니다. Isomap은 [`Isomap`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.Isomap.html#sklearn.manifold.Isomap "(sklref에서)") 객체로 수행할 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_lle_digits_005.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_005.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html)

복잡도

Isomap 알고리즘은 세 단계로 이루어집니다.

1. **최근접 이웃 탐색.** Isomap은 효율적인 이웃 탐색을 위해 [`BallTree`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.BallTree.html#sklearn.neighbors.BallTree "(sklref에서)")를 사용합니다. \(D\)차원의 점 \(N\)개에서 최근접 이웃 \(k\)개를 찾는 비용은 대략 \(O[D \log(k) N \log(N)]\)입니다.
2. **최단 경로 그래프 탐색.** 이를 위한 가장 효율적인 알고리즘으로 알려진 것은 대략 \(O[N^2(k + \log(N))]\)인 *데이크스트라 알고리즘*이나 \(O[N^3]\)인 *플로이드-워셜 알고리즘*입니다. 사용자는 `Isomap`의 `path_method` 키워드로 알고리즘을 선택할 수 있습니다. 지정하지 않으면 코드가 입력 데이터에 가장 좋은 알고리즘을 선택하려고 합니다.
3. **부분 고윳값 분해.** 임베딩은 \(N \times N\) isomap 커널의 가장 큰 고윳값 \(d\)개에 해당하는 고유벡터에 인코딩됩니다. 밀집 솔버의 비용은 대략 \(O[d N^2]\)입니다. 이 비용은 `ARPACK` 솔버를 사용해 개선할 수 있는 경우가 많습니다. 사용자는 `Isomap`의 `eigen_solver` 키워드로 고윳값 솔버를 지정할 수 있습니다. 지정하지 않으면 코드가 입력 데이터에 가장 좋은 알고리즘을 선택하려고 합니다.

Isomap의 전체 복잡도는 \(O[D \log(k) N \log(N)] + O[N^2(k + \log(N))] + O[d N^2]\)입니다.

- \(N\) : 훈련 데이터 포인트의 수
- \(D\) : 입력 차원
- \(k\) : 최근접 이웃의 수
- \(d\) : 출력 차원

참고 문헌

- [“A global geometric framework for nonlinear dimensionality reduction”](http://science.sciencemag.org/content/290/5500/2319.full) Tenenbaum, J.B.; De Silva, V.; & Langford, J.C. Science 290 (5500)

## 2.2.3. 지역 선형 임베딩

지역 선형 임베딩(LLE)은 지역 이웃 안의 거리를 보존하는, 데이터의 더 낮은 차원 투영을 찾습니다. 가장 좋은 비선형 임베딩을 찾기 위해 전역적으로 비교되는 일련의 지역 주성분 분석으로 생각할 수 있습니다.

지역 선형 임베딩은 [`locally_linear_embedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.locally_linear_embedding.html#sklearn.manifold.locally_linear_embedding "(sklref에서)") 함수나 그에 대응하는 객체 지향 방식의 [`LocallyLinearEmbedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.LocallyLinearEmbedding.html#sklearn.manifold.LocallyLinearEmbedding "(sklref에서)")으로 수행할 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_lle_digits_006.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_006.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html)

복잡도

표준 LLE 알고리즘은 세 단계로 이루어집니다.

1. **최근접 이웃 탐색**. 위 Isomap의 설명을 참고하세요.
2. **가중치 행렬 구성**. \(O[D N k^3]\). LLE 가중치 행렬을 구성하려면 \(N\)개의 지역 이웃 각각에 대해 \(k \times k\) 선형 방정식을 풀어야 합니다.
3. **부분 고윳값 분해**. 위 Isomap의 설명을 참고하세요.

표준 LLE의 전체 복잡도는 \(O[D \log(k) N \log(N)] + O[D N k^3] + O[d N^2]\)입니다.

- \(N\) : 훈련 데이터 포인트의 수
- \(D\) : 입력 차원
- \(k\) : 최근접 이웃의 수
- \(d\) : 출력 차원

참고 문헌

- [“Nonlinear dimensionality reduction by locally linear embedding”](http://www.sciencemag.org/content/290/5500/2323.full) Roweis, S. & Saul, L. Science 290:2323 (2000)

## 2.2.4. 수정 지역 선형 임베딩

LLE의 잘 알려진 문제 하나는 규제 문제입니다. 이웃의 수가 입력 차원의 수보다 크면 각 지역 이웃을 정의하는 행렬의 랭크가 부족해집니다. 이를 해결하기 위해 표준 LLE는 지역 가중치 행렬의 대각합에 상대적으로 선택한 임의의 규제 매개변수 \(r\)을 적용합니다. \(r \to 0\)일 때 해가 원하는 임베딩으로 수렴한다는 것을 형식적으로 보일 수 있지만, \(r > 0\)에 대해 최적해를 찾는다는 보장은 없습니다. 이 문제는 매니폴드의 기저 기하 구조를 왜곡하는 임베딩으로 나타납니다.

규제 문제를 해결하는 한 가지 방법은 각 이웃에서 여러 개의 가중치 벡터를 사용하는 것입니다. 이것이 *수정 지역 선형 임베딩*(MLLE)의 핵심입니다. MLLE는 키워드 `method = 'modified'`와 함께 [`locally_linear_embedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.locally_linear_embedding.html#sklearn.manifold.locally_linear_embedding "(sklref에서)") 함수나 그에 대응하는 객체 지향 방식의 [`LocallyLinearEmbedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.LocallyLinearEmbedding.html#sklearn.manifold.LocallyLinearEmbedding "(sklref에서)")으로 수행할 수 있습니다. `n_neighbors > n_components`여야 합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_lle_digits_007.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_007.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html)

복잡도

MLLE 알고리즘은 세 단계로 이루어집니다.

1. **최근접 이웃 탐색**. 표준 LLE와 같습니다
2. **가중치 행렬 구성**. 대략 \(O[D N k^3] + O[N (k-D) k^2]\)입니다. 첫 번째 항은 표준 LLE의 항과 정확히 같습니다. 두 번째 항은 여러 가중치로부터 가중치 행렬을 구성하는 것과 관련이 있습니다. 실제로 MLLE 가중치 행렬을 구성하는 데 추가되는 비용은 1단계와 3단계의 비용에 비해 비교적 작습니다.
3. **부분 고윳값 분해**. 표준 LLE와 같습니다

MLLE의 전체 복잡도는 \(O[D \log(k) N \log(N)] + O[D N k^3] + O[N (k-D) k^2] + O[d N^2]\)입니다.

- \(N\) : 훈련 데이터 포인트의 수
- \(D\) : 입력 차원
- \(k\) : 최근접 이웃의 수
- \(d\) : 출력 차원

참고 문헌

- [“MLLE: Modified Locally Linear Embedding Using Multiple Weights”](https://papers.nips.cc/paper_files/paper/2006/file/fb2606a5068901da92473666256e6e5b-Paper.pdf)
  Zhang, Z. & Wang, J.

## 2.2.5. 헤세 고유매핑

헤세 고유매핑(헤세 행렬 기반 LLE, HLLE라고도 함)은 LLE의 규제 문제를 해결하는 또 다른 방법입니다. 지역 선형 구조를 복원하는 데 사용하는, 각 이웃에서의 헤세 행렬 기반 이차 형식을 중심으로 합니다. 다른 구현에서는 데이터 크기에 따른 확장성이 나쁘다고 지적하지만, `sklearn`은 출력 차원이 작을 때 비용을 다른 LLE 변형과 비슷하게 만드는 몇 가지 알고리즘 개선을 구현합니다. HLLE는 키워드 `method = 'hessian'`과 함께 [`locally_linear_embedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.locally_linear_embedding.html#sklearn.manifold.locally_linear_embedding "(sklref에서)") 함수나 그에 대응하는 객체 지향 방식의 [`LocallyLinearEmbedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.LocallyLinearEmbedding.html#sklearn.manifold.LocallyLinearEmbedding "(sklref에서)")으로 수행할 수 있습니다. `n_neighbors > n_components * (n_components + 3) / 2`여야 합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_lle_digits_008.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_008.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html)

복잡도

HLLE 알고리즘은 세 단계로 이루어집니다.

1. **최근접 이웃 탐색**. 표준 LLE와 같습니다
2. **가중치 행렬 구성**. 대략 \(O[D N k^3] + O[N d^6]\)입니다. 첫 번째 항은 표준 LLE와 비슷한 비용을 반영합니다. 두 번째 항은 지역 헤세 추정기의 QR 분해에서 나옵니다.
3. **부분 고윳값 분해**. 표준 LLE와 같습니다.

표준 HLLE의 전체 복잡도는 \(O[D \log(k) N \log(N)] + O[D N k^3] + O[N d^6] + O[d N^2]\)입니다.

- \(N\) : 훈련 데이터 포인트의 수
- \(D\) : 입력 차원
- \(k\) : 최근접 이웃의 수
- \(d\) : 출력 차원

참고 문헌

- [“Hessian Eigenmaps: Locally linear embedding techniques for
  high-dimensional data”](http://www.pnas.org/content/100/10/5591)
  Donoho, D. & Grimes, C. Proc Natl Acad Sci USA. 100:5591 (2003)

## 2.2.6. 스펙트럼 임베딩

스펙트럼 임베딩은 비선형 임베딩을 계산하는 접근법입니다. scikit-learn은 그래프 라플라시안의 스펙트럼 분해를 사용해 데이터의 저차원 표현을 찾는 라플라시안 고유맵(Laplacian Eigenmaps)을 구현합니다. 생성된 그래프는 고차원 공간에 있는 저차원 매니폴드의 이산 근사로 볼 수 있습니다. 그래프에 기반한 비용 함수를 최소화하면 매니폴드에서 서로 가까운 점이 저차원 공간에서도 서로 가깝게 매핑되어 지역 거리가 보존됩니다. 스펙트럼 임베딩은 [`spectral_embedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.spectral_embedding.html#sklearn.manifold.spectral_embedding "(sklref에서)") 함수나 그에 대응하는 객체 지향 방식의 [`SpectralEmbedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.SpectralEmbedding.html#sklearn.manifold.SpectralEmbedding "(sklref에서)")으로 수행할 수 있습니다.

복잡도

스펙트럼 임베딩(라플라시안 고유맵) 알고리즘은 세 단계로 이루어집니다.

1. **가중 그래프 구성**. 친화도(인접) 행렬 표현을 사용해 원시 입력 데이터를 그래프 표현으로 변환합니다.
2. **그래프 라플라시안 구성**. 정규화되지 않은 그래프 라플라시안은 \(L = D - A\)로, 정규화된 그래프 라플라시안은 \(L = D^{-\frac{1}{2}} (D - A) D^{-\frac{1}{2}}\)로 구성합니다.
3. **부분 고윳값 분해**. 그래프 라플라시안에 대해 고윳값 분해를 수행합니다.

스펙트럼 임베딩의 전체 복잡도는 \(O[D \log(k) N \log(N)] + O[D N k^3] + O[d N^2]\)입니다.

- \(N\) : 훈련 데이터 포인트의 수
- \(D\) : 입력 차원
- \(k\) : 최근접 이웃의 수
- \(d\) : 출력 차원

참고 문헌

- [“Laplacian Eigenmaps for Dimensionality Reduction
  and Data Representation”](https://www2.imm.dtu.dk/projects/manifold/Papers/Laplacian.pdf)
  M. Belkin, P. Niyogi, Neural Computation, June 2003; 15 (6):1373-1396.

## 2.2.7. 국소 접공간 정렬

국소 접공간 정렬(LTSA)은 엄밀히는 LLE의 변형이 아니지만, 알고리즘적으로 LLE와 충분히 비슷해 이 범주에 넣을 수 있습니다. LTSA는 LLE처럼 이웃 거리를 보존하는 데 초점을 맞추는 대신, 접공간을 통해 각 이웃의 국소 기하 구조를 특징짓고, 이 국소 접공간들을 정렬하는 전역 최적화를 수행해 임베딩을 학습합니다. LTSA는 키워드 `method = 'ltsa'`와 함께 [`locally_linear_embedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.locally_linear_embedding.html#sklearn.manifold.locally_linear_embedding "(sklref에서)") 함수나 그에 대응하는 객체 지향 방식의 [`LocallyLinearEmbedding`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.LocallyLinearEmbedding.html#sklearn.manifold.LocallyLinearEmbedding "(sklref에서)")으로 수행할 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_lle_digits_009.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_009.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html)

복잡도

LTSA 알고리즘은 세 단계로 이루어집니다.

1. **최근접 이웃 탐색**. 표준 LLE와 같습니다
2. **가중치 행렬 구성**. 대략 \(O[D N k^3] + O[k^2 d]\)입니다. 첫 번째 항은 표준 LLE와 비슷한 비용을 반영합니다.
3. **부분 고윳값 분해**. 표준 LLE와 같습니다

표준 LTSA의 전체 복잡도는 \(O[D \log(k) N \log(N)] + O[D N k^3] + O[k^2 d] + O[d N^2]\)입니다.

- \(N\) : 훈련 데이터 포인트의 수
- \(D\) : 입력 차원
- \(k\) : 최근접 이웃의 수
- \(d\) : 출력 차원

참고 문헌

- [“Principal manifolds and nonlinear dimensionality reduction via
  tangent space alignment”](https://arxiv.org/abs/cs/0212008)
  Zhang, Z. & Zha, H. Journal of Shanghai Univ. 8:406 (2004)

## 2.2.8. 다차원 척도법(MDS)

[다차원 척도법](https://en.wikipedia.org/wiki/Multidimensional_scaling)([`MDS`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.MDS.html#sklearn.manifold.MDS "(sklref에서)")와 [`ClassicalMDS`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.ClassicalMDS.html#sklearn.manifold.ClassicalMDS "(sklref에서)"))은 거리가 원래 고차원 공간의 거리를 근사하는, 데이터의 저차원 표현을 찾습니다.

일반적으로 MDS는 비유사도 데이터를 분석하는 데 사용하는 기법입니다. 비유사도를 유클리드 공간의 거리로 모델링하려고 합니다. 데이터는 객체 사이의 비유사도 평점, 분자의 상호작용 빈도, 국가 간 무역 지수 등이 될 수 있습니다.

MDS 알고리즘에는 계량, 비계량, 고전의 세 가지 유형이 있습니다. scikit-learn에서 [`MDS`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.MDS.html#sklearn.manifold.MDS "(sklref에서)") 클래스는 계량 MDS와 비계량 MDS를 구현하고, [`ClassicalMDS`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.ClassicalMDS.html#sklearn.manifold.ClassicalMDS "(sklref에서)")는 고전 MDS를 구현합니다. 계량 MDS에서는 임베딩 공간의 거리를 비유사도 데이터에 가능한 한 가깝게 설정합니다. 비계량 버전에서는 알고리즘이 거리의 순서를 보존하려고 하므로, 임베딩 공간의 거리와 입력 비유사도 사이의 단조 관계를 찾습니다. 마지막으로 고전 MDS는 PCA와 비슷하며, 거리를 근사하는 대신 쌍별 스칼라 곱을 근사합니다. 이는 고윳값 분해를 통한 해석적 해가 있는 더 쉬운 최적화 문제입니다.

**[![MMDS_img](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_010.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html) [![NMDS_img](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_011.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html)**

\(\delta_{ij}\)를 \(n\)개 입력 점 사이의 비유사도 행렬이라고 합시다(입력 점의 좌표 \(X\) 사이의 어떤 쌍별 거리 \(d_{ij}(X)\)로 나온 것일 수도 있습니다). 디스패리티(disparity) \(\hat{d}_{ij} = f(\delta_{ij})\)는 비유사도를 변환한 것입니다. 그러면 원시 스트레스(raw stress)라고 하는 MDS 목적 함수는 \(\sum_{i < j} (\hat{d}_{ij} - d_{ij}(Z))^2\)으로 정의됩니다. 여기서 \(d_{ij}(Z)\)는 임베딩된 점의 좌표 \(Z\) 사이의 쌍별 거리입니다.

계량 MDS

계량 [`MDS`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.MDS.html#sklearn.manifold.MDS "(sklref에서)") 모델(*절대 MDS*라고도 함)에서 디스패리티는 단순히 입력 비유사도와 같습니다: \(\hat{d}_{ij} = \delta_{ij}\).

비계량 MDS

비계량 [`MDS`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.MDS.html#sklearn.manifold.MDS "(sklref에서)")는 데이터의 순서 매김에 초점을 맞춥니다. \(\delta_{ij} > \delta_{kl}\)이면 임베딩은 \(d_{ij}(Z) > d_{kl}(Z)\)가 되게 하려고 합니다. 올바른 순서를 강제하는 간단한 알고리즘은 \(\delta_{ij}\)에 대한 \(d_{ij}(Z)\)의 등위 회귀를 사용하는 것입니다. 이렇게 하면 비유사도 \(\delta_{ij}\)의 단조 변환이어서 순서가 같은 디스패리티 \(\hat{d}_{ij}\)를 얻습니다. 이 과정은 최적화 알고리즘의 각 단계가 끝날 때마다 반복됩니다. 모든 임베딩 점이 겹치는 자명한 해를 피하기 위해 디스패리티 \(\hat{d}_{ij}\)를 정규화합니다.

상대적인 순서만 중요하므로 목적 함수는 단순한 평행 이동과 스케일링에 불변이어야 하지만, 계량 MDS에서 사용하는 스트레스는 스케일링에 민감합니다. 이를 해결하기 위해 비계량 MDS는 Stress-1이라고도 하는 정규화된 스트레스를 반환하며, 다음과 같이 정의됩니다.

\[\sqrt{\frac{\sum_{i < j} (\hat{d}_{ij} - d_{ij}(Z))^2}{\sum_{i < j}
d_{ij}(Z)^2}}.\]

`normalized_stress=True`이면 정규화된 Stress-1이 반환됩니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_mds_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_mds_001.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_mds.html)

*주좌표 분석(PCoA)*이나 *Torgerson 척도법*이라고도 하는 고전 MDS는 별도의 [`ClassicalMDS`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.ClassicalMDS.html#sklearn.manifold.ClassicalMDS "(sklref에서)") 클래스에 구현되어 있습니다. 고전 MDS는 스트레스 손실 함수를, 고윳값 분해를 통한 정확한 해가 있는 *스트레인(strain)*이라는 다른 손실 함수로 대체합니다. 비유사도 행렬이 어떤 벡터들 사이의 쌍별 유클리드 거리로 이루어져 있으면, 고전 MDS는 이 벡터 집합에 적용한 PCA와 같습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_lle_digits_012.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_012.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html)

형식적으로 고전 MDS의 손실 함수(스트레인)는 다음과 같습니다.

\[\frac{\|B - ZZ^T\|_F}{\|B\|_F}
=\sqrt{\frac{\sum_{i,j} (b_{ij} - z_i^\top z_j)^2}{\sum_{i,j}
b_{ij}^2}},\]

여기서 \(Z\)는 행이 \(z_i^T\)인 \(n \times d\) 임베딩 행렬이고, \(\|\cdot\|_F\)는 프로베니우스 노름을 나타내며, \(B\)는 요소가 \(b_{ij}\)인 그람 행렬로 \(B = -\frac{1}{2}C\Delta C\)입니다. 여기서 \(C\Delta C\)는 제곱 비유사도의 이중 중심화 행렬이고, \(\Delta\)는 입력 비유사도의 제곱 \(\delta^2_{ij}\)의 행렬이며, \(C=I-J/n\)은 중심화 행렬(단위행렬에서 모든 요소가 1인 행렬을 \(n\)으로 나눈 것을 뺀 것)입니다. 이는 \(B\)의 고윳값 분해를 사용해 정확히 최소화할 수 있습니다.

참고 문헌

- [“More on Multidimensional Scaling and Unfolding in R: smacof Version 2”](https://www.jstatsoft.org/article/view/v102i10)
  Mair P, Groenen P., de Leeuw J. Journal of Statistical Software (2022)
- [“Modern Multidimensional Scaling - Theory and Applications”](https://www.springer.com/fr/book/9780387251509)
  Borg, I.; Groenen P. Springer Series in Statistics (1997)
- [“Nonmetric multidimensional scaling: a numerical method”](http://cda.psych.uiuc.edu/psychometrika_highly_cited_articles/kruskal_1964b.pdf)
  Kruskal, J. Psychometrika, 29 (1964)
- [“Multidimensional scaling by optimizing goodness of fit to a nonmetric hypothesis”](http://cda.psych.uiuc.edu/psychometrika_highly_cited_articles/kruskal_1964a.pdf)
  Kruskal, J. Psychometrika, 29, (1964)

## 2.2.9. t-분포 확률적 이웃 임베딩(t-SNE)

t-SNE([`TSNE`](https://scikit-learn.org/stable/modules/generated/sklearn.manifold.TSNE.html#sklearn.manifold.TSNE "(sklref에서)"))는 데이터 포인트의 친화도를 확률로 변환합니다. 원래 공간의 친화도는 가우스 결합 확률로 표현하고, 임베딩 공간의 친화도는 스튜던트 t-분포로 표현합니다. 이 덕분에 t-SNE는 국소 구조에 특히 민감하며, 기존 기법에 비해 다음과 같은 몇 가지 장점이 더 있습니다.

- 여러 스케일의 구조를 하나의 맵에 드러냅니다
- 서로 다른 여러 매니폴드나 클러스터에 놓인 데이터를 드러냅니다
- 점들이 중심에 몰리는 경향을 줄입니다

Isomap, LLE와 그 변형은 하나의 연속된 저차원 매니폴드를 펼치는 데 가장 적합한 반면, t-SNE는 데이터의 국소 구조에 초점을 맞추며 S-곡선 예제에서 강조된 것처럼 군집화된 국소 샘플 그룹을 추출하는 경향이 있습니다. 국소 구조에 기반해 샘플을 묶는 이 능력은 digits 데이터셋처럼 여러 매니폴드로 동시에 이루어진 데이터셋을 시각적으로 풀어내는 데 도움이 될 수 있습니다.

원래 공간과 임베딩 공간의 결합 확률에 대한 쿨백-라이블러(KL) 발산을 경사 하강법으로 최소화합니다. KL 발산은 볼록하지 않습니다. 즉 서로 다른 초기화로 여러 번 다시 시작하면 KL 발산의 여러 국소 최솟값에 도달합니다. 따라서 때로는 여러 시드를 시도하고 KL 발산이 가장 낮은 임베딩을 선택하는 것이 유용합니다.

t-SNE를 사용할 때의 단점은 대략 다음과 같습니다.

- t-SNE는 계산 비용이 많이 들며, 샘플이 백만 개인 데이터셋에서는 PCA가 몇 초나 몇 분 만에 끝나는 작업에 몇 시간이 걸릴 수 있습니다.
- Barnes-Hut t-SNE 방법은 2차원 또는 3차원 임베딩으로 제한됩니다.
- 이 알고리즘은 확률적이므로 서로 다른 시드로 여러 번 다시 시작하면 다른 임베딩이 나올 수 있습니다. 하지만 오차가 가장 작은 임베딩을 고르는 것은 전적으로 정당합니다.
- 전역 구조가 명시적으로 보존되지 않습니다. 이 문제는 (`init='pca'`를 사용해) 점을 PCA로 초기화하면 완화됩니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_lle_digits_015.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lle_digits_015.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_lle_digits.html)

t-SNE 최적화하기

t-SNE의 주된 목적은 고차원 데이터의 시각화입니다. 따라서 데이터를 2차원이나 3차원에 임베딩할 때 가장 잘 작동합니다.

KL 발산을 최적화하는 것은 때로 약간 까다로울 수 있습니다. t-SNE의 최적화, 따라서 결과 임베딩의 품질을 제어하는 매개변수는 다섯 가지입니다.

- 퍼플렉시티(perplexity)
- 초기 과장 인자
- 학습률
- 최대 반복 횟수
- 각도(exact 방법에서는 사용하지 않음)

퍼플렉시티는 \(k=2^{(S)}\)으로 정의되며, 여기서 \(S\)는 조건부 확률 분포의 섀넌 엔트로피입니다. \(k\)면체 주사위의 퍼플렉시티는 \(k\)이므로, \(k\)는 사실상 t-SNE가 조건부 확률을 생성할 때 고려하는 최근접 이웃의 수입니다. 퍼플렉시티가 클수록 최근접 이웃이 많아지고 작은 구조에 덜 민감해집니다. 반대로 퍼플렉시티가 작을수록 더 적은 수의 이웃을 고려하므로 국소 이웃을 우선하면서 더 많은 전역 정보를 무시합니다. 데이터셋 크기가 커질수록 국소 이웃의 적절한 표본을 얻는 데 더 많은 점이 필요하므로 더 큰 퍼플렉시티가 필요할 수 있습니다. 마찬가지로 잡음이 많은 데이터셋에서는 배경 잡음 너머를 볼 수 있을 만큼 충분한 국소 이웃을 포함하도록 더 큰 퍼플렉시티 값이 필요합니다.

최대 반복 횟수는 보통 충분히 크므로 조정할 필요가 없습니다. 최적화는 초기 과장 단계와 최종 최적화의 두 단계로 이루어집니다. 초기 과장 동안에는 원래 공간의 결합 확률에 주어진 인자를 곱해 인위적으로 늘립니다. 인자가 클수록 데이터의 자연스러운 클러스터 사이의 간격이 커집니다. 인자가 너무 크면 이 단계에서 KL 발산이 증가할 수 있습니다. 보통은 조정할 필요가 없습니다. 학습률은 매우 중요한 매개변수입니다. 너무 낮으면 경사 하강법이 나쁜 국소 최솟값에 갇힙니다. 너무 높으면 최적화 중에 KL 발산이 증가합니다. Belkina et al. (2019)에서 제안한 휴리스틱은 학습률을 샘플 크기를 초기 과장 인자로 나눈 값으로 설정하는 것입니다. 이 휴리스틱은 `learning_rate='auto'` 인수로 구현되어 있습니다. 더 많은 팁은 Laurens van der Maaten의 FAQ(참고 문헌 참고)에서 찾을 수 있습니다. 마지막 매개변수인 각도는 성능과 정확도 사이의 절충입니다. 각도가 클수록 더 큰 영역을 하나의 점으로 근사할 수 있어 속도는 빨라지지만 결과는 덜 정확해집니다.

[“How to Use t-SNE Effectively”](https://distill.pub/2016/misread-tsne/)는 여러 매개변수의 효과를 잘 설명하며, 매개변수에 따른 효과를 살펴볼 수 있는 대화형 그래프도 제공합니다.

Barnes-Hut t-SNE

여기에 구현된 Barnes-Hut t-SNE는 보통 다른 매니폴드 학습 알고리즘보다 훨씬 느립니다. 최적화가 상당히 어려우며 그레이디언트 계산은 \(O[d N log(N)]\)입니다. 여기서 \(d\)는 출력 차원의 수이고 \(N\)은 샘플의 수입니다. Barnes-Hut 방법은 t-SNE 복잡도가 \(O[d N^2]\)인 exact 방법을 개선한 것이지만, 그 밖에도 주목할 만한 차이가 몇 가지 있습니다.

- Barnes-Hut 구현은 타깃 차원이 3 이하일 때만 작동합니다. 시각화를 만들 때는 2차원이 일반적입니다.
- Barnes-Hut은 밀집 입력 데이터에서만 작동합니다. 희소 데이터 행렬은 exact 방법으로만 임베딩할 수 있으며, 예를 들어 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")를 사용한 밀집 저랭크 투영으로 근사할 수도 있습니다
- Barnes-Hut은 exact 방법의 근사입니다. 이 근사는 angle 매개변수로 매개변수화되므로, method=”exact”일 때는 angle 매개변수를 사용하지 않습니다
- Barnes-Hut은 확장성이 훨씬 더 좋습니다. Barnes-Hut은 수십만 개의 데이터 포인트를 임베딩하는 데 사용할 수 있는 반면, exact 방법은 수천 개의 샘플까지는 처리할 수 있지만 그 이상은 계산이 어려워집니다

(t-SNE의 주된 사용 사례인) 시각화 목적으로는 Barnes-Hut 방법을 사용할 것을 강력히 권장합니다. exact t-SNE 방법은 더 높은 차원의 공간일 수도 있는 임베딩의 이론적 성질을 확인하는 데 유용하지만, 계산상의 제약 때문에 작은 데이터셋으로 제한됩니다.

또한 숫자 레이블은 t-SNE가 찾은 자연스러운 그룹과 대체로 일치하지만, PCA 모델의 선형 2차원 투영에서는 레이블 영역이 크게 겹치는 표현이 나옵니다. 이는 국소 구조에 초점을 맞추는 비선형 방법(예: 가우스 RBF 커널을 사용하는 SVM)으로 이 데이터를 잘 분리할 수 있다는 강한 단서입니다. 하지만 2차원에서 t-SNE로 균질하게 레이블이 붙은 잘 분리된 그룹을 시각화하지 못했다고 해서 반드시 지도 모델로 데이터를 올바르게 분류할 수 없다는 뜻은 아닙니다. 데이터의 내부 구조를 정확하게 표현하기에는 2차원이 충분하지 않은 경우일 수도 있습니다.

참고 문헌

- [“Visualizing High-Dimensional Data Using t-SNE”](https://jmlr.org/papers/v9/vandermaaten08a.html)
  van der Maaten, L.J.P.; Hinton, G. Journal of Machine Learning Research (2008)
- [“t-Distributed Stochastic Neighbor Embedding”](https://lvdmaaten.github.io/tsne/) van der Maaten, L.J.P.
- [“Accelerating t-SNE using Tree-Based Algorithms”](https://lvdmaaten.github.io/publications/papers/JMLR_2014.pdf)
  van der Maaten, L.J.P.; Journal of Machine Learning Research 15(Oct):3221-3245, 2014.
- [“Automated optimized parameters for T-distributed stochastic neighbor
  embedding improve visualization and analysis of large datasets”](https://www.nature.com/articles/s41467-019-13055-y)
  Belkina, A.C., Ciccolella, C.O., Anno, R., Halpert, R., Spidlen, J.,
  Snyder-Cappione, J.E., Nature Communications 10, 5415 (2019).

## 2.2.10. 실제 사용을 위한 팁

- 모든 특성에 같은 스케일을 사용하세요. 매니폴드 학습 방법은 최근접 이웃 탐색에 기반하므로, 그렇지 않으면 알고리즘의 성능이 나쁠 수 있습니다. 이질적인 데이터를 스케일링하는 편리한 방법은 [StandardScaler](preprocessing.md#preprocessing-scaler)를 참고하세요.
- 각 루틴이 계산하는 재구성 오차를 사용해 최적의 출력 차원을 선택할 수 있습니다. \(D\)차원 매개변수 공간에 임베딩된 \(d\)차원 매니폴드의 경우, `n_components == d`가 될 때까지 `n_components`를 늘리면 재구성 오차가 감소합니다.
- 잡음이 있는 데이터는 매니폴드를 “단락”시킬 수 있습니다. 즉 사실상 잡음이 없었다면 잘 분리되었을 매니폴드의 부분들 사이에서 다리 역할을 할 수 있습니다. 잡음이 있거나 불완전한 데이터의 매니폴드 학습은 활발한 연구 분야입니다.
- 특정 입력 구성에서는 가중치 행렬이 특이 행렬이 될 수 있습니다. 예를 들어 데이터셋에서 두 개보다 많은 점이 동일하거나, 데이터가 서로소인 그룹으로 나뉘는 경우입니다. 이 경우 `solver='arpack'`은 영공간을 찾지 못합니다. 이를 해결하는 가장 쉬운 방법은 특이 행렬에서도 작동하는 `solver='dense'`를 사용하는 것이지만, 입력 점의 수에 따라 매우 느릴 수 있습니다. 또는 특이성의 원인을 파악해 볼 수 있습니다. 서로소인 집합 때문이라면 `n_neighbors`를 늘리는 것이 도움이 될 수 있습니다. 데이터셋의 동일한 점 때문이라면 그 점들을 제거하는 것이 도움이 될 수 있습니다.

더 보기

[완전 무작위 트리 임베딩](ensemble.md#random-trees-embedding)도 특성 공간의 비선형 표현을 도출하는 데 유용할 수 있지만 차원 축소를 수행하지는 않습니다.
