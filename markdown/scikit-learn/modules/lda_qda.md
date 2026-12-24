<!-- 원문: https://scikit-learn.org/stable/modules/lda_qda.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.2. 선형 판별 분석과 이차 판별 분석

선형 판별 분석([`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)"))과 이차 판별 분석([`QuadraticDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis.html#sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis "(sklref에서)"))은 이름에서 알 수 있듯이 각각 선형 결정 경계면과 이차 결정 경계면을 갖는 두 가지 고전적인 분류기입니다.

이 분류기들은 쉽게 계산할 수 있는 닫힌 형식의 해가 있고, 본질적으로 다중 클래스를 지원하며, 실무에서 잘 작동하는 것으로 입증되었고, 조정할 하이퍼파라미터가 없어서 매력적입니다.

**[![ldaqda](../../../scikit-learn/_images/sphx_glr_plot_lda_qda_001.png.webp)](https://scikit-learn.org/stable/auto_examples/classification/plot_lda_qda.html)**

이 그래프는 선형 판별 분석과 이차 판별 분석의 결정 경계를 보여 줍니다. 아래쪽 행은 선형 판별 분석이 선형 경계만 학습할 수 있는 반면, 이차 판별 분석은 이차 경계를 학습할 수 있어 더 유연하다는 것을 보여 줍니다.

예제

- [Linear and Quadratic Discriminant Analysis with covariance ellipsoid](https://scikit-learn.org/stable/auto_examples/classification/plot_lda_qda.html#sphx-glr-auto-examples-classification-plot-lda-qda-py "(sklref에서)"): 합성 데이터에서 LDA와 QDA를 비교합니다.

## 1.2.1. 선형 판별 분석을 사용한 차원 축소

[`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)")는 클래스 사이의 분리를 최대화하는 방향(정확한 의미는 아래의 수학 절에서 설명합니다)으로 이루어진 선형 부분 공간에 입력 데이터를 투영해 지도 차원 축소를 수행하는 데 사용할 수 있습니다. 출력의 차원은 반드시 클래스 수보다 작으므로, 일반적으로 상당히 강한 차원 축소이며 다중 클래스 설정에서만 의미가 있습니다.

이는 `transform` 메서드에 구현되어 있습니다. 원하는 차원은 `n_components` 매개변수로 설정할 수 있습니다. 이 매개변수는 `fit` 메서드와 `predict` 메서드에 영향을 주지 않습니다.

예제

- [Comparison of LDA and PCA 2D projection of Iris dataset](https://scikit-learn.org/stable/auto_examples/decomposition/plot_pca_vs_lda.html#sphx-glr-auto-examples-decomposition-plot-pca-vs-lda-py "(sklref에서)"): Iris 데이터셋의 차원 축소에서 LDA와 PCA를 비교합니다

## 1.2.2. LDA와 QDA 분류기의 수학적 정식화

LDA와 QDA는 모두 각 클래스 \(k\)에 대해 데이터의 클래스 조건부 분포 \(P(X|y=k)\)를 모델링하는 간단한 확률 모델에서 유도할 수 있습니다. 그러면 각 훈련 샘플 \(x \in \mathbb{R}^d\)에 대해 베이즈 규칙을 사용해 예측을 얻을 수 있습니다.

\[P(y=k | x) = \frac{P(x | y=k) P(y=k)}{P(x)} = \frac{P(x | y=k) P(y = k)}{ \sum_{l} P(x | y=l) \cdot P(y=l)}\]

그리고 이 사후 확률을 최대화하는 클래스 \(k\)를 선택합니다.

더 구체적으로, 선형 및 이차 판별 분석에서 \(P(x|y)\)는 다음 밀도를 갖는 다변량 가우스 분포로 모델링됩니다.

\[P(x | y=k) = \frac{1}{(2\pi)^{d/2} |\Sigma_k|^{1/2}}\exp\left(-\frac{1}{2} (x-\mu_k)^T \Sigma_k^{-1} (x-\mu_k)\right)\]

여기서 \(d\)는 특성의 수입니다.

### 1.2.2.1. QDA

위 모델에 따르면 사후 확률의 로그는 다음과 같습니다.

\[\begin{split}\log P(y=k | x) &= \log P(x | y=k) + \log P(y = k) + Cst \\
&= -\frac{1}{2} \log |\Sigma_k| -\frac{1}{2} (x-\mu_k)^T \Sigma_k^{-1} (x-\mu_k) + \log P(y = k) + Cst,\end{split}\]

여기서 상수항 \(Cst\)는 가우스 분포에서 나오는 다른 상수항과 함께 분모 \(P(x)\)에 해당합니다. 예측 클래스는 이 로그 사후 확률을 최대화하는 클래스입니다.

참고

**가우스 나이브 베이즈와의 관계**

QDA 모델에서 공분산 행렬이 대각 행렬이라고 가정하면 각 클래스에서 입력이 조건부 독립이라고 가정하는 것이며, 그 결과로 얻는 분류기는 가우스 나이브 베이즈 분류기 [`naive_bayes.GaussianNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.GaussianNB.html#sklearn.naive_bayes.GaussianNB "(sklref에서)")와 동등합니다.

### 1.2.2.2. LDA

LDA는 QDA의 특수한 경우로, 각 클래스의 가우스 분포가 같은 공분산 행렬을 공유한다고, 즉 모든 \(k\)에 대해 \(\Sigma_k = \Sigma\)라고 가정합니다. 그러면 로그 사후 확률은 다음과 같이 줄어듭니다.

\[\log P(y=k | x) = -\frac{1}{2} (x-\mu_k)^T \Sigma^{-1} (x-\mu_k) + \log P(y = k) + Cst.\]

\((x-\mu_k)^T \Sigma^{-1} (x-\mu_k)\) 항은 샘플 \(x\)와 평균 \(\mu_k\) 사이의 [마할라노비스 거리](https://en.wikipedia.org/wiki/Mahalanobis_distance)에 해당합니다. 마할라노비스 거리는 각 특성의 분산도 고려하면서 \(x\)가 \(\mu_k\)에 얼마나 가까운지를 알려 줍니다. 따라서 LDA는 클래스 사전 확률도 고려하면서, 마할라노비스 거리 기준으로 평균이 가장 가까운 클래스에 \(x\)를 할당하는 것으로 해석할 수 있습니다.

LDA의 로그 사후 확률은 다음과 같이 쓸 수도 있습니다 [[3]](#id7).

\[\log P(y=k | x) = \omega_k^T x + \omega_{k0} + Cst.\]

여기서 \(\omega_k = \Sigma^{-1} \mu_k\)이고 \(\omega_{k0} = -\frac{1}{2} \mu_k^T\Sigma^{-1}\mu_k + \log P (y = k)\)입니다. 이 값들은 각각 `coef_` 어트리뷰트와 `intercept_` 어트리뷰트에 해당합니다.

위 식에서 LDA가 선형 결정 경계면을 갖는다는 것이 분명합니다. QDA의 경우 가우스 분포의 공분산 행렬 \(\Sigma_k\)에 대한 가정이 없으므로 이차 결정 경계면이 됩니다. 자세한 내용은 [[1]](#id5)을 참고하세요.

## 1.2.3. LDA 차원 축소의 수학적 정식화

먼저 K개의 평균 \(\mu_k\)는 \(\mathbb{R}^d\)의 벡터이며, 차원이 최대 \(K - 1\)인 아핀 부분 공간 \(H\)에 놓여 있습니다(점 2개는 직선 위에, 점 3개는 평면 위에 놓이는 식입니다).

앞서 언급했듯이 LDA는 클래스 사전 확률도 고려하면서, 평균 \(\mu_k\)가 마할라노비스 거리 기준으로 가장 가까운 클래스에 \(x\)를 할당하는 것으로 해석할 수 있습니다. 또는 LDA는 공분산 행렬이 단위 행렬이 되도록 먼저 데이터를 *구면화*(sphering)한 다음, (여전히 클래스 사전 확률을 고려하면서) 유클리드 거리 기준으로 가장 가까운 평균에 \(x\)를 할당하는 것과 동등합니다.

이 d차원 공간에서 유클리드 거리를 계산하는 것은 먼저 데이터 포인트를 \(H\)에 투영하고 거기서 거리를 계산하는 것과 동등합니다(다른 차원은 거리 측면에서 각 클래스에 똑같이 기여하기 때문입니다). 다시 말해 원래 공간에서 \(x\)가 \(\mu_k\)에 가장 가까우면 \(H\)에서도 마찬가지입니다. 이는 LDA 분류기에 \(K-1\)차원 공간으로의 선형 투영을 통한 차원 축소가 암묵적으로 들어 있음을 보여 줍니다.

투영 뒤에 \(\mu^*_k\)의 분산을 최대화하는 선형 부분 공간 \(H_L\)에 투영하면 차원을 선택한 \(L\)까지 더 줄일 수 있습니다(사실상 변환된 클래스 평균 \(\mu^*_k\)에 대해 일종의 PCA를 하는 셈입니다). 이 \(L\)은 [`transform`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis.transform "(sklref에서)") 메서드에서 사용하는 `n_components` 매개변수에 해당합니다. 자세한 내용은 [[1]](#id5)을 참고하세요.

## 1.2.4. 축소와 공분산 추정기

축소(shrinkage)는 훈련 샘플 수가 특성 수에 비해 적은 상황에서 공분산 행렬 추정을 개선하는 데 쓰이는 규제의 한 형태입니다. 이 시나리오에서 경험적 표본 공분산은 좋지 않은 추정량이며, 축소는 분류기의 일반화 성능을 개선하는 데 도움이 됩니다. 축소 LDA는 [`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)") 클래스(또는 [`QuadraticDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis.html#sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis "(sklref에서)"))의 `shrinkage` 매개변수를 `'auto'`로 설정해 사용할 수 있습니다. 이렇게 하면 Ledoit과 Wolf가 도입한 보조정리 [[2]](#id6)에 따라 최적의 축소 매개변수를 해석적으로 자동 결정합니다. 현재 축소는 `solver` 매개변수를 `'lsqr'`이나 `'eigen'`으로 설정했을 때만 작동합니다(QDA에는 `'eigen'`만 구현되어 있습니다).

`shrinkage` 매개변수는 0과 1 사이의 값으로 직접 설정할 수도 있습니다. 특히 0은 축소가 없음(경험적 공분산 행렬을 사용한다는 뜻)에 해당하고, 1은 완전한 축소(분산의 대각 행렬을 공분산 행렬의 추정값으로 사용한다는 뜻)에 해당합니다. 이 매개변수를 두 극단 사이의 값으로 설정하면 공분산 행렬의 축소된 버전을 추정합니다.

공분산의 축소 Ledoit-Wolf 추정량이 항상 최선의 선택은 아닙니다. 예를 들어 데이터가 정규 분포를 따른다면, Oracle Approximating Shrinkage 추정량 [`sklearn.covariance.OAS`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.OAS.html#sklearn.covariance.OAS "(sklref에서)")는 `shrinkage="auto"`에서 사용하는 Ledoit과 Wolf의 공식보다 더 작은 평균 제곱 오차를 냅니다. LDA와 QDA에서는 데이터가 클래스를 조건으로 가우스 분포를 따른다고 가정합니다. 이 가정이 성립하면 OAS 공분산 추정량과 함께 LDA와 QDA를 사용하는 것이 Ledoit-Wolf 추정량이나 경험적 공분산 추정량을 사용하는 것보다 더 좋은 분류 정확도를 냅니다.

공분산 추정기는 [`discriminant_analysis.LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)") 클래스와 [`discriminant_analysis.QuadraticDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis.html#sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis "(sklref에서)") 클래스의 `covariance_estimator` 매개변수로 선택할 수 있습니다. 공분산 추정기에는 [`sklearn.covariance`](https://scikit-learn.org/stable/api/sklearn.covariance.html#module-sklearn.covariance "(sklref에서)") 모듈의 모든 공분산 추정기처럼 [fit](../glossary.md#term-fit) 메서드와 `covariance_` 어트리뷰트가 있어야 합니다.

**[![shrinkage](../../../scikit-learn/_images/sphx_glr_plot_lda_001.png.webp)](https://scikit-learn.org/stable/auto_examples/classification/plot_lda.html)**

예제

- [Normal, Ledoit-Wolf and OAS Linear Discriminant Analysis for classification](https://scikit-learn.org/stable/auto_examples/classification/plot_lda.html#sphx-glr-auto-examples-classification-plot-lda-py "(sklref에서)"): 경험적, Ledoit-Wolf, OAS 공분산 추정기를 사용한 LDA 분류기를 비교합니다.

## 1.2.5. 추정 알고리즘

LDA와 QDA를 사용하려면 클래스 사전 확률 \(P(y=k)\), 클래스 평균 \(\mu_k\), 공분산 행렬에 따라 달라지는 로그 사후 확률을 계산해야 합니다.

‘svd’ 솔버는 [`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)")와 [`QuadraticDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis.html#sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis "(sklref에서)")에 사용되는 기본 솔버입니다. 분류와 (LDA의 경우) 변환을 모두 수행할 수 있습니다. 공분산 행렬 계산에 의존하지 않으므로 특성 수가 많은 상황에서는 ‘svd’ 솔버가 더 나을 수 있습니다. ‘svd’ 솔버는 축소와 함께 사용할 수 없습니다. QDA에서 SVD 솔버를 사용하는 것은, 공분산 행렬 \(\Sigma_k\)가 정의상 \(\frac{1}{n} X_k^TX_k = \frac{1}{n} V S^2 V^T\)와 같다는 사실에 근거합니다. 여기서 \(V\)는 (중심화된) 행렬의 SVD \(X_k = U S V^T\)에서 나옵니다. \(\Sigma\)를 명시적으로 계산하지 않고도 위의 로그 사후 확률을 계산할 수 있다는 것이 밝혀졌습니다. \(X\)의 SVD를 통해 \(S\)와 \(V\)를 계산하는 것으로 충분합니다. LDA의 경우 두 개의 SVD를 계산합니다. 중심화된 입력 행렬 \(X\)의 SVD와 클래스별 평균 벡터의 SVD입니다.

`'lsqr'` 솔버는 분류에만 작동하는 효율적인 알고리즘입니다. 공분산 행렬 \(\Sigma\)를 명시적으로 계산해야 하며, 축소와 사용자 정의 공분산 추정기를 지원합니다. 이 솔버는 \(\Sigma \omega = \mu_k\)를 풀어 계수 \(\omega_k = \Sigma^{-1}\mu_k\)를 계산하므로, 역행렬 \(\Sigma^{-1}\)을 명시적으로 계산하지 않습니다.

[`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)")의 `'eigen'` 솔버는 클래스 간 산포와 클래스 내 산포의 비율을 최적화하는 데 기반합니다. 분류와 변환에 모두 사용할 수 있으며 축소를 지원합니다. [`QuadraticDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis.html#sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis "(sklref에서)")의 경우 `'eigen'` 솔버는 각 클래스 공분산 행렬의 고윳값과 고유벡터 계산에 기반합니다. 이 솔버를 쓰면 분류에 축소를 사용할 수 있습니다. 하지만 `'eigen'` 솔버는 공분산 행렬을 계산해야 하므로 특성 수가 많은 상황에는 적합하지 않을 수 있습니다.

참고 문헌

[1]
([1](#id2),[2](#id3))

“The Elements of Statistical Learning”, Hastie T., Tibshirani R.,
Friedman J., Section 4.3, p.106-119, 2008.

[[2](#id4)]

Ledoit O, Wolf M. Honey, I Shrunk the Sample Covariance Matrix.
The Journal of Portfolio Management 30(4), 110-119, 2004.

[[3](#id1)]

R. O. Duda, P. E. Hart, D. G. Stork. Pattern Classification
(Second Edition), section 2.6.2.
