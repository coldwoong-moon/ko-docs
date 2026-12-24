<!-- 원문: https://scikit-learn.org/stable/modules/sgd.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.5. 확률적 경사 하강법

**확률적 경사 하강법(SGD)**은 (선형) [서포트 벡터 머신](https://en.wikipedia.org/wiki/Support_vector_machine)이나 [로지스틱 회귀](https://en.wikipedia.org/wiki/Logistic_regression) 같은 볼록 손실 함수 아래에서 선형 분류기와 회귀기를 학습시키는 간단하면서도 매우 효율적인 접근법입니다. SGD는 머신러닝 커뮤니티에 오래전부터 있었지만, 대규모 학습의 맥락에서 상당한 관심을 받은 것은 최근의 일입니다.

SGD는 텍스트 분류와 자연어 처리에서 자주 만나는 대규모의 희소한 머신러닝 문제에 성공적으로 적용되어 왔습니다. 데이터가 희소하다면 이 모듈의 분류기는 훈련 예제가 \(10^5\)개를 넘고 특성이 \(10^5\)개를 넘는 문제로도 쉽게 확장됩니다.

엄밀히 말하면 SGD는 최적화 기법일 뿐이며 특정 머신러닝 모델 계열에 해당하지 않습니다. 모델을 훈련하는 *방법*일 뿐입니다. [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")나 [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)") 인스턴스에 대해 scikit-learn API에는, 아마도 다른 최적화 기법을 사용하는 동등한 추정기가 있는 경우가 많습니다. 예를 들어 `SGDClassifier(loss='log_loss')`를 사용하면 로지스틱 회귀, 즉 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")의 다른 솔버 대신 SGD로 학습시킨 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")과 동등한 모델이 됩니다. 마찬가지로 `SGDRegressor(loss='squared_error', penalty='l2')`와 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")는 서로 다른 수단으로 같은 최적화 문제를 풉니다.

확률적 경사 하강법의 장점은 다음과 같습니다.

- 효율성.
- 구현의 용이성(코드를 조정할 여지가 많음).

확률적 경사 하강법의 단점은 다음과 같습니다.

- SGD에는 규제 매개변수와 반복 횟수 같은 여러 하이퍼파라미터가 필요합니다.
- SGD는 특성 스케일링에 민감합니다.

경고

