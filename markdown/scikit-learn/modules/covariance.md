<!-- 원문: https://scikit-learn.org/stable/modules/covariance.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 2.6. 공분산 추정

많은 통계 문제에서는 모집단의 공분산 행렬을 추정해야 하며, 이는 데이터셋의 산점도 모양을 추정하는 것으로 볼 수 있습니다. 대부분의 경우 이런 추정은 표본에서 수행해야 하며, 표본의 성질(크기, 구조, 균질성)이 추정의 품질에 큰 영향을 줍니다. [`sklearn.covariance`](https://scikit-learn.org/stable/api/sklearn.covariance.html#module-sklearn.covariance "(sklref에서)") 패키지는 다양한 설정에서 모집단의 공분산 행렬을 정확하게 추정하는 도구를 제공합니다.

관측값은 독립 항등 분포(i.i.d.)를 따른다고 가정합니다.

## 2.6.1. 경험적 공분산

특성(관측값을 기술하는 변수)의 수에 비해 관측값의 수가 충분히 크면, 데이터셋의 공분산 행렬은 고전적인 *최대 가능도 추정량*(또는 “경험적 공분산”)으로 잘 근사된다고 알려져 있습니다. 더 정확히 말하면, 표본의 최대 가능도 추정량은 대응하는 모집단 공분산 행렬의 점근적 불편 추정량입니다.

표본의 경험적 공분산 행렬은 패키지의 [`empirical_covariance`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.empirical_covariance.html#sklearn.covariance.empirical_covariance "(sklref에서)") 함수를 사용하거나, [`EmpiricalCovariance.fit`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.EmpiricalCovariance.html#sklearn.covariance.EmpiricalCovariance.fit "(sklref에서)") 메서드로 [`EmpiricalCovariance`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.EmpiricalCovariance.html#sklearn.covariance.EmpiricalCovariance "(sklref에서)") 객체를 데이터 표본에 학습시켜 계산할 수 있습니다. 결과는 데이터가 중심화되어 있는지에 따라 달라지므로 `assume_centered` 매개변수를 정확하게 사용하도록 주의하세요. 더 정확히 말하면, `assume_centered=True`이면 훈련 세트와 테스트 세트의 모든 특성의 평균이 0이어야 합니다. 그렇지 않으면 사용자가 둘 다 중심화하거나 `assume_centered=False`를 사용해야 합니다.

예제

- [`EmpiricalCovariance`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.EmpiricalCovariance.html#sklearn.covariance.EmpiricalCovariance "(sklref에서)") 객체를 데이터에 학습시키는 방법의 예는 [Shrinkage covariance estimation: LedoitWolf vs OAS and max-likelihood](https://scikit-learn.org/stable/auto_examples/covariance/plot_covariance_estimation.html#sphx-glr-auto-examples-covariance-plot-covariance-estimation-py "(sklref에서)")를 참고하세요.

## 2.6.2. 축소 공분산

### 2.6.2.1. 기본 축소

최대 가능도 추정량은 공분산 행렬의 점근적 불편 추정량이지만 공분산 행렬의 고윳값에 대해서는 좋은 추정량이 아니므로, 그 역행렬에서 얻은 정밀도 행렬은 정확하지 않습니다. 때로는 수치적인 이유로 경험적 공분산 행렬의 역행렬을 구할 수 없는 경우도 있습니다. 이런 역행렬 문제를 피하기 위해 경험적 공분산 행렬의 변환인 `축소(shrinkage)`가 도입되었습니다.

scikit-learn에서는 [`shrunk_covariance`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.shrunk_covariance.html#sklearn.covariance.shrunk_covariance "(sklref에서)") 메서드로 미리 계산한 공분산에 이 변환을 (사용자가 정의한 축소 계수로) 직접 적용할 수 있습니다. 또한 [`ShrunkCovariance`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.ShrunkCovariance.html#sklearn.covariance.ShrunkCovariance "(sklref에서)") 객체와 그 [`ShrunkCovariance.fit`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.ShrunkCovariance.html#sklearn.covariance.ShrunkCovariance.fit "(sklref에서)") 메서드로 공분산의 축소 추정량을 데이터에 학습시킬 수 있습니다. 여기서도 결과는 데이터가 중심화되어 있는지에 따라 달라지므로 `assume_centered` 매개변수를 정확하게 사용해야 합니다.

수학적으로 이 축소는 경험적 공분산 행렬의 가장 작은 고윳값과 가장 큰 고윳값 사이의 비율을 줄이는 것입니다. 모든 고윳값을 주어진 오프셋만큼 단순히 이동시키면 되며, 이는 공분산 행렬의 l2 페널티 최대 가능도 추정량을 찾는 것과 같습니다. 실제로 축소는 간단한 볼록 변환으로 귀결됩니다: \(\Sigma_{\rm shrunk} = (1-\alpha)\hat{\Sigma} + \alpha\frac{{\rm Tr}\hat{\Sigma}}{p}\rm Id\).

축소량 \(\alpha\)를 선택하는 것은 편향/분산 절충을 설정하는 것과 같으며, 아래에서 다룹니다.

예제

- [`ShrunkCovariance`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.ShrunkCovariance.html#sklearn.covariance.ShrunkCovariance "(sklref에서)") 객체를 데이터에 학습시키는 방법의 예는 [Shrinkage covariance estimation: LedoitWolf vs OAS and max-likelihood](https://scikit-learn.org/stable/auto_examples/covariance/plot_covariance_estimation.html#sphx-glr-auto-examples-covariance-plot-covariance-estimation-py "(sklref에서)")를 참고하세요.

### 2.6.2.2. Ledoit-Wolf 축소

O. Ledoit와 M. Wolf는 2004년 논문 [[1]](#id3)에서 추정된 공분산 행렬과 실제 공분산 행렬 사이의 평균 제곱 오차를 최소화하는 최적의 축소 계수 \(\alpha\)를 계산하는 공식을 제안했습니다.

공분산 행렬의 Ledoit-Wolf 추정량은 [`sklearn.covariance`](https://scikit-learn.org/stable/api/sklearn.covariance.html#module-sklearn.covariance "(sklref에서)") 패키지의 `ledoit_wolf` 함수로 표본에서 계산하거나, 같은 표본에 [`LedoitWolf`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.LedoitWolf.html#sklearn.covariance.LedoitWolf "(sklref에서)") 객체를 학습시켜 얻을 수 있습니다.

참고

**모집단 공분산 행렬이 등방적인 경우**

샘플의 수가 특성의 수보다 훨씬 많으면 축소가 필요 없을 것으로 예상하게 된다는 점에 유의해야 합니다. 이 직관의 근거는, 모집단 공분산이 완전 랭크이면 샘플 수가 늘어남에 따라 표본 공분산도 양의 정부호가 된다는 것입니다. 그 결과 축소가 필요 없어지며, 방법이 이를 자동으로 처리해야 합니다.

하지만 모집단 공분산이 단위행렬의 배수인 경우 Ledoit-Wolf 절차에서는 그렇지 않습니다. 이 경우 샘플 수가 늘어남에 따라 Ledoit-Wolf 축소 추정값은 1에 가까워집니다. 이는 Ledoit-Wolf 의미에서 공분산 행렬의 최적 추정값이 단위행렬의 배수임을 나타냅니다. 모집단 공분산이 이미 단위행렬의 배수이므로 Ledoit-Wolf 해는 실제로 합리적인 추정값입니다.

예제

- [`LedoitWolf`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.LedoitWolf.html#sklearn.covariance.LedoitWolf "(sklref에서)") 객체를 데이터에 학습시키는 방법과 가능도 측면에서 Ledoit-Wolf 추정량의 성능을 시각화하는 예는 [Shrinkage covariance estimation: LedoitWolf vs OAS and max-likelihood](https://scikit-learn.org/stable/auto_examples/covariance/plot_covariance_estimation.html#sphx-glr-auto-examples-covariance-plot-covariance-estimation-py "(sklref에서)")를 참고하세요.

참고 문헌

[[1](#id2)]

O. Ledoit and M. Wolf, “A Well-Conditioned Estimator for Large-Dimensional
Covariance Matrices”, Journal of Multivariate Analysis, Volume 88, Issue 2,
February 2004, pages 365-411.

### 2.6.2.3. 오라클 근사 축소

데이터가 가우스 분포를 따른다는 가정 아래, Chen et al. [[2]](#id6)은 Ledoit와 Wolf의 공식에서 얻는 것보다 평균 제곱 오차가 더 작은 축소 계수를 선택하기 위한 공식을 유도했습니다. 결과 추정량은 공분산의 오라클 축소 근사 추정량으로 알려져 있습니다.

공분산 행렬의 OAS 추정량은 [`sklearn.covariance`](https://scikit-learn.org/stable/api/sklearn.covariance.html#module-sklearn.covariance "(sklref에서)") 패키지의 `oas` 함수로 표본에서 계산하거나, 같은 표본에 [`OAS`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.OAS.html#sklearn.covariance.OAS "(sklref에서)") 객체를 학습시켜 얻을 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_covariance_estimation_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_covariance_estimation_001.png.webp)](https://scikit-learn.org/stable/auto_examples/covariance/plot_covariance_estimation.html)

축소를 설정할 때의 편향-분산 절충: Ledoit-Wolf 추정량과 OAS 추정량의 선택 비교

참고 문헌

[[2](#id5)]

[“Shrinkage algorithms for MMSE covariance estimation.”,
Chen, Y., Wiesel, A., Eldar, Y. C., & Hero, A. O.
IEEE Transactions on Signal Processing, 58(10), 5016-5029, 2010.](https://arxiv.org/abs/0907.4698)

예제

- [`OAS`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.OAS.html#sklearn.covariance.OAS "(sklref에서)") 객체를 데이터에 학습시키는 방법의 예는 [Shrinkage covariance estimation: LedoitWolf vs OAS and max-likelihood](https://scikit-learn.org/stable/auto_examples/covariance/plot_covariance_estimation.html#sphx-glr-auto-examples-covariance-plot-covariance-estimation-py "(sklref에서)")를 참고하세요.
- 공분산의 [`LedoitWolf`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.LedoitWolf.html#sklearn.covariance.LedoitWolf "(sklref에서)") 추정량과 [`OAS`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.OAS.html#sklearn.covariance.OAS "(sklref에서)") 추정량 사이의 평균 제곱 오차 차이를 시각화하려면 [Ledoit-Wolf vs OAS estimation](https://scikit-learn.org/stable/auto_examples/covariance/plot_lw_vs_oas.html#sphx-glr-auto-examples-covariance-plot-lw-vs-oas-py "(sklref에서)")를 참고하세요.

[![../../../../scikit-learn/_images/sphx_glr_plot_lw_vs_oas_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lw_vs_oas_001.png.webp)](https://scikit-learn.org/stable/auto_examples/covariance/plot_lw_vs_oas.html)

## 2.6.3. 희소 역공분산

공분산 행렬의 역행렬은 흔히 정밀도 행렬이라고 하며 편상관 행렬에 비례합니다. 이는 부분 독립 관계를 나타냅니다. 다시 말해 두 특성이 다른 특성들을 조건으로 독립이면 정밀도 행렬의 해당 계수는 0이 됩니다. 그래서 희소한 정밀도 행렬을 추정하는 것이 타당합니다. 데이터에서 독립 관계를 학습함으로써 공분산 행렬의 추정 조건이 더 좋아지기 때문입니다. 이를 *공분산 선택*이라고 합니다.

`n_samples`가 `n_features`와 비슷하거나 더 작은 소표본 상황에서는 희소 역공분산 추정량이 축소 공분산 추정량보다 더 잘 작동하는 경향이 있습니다. 하지만 반대 상황이나 상관이 매우 큰 데이터에서는 수치적으로 불안정할 수 있습니다. 또한 축소 추정량과 달리 희소 추정량은 대각선 밖의 구조를 복원할 수 있습니다.

[`GraphicalLasso`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.GraphicalLasso.html#sklearn.covariance.GraphicalLasso "(sklref에서)") 추정기는 l1 페널티를 사용해 정밀도 행렬에 희소성을 강제합니다. `alpha` 매개변수가 클수록 정밀도 행렬이 더 희소해집니다. 대응하는 [`GraphicalLassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.GraphicalLassoCV.html#sklearn.covariance.GraphicalLassoCV "(sklref에서)") 객체는 교차 검증을 사용해 `alpha` 매개변수를 자동으로 설정합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_sparse_cov_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_sparse_cov_001.png.webp)](https://scikit-learn.org/stable/auto_examples/covariance/plot_sparse_cov.html)

*표본이 매우 작은 설정에서 공분산 행렬과 정밀도 행렬의 최대 가능도, 축소, 희소 추정값 비교.*

참고

**구조 복원**

데이터의 상관관계에서 그래프 구조를 복원하는 것은 어려운 일입니다. 이런 복원에 관심이 있다면 다음을 기억하세요.

- 공분산 행렬보다 상관 행렬에서 복원하기가 더 쉽습니다. [`GraphicalLasso`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.GraphicalLasso.html#sklearn.covariance.GraphicalLasso "(sklref에서)")를 실행하기 전에 관측값을 표준화하세요
- 기저 그래프에 평균적인 노드보다 연결이 훨씬 많은 노드가 있으면 알고리즘이 그 연결 중 일부를 놓치게 됩니다.
- 기저 그래프의 간선 수에 비해 관측값의 수가 많지 않으면 그래프를 복원할 수 없습니다.
- 복원 조건이 유리하더라도, (예를 들어 [`GraphicalLassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.GraphicalLassoCV.html#sklearn.covariance.GraphicalLassoCV "(sklref에서)") 객체를 사용해) 교차 검증으로 선택한 alpha 매개변수는 간선을 너무 많이 선택하게 됩니다. 하지만 관련 있는 간선은 관련 없는 간선보다 가중치가 더 큽니다.

수학적 정식화는 다음과 같습니다.

\[\hat{K} = \mathrm{argmin}_K \big(
\mathrm{tr} S K - \mathrm{log} \mathrm{det} K
+ \alpha \|K\|_1
\big)\]

여기서 \(K\)는 추정할 정밀도 행렬이고 \(S\)는 표본 공분산 행렬입니다. \(\|K\|_1\)은 \(K\)의 대각선 밖 계수의 절댓값 합입니다. 이 문제를 푸는 데 사용하는 알고리즘은 Friedman 2008 Biostatistics 논문의 GLasso 알고리즘입니다. R의 `glasso` 패키지에 있는 것과 같은 알고리즘입니다.

예제

- [Sparse inverse covariance estimation](https://scikit-learn.org/stable/auto_examples/covariance/plot_sparse_cov.html#sphx-glr-auto-examples-covariance-plot-sparse-cov-py "(sklref에서)"): 합성 데이터에서 구조를 어느 정도 복원하는 것을 보여 주고 다른 공분산 추정기와 비교하는 예.
- [Visualizing the stock market structure](https://scikit-learn.org/stable/auto_examples/applications/plot_stock_market.html#sphx-glr-auto-examples-applications-plot-stock-market-py "(sklref에서)"): 실제 주식 시장 데이터에서 어떤 종목이 가장 많이 연결되어 있는지 찾는 예.

참고 문헌

- Friedman et al, [“Sparse inverse covariance estimation with the
  graphical lasso”](https://biostatistics.oxfordjournals.org/content/9/3/432.short),
  Biostatistics 9, pp 432, 2008

## 2.6.4. 강건한 공분산 추정

실제 데이터셋에는 측정 오류나 기록 오류가 있는 경우가 많습니다. 정상적이지만 흔하지 않은 관측값도 다양한 이유로 나타날 수 있습니다. 매우 드문 관측값을 이상치라고 합니다. 위에서 제시한 경험적 공분산 추정기와 축소 공분산 추정기는 데이터의 이상치에 매우 민감합니다. 따라서 실제 데이터셋의 공분산을 추정할 때는 강건한 공분산 추정기를 사용해야 합니다. 또는 강건한 공분산 추정기를 사용해 이상치 탐지를 수행하고, 이후의 데이터 처리에 따라 일부 관측값을 버리거나 가중치를 낮출 수 있습니다.

`sklearn.covariance` 패키지는 공분산의 강건한 추정기인 최소 공분산 행렬식(Minimum Covariance Determinant) [[3]](#id11)을 구현합니다.

### 2.6.4.1. 최소 공분산 행렬식

최소 공분산 행렬식 추정기는 P.J. Rousseeuw가 [[3]](#id11)에서 도입한, 데이터셋 공분산의 강건한 추정기입니다. 이상치가 아닌 “좋은” 관측값의 주어진 비율(h)을 찾아 그 경험적 공분산 행렬을 계산하는 것이 기본 발상입니다. 그런 다음 수행한 관측값 선택을 보상하기 위해 이 경험적 공분산 행렬의 스케일을 조정합니다(“일치성 단계”). 최소 공분산 행렬식 추정값을 계산한 다음에는 마할라노비스 거리에 따라 관측값에 가중치를 부여해, 데이터셋 공분산 행렬의 재가중 추정값을 얻을 수 있습니다(“재가중 단계”).

Rousseeuw와 Van Driessen [[4]](#id12)은 최소 공분산 행렬식을 계산하기 위해 FastMCD 알고리즘을 개발했습니다. 이 알고리즘은 scikit-learn에서 MCD 객체를 데이터에 학습시킬 때 사용됩니다. FastMCD 알고리즘은 데이터셋 위치의 강건한 추정값도 동시에 계산합니다.

원시 추정값은 [`MinCovDet`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.MinCovDet.html#sklearn.covariance.MinCovDet "(sklref에서)") 강건 공분산 추정기 객체의 `raw_location_` 어트리뷰트와 `raw_covariance_` 어트리뷰트로 접근할 수 있습니다.

참고 문헌

[3]
([1](#id8),[2](#id9))

P. J. Rousseeuw. Least median of squares regression.
J. Am Stat Ass, 79:871, 1984.

[[4](#id10)]

A Fast Algorithm for the Minimum Covariance Determinant Estimator,
1999, American Statistical Association and the American Society
for Quality, TECHNOMETRICS.

예제

- [`MinCovDet`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.MinCovDet.html#sklearn.covariance.MinCovDet "(sklref에서)") 객체를 데이터에 학습시키는 방법과 이상치가 있어도 추정값이 정확하게 유지되는 것을 보여 주는 예는 [Robust vs Empirical covariance estimate](https://scikit-learn.org/stable/auto_examples/covariance/plot_robust_vs_empirical_covariance.html#sphx-glr-auto-examples-covariance-plot-robust-vs-empirical-covariance-py "(sklref에서)")를 참고하세요.
- 마할라노비스 거리 측면에서 [`EmpiricalCovariance`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.EmpiricalCovariance.html#sklearn.covariance.EmpiricalCovariance "(sklref에서)") 공분산 추정기와 [`MinCovDet`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.MinCovDet.html#sklearn.covariance.MinCovDet "(sklref에서)") 공분산 추정기의 차이를 시각화하려면(따라서 정밀도 행렬의 더 나은 추정값도 얻습니다) [Robust covariance estimation and Mahalanobis distances relevance](https://scikit-learn.org/stable/auto_examples/covariance/plot_mahalanobis_distances.html#sphx-glr-auto-examples-covariance-plot-mahalanobis-distances-py "(sklref에서)")를 참고하세요.

---

| 이상치가 위치와 공분산 추정값에 미치는 영향 | 마할라노비스 거리를 사용해 정상치와 이상치 분리하기 |
| --- | --- |
| [robust_vs_emp](https://scikit-learn.org/stable/auto_examples/covariance/plot_robust_vs_empirical_covariance.html) | [mahalanobis](https://scikit-learn.org/stable/auto_examples/covariance/plot_mahalanobis_distances.html) |
