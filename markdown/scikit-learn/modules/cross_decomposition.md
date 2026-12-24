<!-- 원문: https://scikit-learn.org/stable/modules/cross_decomposition.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.8. 교차 분해

교차 분해 모듈에는 “부분 최소제곱(Partial Least Squares)” 계열에 속하는, 차원 축소와 회귀를 위한 **지도** 추정기가 들어 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_compare_cross_decomposition_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_compare_cross_decomposition_001.png.webp)](https://scikit-learn.org/stable/auto_examples/cross_decomposition/plot_compare_cross_decomposition.html)

교차 분해 알고리즘은 두 행렬(X와 Y) 사이의 근본적인 관계를 찾습니다. 이 두 공간의 공분산 구조를 모델링하는 잠재 변수 접근법입니다. Y 공간에서 최대 다차원 분산 방향을 설명하는 X 공간의 다차원 방향을 찾으려고 합니다. 다시 말해 PLS는 `transformed(X)`와 `transformed(Y)` 사이의 공분산이 최대가 되도록 `X`와 `Y`를 모두 더 낮은 차원의 부분 공간에 투영합니다.

PLS는 [주성분 회귀](https://en.wikipedia.org/wiki/Principal_component_regression)(PCR)와 유사점이 있습니다. PCR에서는 먼저 샘플을 더 낮은 차원의 부분 공간에 투영하고 `transformed(X)`를 사용해 타깃 `y`를 예측합니다. PCR의 문제 하나는 차원 축소가 비지도 방식이어서 중요한 변수를 잃을 수 있다는 것입니다. PCR은 분산이 가장 큰 특성을 유지하지만, 분산이 작은 특성이 타깃 예측에 관련이 있을 수도 있습니다. 어떤 의미에서 PLS는 같은 종류의 차원 축소를 하되 타깃 `y`를 고려합니다. 이 사실은 다음 예제에서 볼 수 있습니다: * [Principal Component Regression vs Partial Least Squares Regression](https://scikit-learn.org/stable/auto_examples/cross_decomposition/plot_pcr_vs_pls.html#sphx-glr-auto-examples-cross-decomposition-plot-pcr-vs-pls-py "(sklref에서)").

CCA를 제외하면 PLS 추정기는 예측 변수 행렬에 관측값보다 변수가 더 많을 때와 특성 사이에 다중공선성이 있을 때 특히 적합합니다. 반면 표준 선형 회귀는 규제하지 않으면 이런 경우에 실패합니다.

이 모듈에 포함된 클래스는 [`PLSRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSRegression.html#sklearn.cross_decomposition.PLSRegression "(sklref에서)"), [`PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)"), [`CCA`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.CCA.html#sklearn.cross_decomposition.CCA "(sklref에서)"), [`PLSSVD`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSSVD.html#sklearn.cross_decomposition.PLSSVD "(sklref에서)")입니다

## 1.8.1. PLSCanonical

여기서는 [`PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)")에서 사용하는 알고리즘을 설명합니다. 다른 추정기는 이 알고리즘의 변형을 사용하며 아래에서 자세히 설명합니다. 이 알고리즘들에 관한 더 자세한 내용과 비교는 [[1]](#id6) 절을 권장합니다. [[1]](#id6)에서 [`PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)")은 “PLSW2A”에 해당합니다.

두 중심화 행렬 \(X \in \mathbb{R}^{n \times d}\)와 \(Y \in \mathbb{R}^{n \times t}\), 성분의 수 \(K\)가 주어지면 [`PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)")은 다음과 같이 진행합니다.

\(X_1\)을 \(X\)로, \(Y_1\)을 \(Y\)로 설정합니다. 그런 다음 각 \(k \in [1, K]\)에 대해 다음을 수행합니다.

- a) 교차 공분산 행렬 \(C = X_k^T Y_k\)의 첫 번째 왼쪽 특이 벡터 \(u_k \in \mathbb{R}^d\)와 오른쪽 특이 벡터 \(v_k \in \mathbb{R}^t\)를 계산합니다. \(u_k\)와 \(v_k\)를 *가중치*라고 합니다. 정의에 따라 \(u_k\)와 \(v_k\)는 투영된 \(X_k\)와 투영된 타깃 사이의 공분산, 즉 \(\text{Cov}(X_k u_k, Y_k v_k)\)를 최대화하도록 선택됩니다.
- b) \(X_k\)와 \(Y_k\)를 특이 벡터에 투영해 *점수*를 얻습니다: \(\xi_k = X_k u_k\)와 \(\omega_k = Y_k v_k\)
- c) \(X_k\)를 \(\xi_k\)에 회귀시킵니다. 즉 랭크 1 행렬 \(\xi_k \gamma_k^T\)가 \(X_k\)에 가능한 한 가까워지는 벡터 \(\gamma_k \in \mathbb{R}^d\)를 찾습니다. \(Y_k\)와 \(\omega_k\)에 대해서도 같은 작업을 해 \(\delta_k\)를 얻습니다. 벡터 \(\gamma_k\)와 \(\delta_k\)를 *적재값(loadings)*이라고 합니다.
- d) \(X_k\)와 \(Y_k\)를 *수축(deflate)*시킵니다. 즉 랭크 1 근사를 뺍니다. \(X_{k+1} = X_k - \xi_k \gamma_k^T\)이고 \(Y_{k + 1} = Y_k - \omega_k \delta_k^T\)입니다.

마지막에는 \(X\)를 랭크 1 행렬의 합으로 근사하게 됩니다. \(X = \Xi \Gamma^T\)이며, \(\Xi \in \mathbb{R}^{n \times K}\)는 열에 점수를, \(\Gamma^T \in \mathbb{R}^{K \times d}\)는 행에 적재값을 담습니다. \(Y\)도 마찬가지로 \(Y = \Omega \Delta^T\)입니다.

점수 행렬 \(\Xi\)와 \(\Omega\)는 각각 훈련 데이터 \(X\)와 \(Y\)의 투영에 해당합니다.

*a)* 단계는 두 가지 방법으로 수행할 수 있습니다. \(C\)의 전체 SVD를 계산하고 특잇값이 가장 큰 특이 벡터만 남기거나, 거듭제곱법([[1]](#id6)의 11.3절 참고)을 사용해 특이 벡터를 직접 계산하는 것입니다. 후자는 `algorithm` 매개변수의 `'nipals'` 옵션에 해당합니다.

데이터 변환하기

\(X\)를 \(\bar{X}\)로 변환하려면 \(\bar{X} = XP\)가 되는 투영 행렬 \(P\)를 찾아야 합니다. 훈련 데이터에 대해 \(\Xi = XP\)이고 \(X = \Xi \Gamma^T\)임을 알고 있습니다. \(U\)를 \(u_k\)가 열인 행렬이라 하고 \(P = U(\Gamma^T U)^{-1}\)로 놓으면, 원하는 대로 \(XP = X U(\Gamma^T U)^{-1} = \Xi (\Gamma^T U) (\Gamma^T U)^{-1} = \Xi\)가 됩니다. 회전 행렬 \(P\)는 `x_rotations_` 어트리뷰트에서 접근할 수 있습니다.

마찬가지로 \(Y\)는 `y_rotations_` 어트리뷰트로 접근하는 회전 행렬 \(V(\Delta^T V)^{-1}\)을 사용해 변환할 수 있습니다.

타깃 `Y` 예측하기

어떤 데이터 \(X\)의 타깃을 예측하기 위해 \(Y = X\beta\)가 되는 계수 행렬 \(\beta \in R^{d \times t}\)를 찾습니다.

\(\Omega = \alpha \Xi\)가 되는 \(\alpha \in \mathbb{R}\)을 계산해, 변환된 타깃 \(\Omega\)를 변환된 샘플 \(\Xi\)의 함수로 예측하려는 것이 기본 발상입니다.

그러면 \(Y = \Omega \Delta^T = \alpha \Xi \Delta^T\)이고, \(\Xi\)는 변환된 훈련 데이터이므로 \(Y = X \alpha P \Delta^T\)이며, 그 결과 계수 행렬은 \(\beta = \alpha P \Delta^T\)입니다.

\(\beta\)는 `coef_` 어트리뷰트를 통해 접근할 수 있습니다.

## 1.8.2. PLSSVD

[`PLSSVD`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSSVD.html#sklearn.cross_decomposition.PLSSVD "(sklref에서)")는 앞서 설명한 [`PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)")의 단순화된 버전입니다. 행렬 \(X_k\)와 \(Y_k\)를 반복적으로 수축시키는 대신 [`PLSSVD`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSSVD.html#sklearn.cross_decomposition.PLSSVD "(sklref에서)")는 \(C = X^TY\)의 SVD를 *한 번*만 계산하고, 가장 큰 특잇값에 해당하는 `n_components`개의 특이 벡터를 `x_weights_` 어트리뷰트와 `y_weights_` 어트리뷰트에 해당하는 행렬 `U`와 `V`에 저장합니다. 여기서 변환된 데이터는 단순히 `transformed(X) = XU`와 `transformed(Y) = YV`입니다.

`n_components == 1`이면 [`PLSSVD`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSSVD.html#sklearn.cross_decomposition.PLSSVD "(sklref에서)")와 [`PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)")은 완전히 동등합니다.

## 1.8.3. PLSRegression

[`PLSRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSRegression.html#sklearn.cross_decomposition.PLSRegression "(sklref에서)") 추정기는 `algorithm='nipals'`인 [`PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)")과 비슷하지만 중요한 차이가 2가지 있습니다.

- \(u_k\)와 \(v_k\)를 계산하는 거듭제곱법의 a) 단계에서 \(v_k\)를 정규화하지 않습니다.
- c) 단계에서 타깃 \(Y_k\)를 \(Y_k\)의 투영(즉 \(\omega_k\)) 대신 \(X_k\)의 투영(즉 \(\xi_k\))을 사용해 근사합니다. 다시 말해 적재값 계산이 다릅니다. 그 결과 d) 단계의 수축도 영향을 받습니다.