모델을 학습시키기 전에 훈련 데이터를 순열로 섞거나, `shuffle=True`를 사용해 매 반복 후에 섞도록 하세요(기본으로 사용됨). 또한 이상적으로는 예를 들어 `make_pipeline(StandardScaler(), SGDClassifier())`를 사용해 특성을 표준화해야 합니다([파이프라인](compose.md#combining-estimators) 참고).

## 1.5.1. 분류

[`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)") 클래스는 분류를 위한 여러 손실 함수와 페널티를 지원하는 기본적인 확률적 경사 하강법 학습 루틴을 구현합니다. 아래는 힌지 손실로 훈련한 [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")의 결정 경계이며, 선형 SVM과 동등합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_sgd_separating_hyperplane_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_sgd_separating_hyperplane_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sgd_separating_hyperplane.html)

다른 분류기와 마찬가지로 SGD는 두 배열로 학습시켜야 합니다. 훈련 샘플을 담은 형상 (n_samples, n_features)의 배열 `X`와 훈련 샘플의 타깃값(클래스 레이블)을 담은 형상 (n_samples,)의 배열 `y`입니다:

```python
>>> from sklearn.linear_model import SGDClassifier
>>> X = [[0., 0.], [1., 1.]]
>>> y = [0, 1]
>>> clf = SGDClassifier(loss="hinge", penalty="l2", max_iter=5)
>>> clf.fit(X, y)
SGDClassifier(max_iter=5)
```

학습이 끝나면 모델을 사용해 새로운 값을 예측할 수 있습니다:

```python
>>> clf.predict([[2., 2.]])
array([1])
```

SGD는 훈련 데이터에 선형 모델을 적합합니다. `coef_` 어트리뷰트는 모델 매개변수를 담습니다:

```python
>>> clf.coef_
array([[9.9, 9.9]])
```

`intercept_` 어트리뷰트는 절편(오프셋 또는 편향이라고도 함)을 담습니다:

```python
>>> clf.intercept_
array([-9.9])
```

모델이 절편, 즉 편향된 초평면을 사용할지는 `fit_intercept` 매개변수로 제어합니다.

초평면까지의 부호 있는 거리(계수와 입력 샘플의 내적에 절편을 더해 계산)는 [`SGDClassifier.decision_function`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier.decision_function "(sklref에서)")으로 얻을 수 있습니다:

```python
>>> clf.decision_function([[2., 2.]])
array([29.6])
```

구체적인 손실 함수는 `loss` 매개변수로 설정할 수 있습니다. [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")는 다음 손실 함수를 지원합니다.

- `loss="hinge"`: (소프트 마진) 선형 서포트 벡터 머신,
- `loss="modified_huber"`: 평활화된 힌지 손실,
- `loss="log_loss"`: 로지스틱 회귀,
- 그리고 아래의 모든 회귀 손실. 이 경우 타깃은 \(-1\)이나 \(1\)로 인코딩되고 문제는 회귀 문제로 다루어집니다. 그러면 예측 클래스는 예측 타깃의 부호에 해당합니다.

공식은 [아래의 수학 절](#sgd-mathematical-formulation)을 참고하세요. 처음 두 손실 함수는 게으른(lazy) 함수로, 예제가 마진 제약을 위반할 때만 모델 매개변수를 갱신합니다. 그래서 훈련이 매우 효율적이며, \(L_2\) 페널티를 사용하더라도 더 희소한 모델(즉 0인 계수가 더 많은 모델)이 될 수 있습니다.

`loss="log_loss"`나 `loss="modified_huber"`를 사용하면 `predict_proba` 메서드가 활성화되어, 샘플 \(x\)마다 확률 추정값 \(P(y|x)\)의 벡터를 제공합니다:

```python
>>> clf = SGDClassifier(loss="log_loss", max_iter=5).fit(X, y)
>>> clf.predict_proba([[1., 1.]])
array([[0.00, 0.99]])
```

구체적인 페널티는 `penalty` 매개변수로 설정할 수 있습니다. SGD는 다음 페널티를 지원합니다.

- `penalty="l2"`: `coef_`에 대한 \(L_2\) 노름 페널티.
- `penalty="l1"`: `coef_`에 대한 \(L_1\) 노름 페널티.
- `penalty="elasticnet"`: \(L_2\)와 \(L_1\)의 볼록 결합. `(1 - l1_ratio) * L2 + l1_ratio * L1`.

기본 설정은 `penalty="l2"`입니다. \(L_1\) 페널티는 대부분의 계수를 0으로 만들어 희소한 해로 이어집니다. 엘라스틱넷 [[11]](#id15)은 상관이 높은 속성이 있을 때 \(L_1\) 페널티가 보이는 몇 가지 결함을 해결합니다. `l1_ratio` 매개변수는 \(L_1\) 페널티와 \(L_2\) 페널티의 볼록 결합을 제어합니다.

[`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")는 여러 이진 분류기를 “일대전체(one versus all, OVA)” 방식으로 결합해 다중 클래스 분류를 지원합니다. \(K\)개의 클래스 각각에 대해, 그 클래스와 나머지 모든 \(K-1\)개 클래스를 구별하는 이진 분류기를 학습합니다. 테스트할 때는 각 분류기의 신뢰도 점수(즉 초평면까지의 부호 있는 거리)를 계산해 신뢰도가 가장 높은 클래스를 선택합니다. 아래 그림은 iris 데이터셋에서의 OVA 접근법을 보여 줍니다. 점선은 세 개의 OVA 분류기를 나타내고, 배경색은 세 분류기가 유도하는 결정 경계면을 보여 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_sgd_iris_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_sgd_iris_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sgd_iris.html)

다중 클래스 분류의 경우 `coef_`는 형상이 (n_classes, n_features)인 2차원 배열이고 `intercept_`는 형상이 (n_classes,)인 1차원 배열입니다. `coef_`의 \(i\)번째 행은 \(i\)번째 클래스에 대한 OVA 분류기의 가중치 벡터를 담습니다. 클래스는 오름차순으로 인덱싱됩니다(`classes_` 어트리뷰트 참고). `loss="log_loss"`와 `loss="modified_huber"`는 확률 모델을 만들 수 있으므로, 원칙적으로 일대전체 분류에 더 적합합니다.

[`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")는 학습 매개변수 `class_weight`와 `sample_weight`를 통해 가중 클래스와 가중 인스턴스를 모두 지원합니다. 자세한 내용은 아래 예제와 [`SGDClassifier.fit`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier.fit "(sklref에서)")의 독스트링을 참고하세요.

[`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")는 평균 SGD(ASGD) [[10]](#id14)를 지원합니다. 평균은 `average=True`로 설정해 활성화할 수 있습니다. ASGD는 일반 SGD([수학적 정식화](#sgd-mathematical-formulation) 참고)와 같은 갱신을 수행하지만, 계수의 마지막 값(즉 마지막 갱신의 값)을 `coef_` 어트리뷰트로 사용하는 대신 모든 갱신에 걸친 계수의 **평균**값으로 `coef_`를 설정합니다. `intercept_` 어트리뷰트도 마찬가지입니다. ASGD를 사용하면 학습률을 더 크게, 심지어 일정하게 할 수도 있어서 일부 데이터셋에서는 훈련 시간이 단축됩니다.

로지스틱 손실을 사용하는 분류에는 평균 전략을 사용하는 SGD의 또 다른 변형인 확률적 평균 경사(SAG) 알고리즘을 사용할 수 있으며, [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")의 솔버로 제공됩니다.

예제

- [SGD: Maximum margin separating hyperplane](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sgd_separating_hyperplane.html#sphx-glr-auto-examples-linear-model-plot-sgd-separating-hyperplane-py "(sklref에서)")
- [Plot multi-class SGD on the iris dataset](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sgd_iris.html#sphx-glr-auto-examples-linear-model-plot-sgd-iris-py "(sklref에서)")
- [SGD: Weighted samples](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sgd_weighted_samples.html#sphx-glr-auto-examples-linear-model-plot-sgd-weighted-samples-py "(sklref에서)")
- [SVM: Separating hyperplane for unbalanced classes](https://scikit-learn.org/stable/auto_examples/svm/plot_separating_hyperplane_unbalanced.html#sphx-glr-auto-examples-svm-plot-separating-hyperplane-unbalanced-py "(sklref에서)")(예제의 Note 참고)

## 1.5.2. 회귀

[`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)") 클래스는 선형 회귀 모델을 학습시키기 위해 여러 손실 함수와 페널티를 지원하는 기본적인 확률적 경사 하강법 학습 루틴을 구현합니다. [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)")는 훈련 샘플이 많은(> 10.000) 회귀 문제에 적합합니다. 다른 문제에는 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)"), [`Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)"), [`ElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNet.html#sklearn.linear_model.ElasticNet "(sklref에서)")을 권장합니다.

구체적인 손실 함수는 `loss` 매개변수로 설정할 수 있습니다. [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)")는 다음 손실 함수를 지원합니다.

- `loss="squared_error"`: 보통 최소제곱,
- `loss="huber"`: 강건 회귀를 위한 후버 손실,
- `loss="epsilon_insensitive"`: 선형 서포트 벡터 회귀.

공식은 [아래의 수학 절](#sgd-mathematical-formulation)을 참고하세요. 후버 손실 함수와 엡실론 둔감 손실 함수는 강건 회귀에 사용할 수 있습니다. 둔감 영역의 너비는 `epsilon` 매개변수로 지정해야 합니다. 이 매개변수는 타깃 변수의 스케일에 따라 달라집니다.

`penalty` 매개변수는 사용할 규제를 결정합니다(위 분류 절의 설명 참고).

[`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)")도 평균 SGD [[10]](#id14)를 지원합니다(여기서도 위 분류 절의 설명 참고).

제곱 손실과 \(L_2\) 페널티를 사용하는 회귀에는 평균 전략을 사용하는 SGD의 또 다른 변형인 확률적 평균 경사(SAG) 알고리즘을 사용할 수 있으며, [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")의 솔버로 제공됩니다.

예제

- [Prediction Latency](https://scikit-learn.org/stable/auto_examples/applications/plot_prediction_latency.html#sphx-glr-auto-examples-applications-plot-prediction-latency-py "(sklref에서)")

## 1.5.3. 온라인 One-Class SVM

[`sklearn.linear_model.SGDOneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDOneClassSVM.html#sklearn.linear_model.SGDOneClassSVM "(sklref에서)") 클래스는 확률적 경사 하강법을 사용해 One-Class SVM의 온라인 선형 버전을 구현합니다. 커널 근사 기법과 결합하면 [`sklearn.linear_model.SGDOneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDOneClassSVM.html#sklearn.linear_model.SGDOneClassSVM "(sklref에서)")을 사용해, [`sklearn.svm.OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)")에 구현된 커널화 One-Class SVM의 해를 샘플 수에 대해 선형인 복잡도로 근사할 수 있습니다. 커널화 One-Class SVM의 복잡도는 기껏해야 샘플 수에 대해 이차라는 점에 유의하세요. 따라서 [`sklearn.linear_model.SGDOneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDOneClassSVM.html#sklearn.linear_model.SGDOneClassSVM "(sklref에서)")은 훈련 샘플이 많은(10,000개 초과) 데이터셋에 적합하며, 이런 경우 SGD 변형이 몇 자릿수 배 더 빠를 수 있습니다.

수학적 세부 사항

그 구현은 확률적 경사 하강법의 구현에 기반합니다. 실제로 One-Class SVM의 원래 최적화 문제는 다음과 같이 주어집니다.

\[\begin{split}\begin{aligned}
\min_{w, \rho, \xi} & \quad \frac{1}{2}\Vert w \Vert^2 - \rho + \frac{1}{\nu n} \sum_{i=1}^n \xi_i \\
\text{s.t.} & \quad \langle w, x_i \rangle \geq \rho - \xi_i \quad 1 \leq i \leq n \\
& \quad \xi_i \geq 0 \quad 1 \leq i \leq n
\end{aligned}\end{split}\]

여기서 \(\nu \in (0, 1]\)은 이상치의 비율과 서포트 벡터의 비율을 제어하는 사용자 지정 매개변수입니다. 여유 변수 \(\xi_i\)를 제거하면 이 문제는 다음과 동등합니다.

\[\min_{w, \rho} \frac{1}{2}\Vert w \Vert^2 - \rho + \frac{1}{\nu n} \sum_{i=1}^n \max(0, \rho - \langle w, x_i \rangle) \, .\]

상수 \(\nu\)를 곱하고 절편 \(b = 1 - \rho\)를 도입하면 다음과 같은 동등한 최적화 문제를 얻습니다.

\[\min_{w, b} \frac{\nu}{2}\Vert w \Vert^2 + b\nu + \frac{1}{n} \sum_{i=1}^n \max(0, 1 - (\langle w, x_i \rangle + b)) \, .\]

이는 \(y_i = 1, 1 \leq i \leq n\)이고 \(\alpha = \nu\)이며, \(L\)이 힌지 손실 함수이고 \(R\)이 \(L_2\) 노름일 때 [수학적 정식화](#sgd-mathematical-formulation) 절에서 다루는 최적화 문제와 비슷합니다. 최적화 루프에 \(b\nu\) 항만 추가하면 됩니다.

[`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")나 [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)")와 마찬가지로 [`SGDOneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDOneClassSVM.html#sklearn.linear_model.SGDOneClassSVM "(sklref에서)")은 평균 SGD를 지원합니다. 평균은 `average=True`로 설정해 활성화할 수 있습니다.

예제

- [One-Class SVM versus One-Class SVM using Stochastic Gradient Descent](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sgdocsvm_vs_ocsvm.html#sphx-glr-auto-examples-linear-model-plot-sgdocsvm-vs-ocsvm-py "(sklref에서)")

## 1.5.4. 희소 데이터를 위한 확률적 경사 하강법

참고

희소 구현은 절편에 축소된 학습률을 사용하므로 밀집 구현과 약간 다른 결과를 냅니다. [구현 세부 사항](#implementation-details)을 참고하세요.

[scipy.sparse](https://docs.scipy.org/doc/scipy/reference/sparse.html)가 지원하는 형식의 행렬로 주어진 희소 데이터를 기본으로 지원합니다. 하지만 효율을 최대로 하려면 [scipy.sparse.csr_matrix](https://docs.scipy.org/doc/scipy/reference/generated/scipy.sparse.csr_matrix.html)에 정의된 CSR 행렬 형식을 사용하세요.

예제

- [Classification of text documents using sparse features](https://scikit-learn.org/stable/auto_examples/text/plot_document_classification_20newsgroups.html#sphx-glr-auto-examples-text-plot-document-classification-20newsgroups-py "(sklref에서)")

## 1.5.5. 복잡도

SGD의 주요 장점은 효율성으로, 기본적으로 훈련 예제 수에 대해 선형입니다. \(X\)가 크기 \(n \times p\)(샘플 \(n\)개, 특성 \(p\)개)인 행렬이면 훈련 비용은 \(O(k n \bar p)\)입니다. 여기서 \(k\)는 반복(에포크) 횟수이고 \(\bar p\)는 샘플당 0이 아닌 속성의 평균 개수입니다.

하지만 최근의 이론적 결과에 따르면, 원하는 최적화 정확도를 얻기까지의 실행 시간은 훈련 세트 크기가 커져도 증가하지 않습니다.

## 1.5.6. 중지 기준

[`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)") 클래스와 [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)") 클래스는 주어진 수렴 수준에 도달하면 알고리즘을 멈추는 두 가지 기준을 제공합니다.

- `early_stopping=True`이면 입력 데이터를 훈련 세트와 검증 세트로 나눕니다. 그런 다음 모델을 훈련 세트로 학습시키며, 중지 기준은 (`score` 메서드를 사용해) 검증 세트에서 계산한 예측 점수에 기반합니다. 검증 세트의 크기는 `validation_fraction` 매개변수로 바꿀 수 있습니다.
- `early_stopping=False`이면 모델을 전체 입력 데이터로 학습시키며, 중지 기준은 훈련 데이터에서 계산한 목적 함수에 기반합니다.

두 경우 모두 기준을 에포크마다 한 번 평가하고, 기준이 `n_iter_no_change`번 연속으로 개선되지 않으면 알고리즘을 멈춥니다. 개선 여부는 절대 허용 오차 `tol`로 평가하며, 어떤 경우든 최대 반복 횟수 `max_iter` 후에는 알고리즘이 멈춥니다.

조기 종료의 효과를 보여 주는 예는 [Early stopping of Stochastic Gradient Descent](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sgd_early_stopping.html#sphx-glr-auto-examples-linear-model-plot-sgd-early-stopping-py "(sklref에서)")를 참고하세요.

## 1.5.7. 실용적인 사용 팁

- 확률적 경사 하강법은 특성 스케일링에 민감하므로 데이터를 스케일링하는 것이 매우 좋습니다. 예를 들어 입력 벡터 \(X\)의 각 속성을 \([0,1]\)이나 \([-1,1]\)로 스케일링하거나, 평균이 \(0\)이고 분산이 \(1\)이 되도록 표준화합니다. 의미 있는 결과를 얻으려면 테스트 벡터에도 *같은* 스케일링을 적용해야 합니다. 이는 [`StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")를 사용해 쉽게 할 수 있습니다:

  ```python
  from sklearn.preprocessing import StandardScaler
  scaler = StandardScaler()
  scaler.fit(X_train)  # Don't cheat - fit only on training data
  X_train = scaler.transform(X_train)
  X_test = scaler.transform(X_test)  # apply same transformation to test data

  # Or better yet: use a pipeline!
  from sklearn.pipeline import make_pipeline
  est = make_pipeline(StandardScaler(), SGDClassifier())
  est.fit(X_train)
  est.predict(X_test)
  ```

  속성에 고유한 스케일이 있으면(예: 단어 빈도나 지시 특성) 스케일링이 필요하지 않습니다.
- 적절한 규제 항 \(\alpha\)를 찾는 가장 좋은 방법은 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")나 [`RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)") 같은 자동 하이퍼파라미터 탐색을 사용하는 것이며, 보통 `10.0**-np.arange(1,7)` 범위를 탐색합니다.
- 경험적으로 SGD는 약 \(10^6\)개의 훈련 샘플을 관측한 뒤에 수렴합니다. 따라서 반복 횟수의 합리적인 첫 추정값은 `max_iter = np.ceil(10**6 / n)`이며, 여기서 `n`은 훈련 세트의 크기입니다.
- PCA로 추출한 특성에 SGD를 적용하는 경우, 훈련 데이터의 평균 \(L_2\) 노름이 1이 되도록 특성값을 어떤 상수 `c`로 스케일링하는 것이 현명한 경우가 많습니다.
- 평균 SGD는 특성 수가 많고 `eta0`이 클 때 가장 잘 작동합니다.

참고 문헌

- [“Efficient BackProp”](http://yann.lecun.com/exdb/publis/pdf/lecun-98b.pdf)
  Y. LeCun, L. Bottou, G. Orr, K. Müller - In Neural Networks: Tricks
  of the Trade 1998.

## 1.5.8. 수학적 정식화

여기서는 SGD 절차의 수학적 세부 사항을 설명합니다. 수렴 속도를 포함한 좋은 개요는 [[12]](#id16)에서 찾을 수 있습니다.

훈련 예제의 집합 \(\{(x_1, y_1), \ldots, (x_n, y_n)\}\)이 주어지고 \(x_i \in \mathbf{R}^m\)이며 \(y_i \in \mathbf{R}\)(분류의 경우 \(y_i \in \{-1, 1\}\))일 때, 목표는 모델 매개변수 \(w \in \mathbf{R}^m\)과 절편 \(b \in \mathbf{R}\)을 갖는 선형 점수 함수 \(f(x) = w^T x + b\)를 학습하는 것입니다. 이진 분류에서 예측하려면 단순히 \(f(x)\)의 부호를 보면 됩니다. 모델 매개변수를 찾기 위해 다음과 같이 주어지는 규제된 훈련 오차를 최소화합니다.

\[E(w,b) = \frac{1}{n}\sum_{i=1}^{n} L(y_i, f(x_i)) + \alpha R(w)\]

여기서 \(L\)은 모델이 얼마나 (안) 맞는지를 측정하는 손실 함수이고, \(R\)은 모델 복잡도에 페널티를 주는 규제 항(페널티라고도 함)이며, \(\alpha > 0\)은 규제 강도를 제어하는 음이 아닌 하이퍼파라미터입니다.

손실 함수의 세부 사항

\(L\)을 어떻게 선택하느냐에 따라 분류기나 회귀기가 달라집니다.

- 힌지(소프트 마진): 서포트 벡터 분류와 동등합니다. \(L(y_i, f(x_i)) = \max(0, 1 - y_i f(x_i))\).
- 퍼셉트론: \(L(y_i, f(x_i)) = \max(0, - y_i f(x_i))\).
- 수정 후버: \(y_i f(x_i) > -1\)이면 \(L(y_i, f(x_i)) = \max(0, 1 - y_i f(x_i))^2\)이고, 그렇지 않으면 \(L(y_i, f(x_i)) = -4 y_i f(x_i)\)입니다.
- 로그 손실: 로지스틱 회귀와 동등합니다. \(L(y_i, f(x_i)) = \log(1 + \exp (-y_i f(x_i)))\).
- 제곱 오차: 선형 회귀(\(R\)에 따라 릿지 또는 라쏘). \(L(y_i, f(x_i)) = \frac{1}{2}(y_i - f(x_i))^2\).
- 후버: 최소제곱보다 이상치에 덜 민감합니다. \(|y_i - f(x_i)| \leq \varepsilon\)이면 최소제곱과 동등하고, 그렇지 않으면 \(L(y_i, f(x_i)) = \varepsilon |y_i - f(x_i)| - \frac{1}{2} \varepsilon^2\)입니다.
- 엡실론 둔감: (소프트 마진) 서포트 벡터 회귀와 동등합니다. \(L(y_i, f(x_i)) = \max(0, |y_i - f(x_i)| - \varepsilon)\).

위의 모든 손실 함수는 아래 그림에서 보듯이 오분류 오차(0-1 손실)의 상한으로 볼 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_sgd_loss_functions_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_sgd_loss_functions_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sgd_loss_functions.html)

규제 항 \(R\)(`penalty` 매개변수)로 널리 쓰이는 선택지는 다음과 같습니다.

- \(L_2\) 노름: \(R(w) := \frac{1}{2} \sum_{j=1}^{m} w_j^2 = \frac{1}{2} ||w||_2^2\),
- \(L_1\) 노름: \(R(w) := \sum_{j=1}^{m} |w_j|\). 희소한 해로 이어집니다.
- 엘라스틱넷: \(R(w) := \frac{\rho}{2} \sum_{j=1}^{n} w_j^2 + (1-\rho) \sum_{j=1}^{m} |w_j|\). \(L_2\)와 \(L_1\)의 볼록 결합이며, \(\rho\)는 `1 - l1_ratio`로 주어집니다.

아래 그림은 2차원 매개변수 공간(\(m=2\))에서 \(R(w) = 1\)일 때 여러 규제 항의 등고선을 보여 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_sgd_penalties_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_sgd_penalties_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sgd_penalties.html)

### 1.5.8.1. SGD

확률적 경사 하강법은 제약 없는 최적화 문제를 위한 최적화 방법입니다. (배치) 경사 하강법과 달리 SGD는 한 번에 하나의 훈련 예제만 고려해 \(E(w,b)\)의 참 그레이디언트를 근사합니다.

[`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)") 클래스는 1차 SGD 학습 루틴을 구현합니다. 이 알고리즘은 훈련 예제를 반복하면서 각 예제에 대해 다음과 같이 주어지는 갱신 규칙에 따라 모델 매개변수를 갱신합니다.

\[w \leftarrow w - \eta \left[\alpha \frac{\partial R(w)}{\partial w}
+ \frac{\partial L(w^T x_i + b, y_i)}{\partial w}\right]\]

여기서 \(\eta\)는 매개변수 공간에서 걸음 크기를 제어하는 학습률입니다. 절편 \(b\)도 비슷하게 갱신되지만 규제는 없습니다(그리고 [구현 세부 사항](#implementation-details)에 자세히 나와 있듯이 희소 행렬에는 추가 감쇠가 적용됩니다).

학습률 \(\eta\)는 일정하거나 점차 감쇠할 수 있습니다. 분류의 경우 기본 학습률 스케줄(`learning_rate='optimal'`)은 다음과 같습니다.

\[\eta^{(t)} = \frac {1}{\alpha (t_0 + t)}\]

여기서 \(t\)는 시간 단계이고(총 `n_samples * n_iter`개의 시간 단계가 있음), \(t_0\)은 기대되는 초기 갱신이 가중치의 기대 크기와 비슷해지도록 Léon Bottou가 제안한 휴리스틱에 따라 결정됩니다(훈련 샘플의 노름이 약 1이라고 가정합니다). 정확한 정의는 `BaseSGD`의 `_init_t`에서 찾을 수 있습니다.

회귀의 경우 기본 학습률 스케줄은 역 스케일링(`learning_rate='invscaling'`)이며 다음과 같습니다.

\[\eta^{(t)} = \frac{\eta_0}{t^{power\_t}}\]

여기서 \(\eta_0\)과 \(power\_t\)는 각각 `eta0`과 `power_t`를 통해 사용자가 선택하는 하이퍼파라미터입니다.

일정한 학습률을 사용하려면 `learning_rate='constant'`를 사용하고 `eta0`으로 학습률을 지정하세요.

적응적으로 감소하는 학습률을 사용하려면 `learning_rate='adaptive'`를 사용하고 `eta0`으로 시작 학습률을 지정하세요. 중지 기준에 도달하면 학습률을 5로 나누고 알고리즘은 멈추지 않습니다. 학습률이 `1e-6`보다 작아지면 알고리즘이 멈춥니다.

모델 매개변수는 `coef_` 어트리뷰트와 `intercept_` 어트리뷰트를 통해 접근할 수 있습니다. `coef_`는 가중치 \(w\)를, `intercept_`는 \(b\)를 담습니다.

(`average` 매개변수로) 평균 SGD를 사용하면 `coef_`는 모든 갱신에 걸친 평균 가중치로 설정됩니다. `coef_` \(= \frac{1}{T} \sum_{t=0}^{T-1} w^{(t)}\)이며, 여기서 \(T\)는 총 갱신 횟수로 `t_` 어트리뷰트에 있습니다.

## 1.5.9. 구현 세부 사항

SGD의 구현은 [[7]](#id10)의 `Stochastic Gradient SVM`에 영향을 받았습니다. SvmSGD와 비슷하게 가중치 벡터를 스칼라와 벡터의 곱으로 표현하므로 \(L_2\) 규제의 경우 가중치를 효율적으로 갱신할 수 있습니다. 희소 입력 `X`의 경우 절편은 더 자주 갱신된다는 점을 고려해 더 작은 학습률(0.01을 곱함)로 갱신됩니다. 훈련 예제는 순차적으로 선택되며, 예제를 관측할 때마다 학습률이 낮아집니다. 학습률 스케줄은 [[8]](#id12)에서 채택했습니다. 다중 클래스 분류에는 “일대전체” 접근법을 사용합니다. \(L_1\) 규제(와 엘라스틱넷)에는 [[9]](#id13)에서 제안한 절단 그레이디언트 알고리즘을 사용합니다. 코드는 Cython으로 작성되어 있습니다.

참고 문헌

[[7](#id7)]

[“Stochastic Gradient Descent”](https://leon.bottou.org/projects/sgd) L. Bottou - Website, 2010.

[[8](#id8)]

[“Pegasos: Primal estimated sub-gradient solver for svm”](https://doi.org/10.1145/1273496.1273598)
S. Shalev-Shwartz, Y. Singer, N. Srebro - In Proceedings of ICML ‘07.

[[9](#id9)]

[“Stochastic gradient descent training for l1-regularized
log-linear models with cumulative penalty”](https://www.aclweb.org/anthology/P/P09/P09-1054.pdf)
Y. Tsuruoka, J. Tsujii, S. Ananiadou - In Proceedings of the AFNLP/ACL’09.

[10]
([1](#id2),[2](#id3))

[“Towards Optimal One Pass Large Scale Learning with
Averaged Stochastic Gradient Descent”](https://arxiv.org/abs/1107.2490v2). Xu, Wei (2011)

[[11](#id1)]

[“Regularization and variable selection via the elastic net”](https://doi.org/10.1111/j.1467-9868.2005.00503.x)
H. Zou, T. Hastie - Journal of the Royal Statistical Society Series B,
67 (2), 301-320.

[[12](#id4)]

[“Solving large scale linear prediction problems using stochastic
gradient descent algorithms”](https://doi.org/10.1145/1015330.1015332)
T. Zhang - In Proceedings of ICML ‘04.