이 두 가지 수정은 `predict`와 `transform`의 출력에 영향을 주므로 [`PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)")과 같지 않습니다. 또한 [`PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)")에서는 성분의 수가 `min(n_samples, n_features, n_targets)`로 제한되지만, 여기서는 \(X^TX\)의 랭크, 즉 `min(n_samples, n_features)`로 제한됩니다.

[`PLSRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSRegression.html#sklearn.cross_decomposition.PLSRegression "(sklref에서)")은 PLS1(단일 타깃)과 PLS2(다중 타깃)로도 알려져 있습니다. [`Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)")와 마찬가지로 [`PLSRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSRegression.html#sklearn.cross_decomposition.PLSRegression "(sklref에서)")은 규제된 선형 회귀의 한 형태로, 성분의 수가 규제의 강도를 제어합니다.

## 1.8.4. 정준 상관 분석

정준 상관 분석은 PLS보다 먼저 독립적으로 개발되었습니다. 하지만 [`CCA`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.CCA.html#sklearn.cross_decomposition.CCA "(sklref에서)")는 PLS의 특수한 경우이며 문헌에서 “모드 B”의 PLS에 해당한다는 것이 밝혀졌습니다.

[`CCA`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.CCA.html#sklearn.cross_decomposition.CCA "(sklref에서)")는 a) 단계의 거듭제곱법에서 가중치 \(u_k\)와 \(v_k\)를 계산하는 방식이 [`PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)")과 다릅니다. 자세한 내용은 [[1]](#id6)의 10절에서 찾을 수 있습니다.

[`CCA`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.CCA.html#sklearn.cross_decomposition.CCA "(sklref에서)")에는 \(X_k^TX_k\)와 \(Y_k^TY_k\)의 역행렬 계산이 포함되므로, 특성이나 타깃의 수가 샘플 수보다 많으면 이 추정기가 불안정할 수 있습니다.

참고 문헌

[1]
([1](#id2),[2](#id3),[3](#id4),[4](#id5))

[A survey of Partial Least Squares (PLS) methods, with emphasis on the two-block
case](https://stat.uw.edu/sites/default/files/files/reports/2000/tr371.pdf),
JA Wegelin

예제

- [Compare cross decomposition methods](https://scikit-learn.org/stable/auto_examples/cross_decomposition/plot_compare_cross_decomposition.html#sphx-glr-auto-examples-cross-decomposition-plot-compare-cross-decomposition-py "(sklref에서)")
- [Principal Component Regression vs Partial Least Squares Regression](https://scikit-learn.org/stable/auto_examples/cross_decomposition/plot_pcr_vs_pls.html#sphx-glr-auto-examples-cross-decomposition-plot-pcr-vs-pls-py "(sklref에서)")
