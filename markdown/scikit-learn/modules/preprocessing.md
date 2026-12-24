<!-- 원문: https://scikit-learn.org/stable/modules/preprocessing.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 8.3. 데이터 전처리

`sklearn.preprocessing` 패키지는 원시 특성 벡터를 뒤따르는 추정기에 더 적합한 표현으로 바꾸는 여러 가지 일반적인 유틸리티 함수와 변환기 클래스를 제공합니다.

일반적으로 선형 모델 같은 많은 학습 알고리즘은 데이터셋의 표준화에서 이점을 얻습니다([Importance of Feature Scaling](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_scaling_importance.html#sphx-glr-auto-examples-preprocessing-plot-scaling-importance-py "(sklref에서)") 참고). 데이터셋에 이상치가 있으면 강건한 스케일러나 다른 변환기가 더 적절할 수 있습니다. 주변 이상치가 들어 있는 데이터셋에서 여러 스케일러, 변환기, 정규화기의 동작은 [Compare the effect of different scalers on data with outliers](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_all_scaling.html#sphx-glr-auto-examples-preprocessing-plot-all-scaling-py "(sklref에서)")에서 강조해 보여 줍니다.

## 8.3.1. 표준화 또는 평균 제거와 분산 스케일링

데이터셋의 **표준화**는 scikit-learn에 구현된 **많은 머신러닝 추정기의 공통된 요구 사항**입니다. 개별 특성이 표준 정규 분포를 따르는 데이터, 즉 **평균이 0이고 분산이 1인** 가우스 분포와 어느 정도 비슷하지 않으면 추정기가 제대로 동작하지 않을 수 있습니다.

실제로는 분포의 모양을 무시하고, 각 특성의 평균값을 제거해 데이터를 중심화한 다음, 상수가 아닌 특성을 표준 편차로 나누어 스케일링하는 변환만 하는 경우가 많습니다.

예를 들어 학습 알고리즘의 목적 함수에 사용되는 많은 요소(서포트 벡터 머신의 RBF 커널이나 선형 모델의 l1 및 l2 규제 등)는 모든 특성이 0 주위에 중심을 두고 있거나 분산이 같은 정도라고 가정할 수 있습니다. 어떤 특성의 분산이 다른 특성보다 몇 자릿수나 더 크면, 그 특성이 목적 함수를 지배해 추정기가 예상대로 다른 특성에서 올바르게 학습하지 못할 수 있습니다.

[`preprocessing`](https://scikit-learn.org/stable/api/sklearn.preprocessing.html#module-sklearn.preprocessing "(sklref에서)") 모듈은 배열과 유사한 데이터셋에 다음 연산을 빠르고 쉽게 수행하는 방법인 [`StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)") 유틸리티 클래스를 제공합니다:

```python
>>> from sklearn import preprocessing
>>> import numpy as np
>>> X_train = np.array([[ 1., -1.,  2.],
...                     [ 2.,  0.,  0.],
...                     [ 0.,  1., -1.]])
>>> scaler = preprocessing.StandardScaler().fit(X_train)
>>> scaler
StandardScaler()

>>> scaler.mean_
array([1., 0., 0.33])

>>> scaler.scale_
array([0.81, 0.81, 1.24])

>>> X_scaled = scaler.transform(X_train)
>>> X_scaled
array([[ 0.  , -1.22,  1.33 ],
       [ 1.22,  0.  , -0.267],
       [-1.22,  1.22, -1.06 ]])
```

스케일링된 데이터는 평균이 0이고 분산이 1입니다:

```python
>>> X_scaled.mean(axis=0)
array([0., 0., 0.])

>>> X_scaled.std(axis=0)
array([1., 1., 1.])
```

이 클래스는 나중에 테스트 세트에 같은 변환을 다시 적용할 수 있도록, 훈련 세트에서 평균과 표준 편차를 계산하는 `Transformer` API를 구현합니다. 따라서 이 클래스는 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")의 초기 단계에서 사용하기에 적합합니다:

```python
>>> from sklearn.datasets import make_classification
>>> from sklearn.linear_model import LogisticRegression
>>> from sklearn.model_selection import train_test_split
>>> from sklearn.pipeline import make_pipeline
>>> from sklearn.preprocessing import StandardScaler

>>> X, y = make_classification(random_state=42)
>>> X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=42)
>>> pipe = make_pipeline(StandardScaler(), LogisticRegression())
>>> pipe.fit(X_train, y_train)  # apply scaling on training data
Pipeline(steps=[('standardscaler', StandardScaler()),
                ('logisticregression', LogisticRegression())])

>>> pipe.score(X_test, y_test)  # apply scaling on testing data, without leaking training data.
0.96
```

[`StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")의 생성자에 `with_mean=False`나 `with_std=False`를 전달해 중심화나 스케일링을 비활성화할 수 있습니다.

### 8.3.1.1. 특성을 범위로 스케일링하기

다른 표준화 방법은 특성을 주어진 최솟값과 최댓값 사이(흔히 0과 1 사이)에 놓이도록 스케일링하거나, 각 특성의 최대 절댓값이 단위 크기가 되도록 스케일링하는 것입니다. 이는 각각 [`MinMaxScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MinMaxScaler.html#sklearn.preprocessing.MinMaxScaler "(sklref에서)")와 [`MaxAbsScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MaxAbsScaler.html#sklearn.preprocessing.MaxAbsScaler "(sklref에서)")를 사용해 할 수 있습니다.

이런 스케일링을 사용하는 동기로는 특성의 매우 작은 표준 편차에 대한 강건성과 희소 데이터에서 0인 항목의 보존이 있습니다.

다음은 토이 데이터 행렬을 `[0, 1]` 범위로 스케일링하는 예입니다:

```python
>>> X_train = np.array([[ 1., -1.,  2.],
...                     [ 2.,  0.,  0.],
...                     [ 0.,  1., -1.]])
...
>>> min_max_scaler = preprocessing.MinMaxScaler()
>>> X_train_minmax = min_max_scaler.fit_transform(X_train)
>>> X_train_minmax
array([[0.5       , 0.        , 1.        ],
       [1.        , 0.5       , 0.33333333],
       [0.        , 1.        , 0.        ]])
```

그런 다음 같은 변환기 인스턴스를 fit 호출 중에 보지 못한 새로운 테스트 데이터에 적용할 수 있습니다. 훈련 데이터에 수행한 변환과 일관되도록 같은 스케일링 연산과 이동 연산이 적용됩니다:

```python
>>> X_test = np.array([[-3., -1.,  4.]])
>>> X_test_minmax = min_max_scaler.transform(X_test)
>>> X_test_minmax
array([[-1.5       ,  0.        ,  1.66666667]])
```

스케일러의 어트리뷰트를 살펴보면 훈련 데이터에서 학습한 변환의 정확한 성질을 알아낼 수 있습니다:

```python
>>> min_max_scaler.scale_
array([0.5       , 0.5       , 0.33])

>>> min_max_scaler.min_
array([0.        , 0.5       , 0.33])
```

[`MinMaxScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MinMaxScaler.html#sklearn.preprocessing.MinMaxScaler "(sklref에서)")에 `feature_range=(min, max)`를 명시적으로 제공하면 전체 공식은 다음과 같습니다:

```python
X_std = (X - X.min(axis=0)) / (X.max(axis=0) - X.min(axis=0))

X_scaled = X_std * (max - min) + min
```

[`MaxAbsScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MaxAbsScaler.html#sklearn.preprocessing.MaxAbsScaler "(sklref에서)")는 매우 비슷한 방식으로 작동하지만, 각 특성에서 가장 큰 최댓값으로 나누어 훈련 데이터가 `[-1, 1]` 범위 안에 놓이도록 스케일링합니다. 이미 0에 중심을 둔 데이터나 희소 데이터를 위한 것입니다.

다음은 앞 예의 토이 데이터를 이 스케일러와 함께 사용하는 방법입니다:

```python
>>> X_train = np.array([[ 1., -1.,  2.],
...                     [ 2.,  0.,  0.],
...                     [ 0.,  1., -1.]])
...
>>> max_abs_scaler = preprocessing.MaxAbsScaler()
>>> X_train_maxabs = max_abs_scaler.fit_transform(X_train)
>>> X_train_maxabs
array([[ 0.5, -1. ,  1. ],
       [ 1. ,  0. ,  0. ],
       [ 0. ,  1. , -0.5]])
>>> X_test = np.array([[ -3., -1.,  4.]])
>>> X_test_maxabs = max_abs_scaler.transform(X_test)
>>> X_test_maxabs
array([[-1.5, -1. ,  2. ]])
>>> max_abs_scaler.scale_
array([2.,  1.,  2.])
```

### 8.3.1.2. 희소 데이터 스케일링하기

희소 데이터를 중심화하면 데이터의 희소 구조가 파괴되므로 이는 합리적인 경우가 거의 없습니다. 하지만 희소 입력을 스케일링하는 것은 타당할 수 있으며, 특성의 스케일이 서로 다르면 특히 그렇습니다.

[`MaxAbsScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MaxAbsScaler.html#sklearn.preprocessing.MaxAbsScaler "(sklref에서)")는 희소 데이터를 스케일링하기 위해 특별히 설계되었으며, 이를 위한 권장 방법입니다. 하지만 생성자에 `with_mean=False`를 명시적으로 전달하면 [`StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")도 `scipy.sparse` 행렬을 입력으로 받을 수 있습니다. 그렇지 않으면 `ValueError`가 발생합니다. 알리지 않고 중심화하면 희소성이 깨지고, 의도치 않게 지나치게 많은 메모리를 할당해 실행이 중단되는 경우가 많기 때문입니다. [`RobustScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.RobustScaler.html#sklearn.preprocessing.RobustScaler "(sklref에서)")는 희소 입력으로 학습시킬 수 없지만, 희소 입력에 `transform` 메서드를 사용할 수는 있습니다.

스케일러는 압축 희소 행(CSR) 형식과 압축 희소 열(CSC) 형식을 모두 받는다는 점에 유의하세요(`scipy.sparse.csr_matrix`와 `scipy.sparse.csc_matrix` 참고). 다른 희소 입력은 모두 **압축 희소 행 표현으로 변환됩니다**. 불필요한 메모리 복사를 피하려면 앞 단계에서 CSR 표현이나 CSC 표현을 선택하는 것이 좋습니다.

마지막으로 중심화된 데이터가 충분히 작을 것으로 예상되면, 희소 행렬의 `toarray` 메서드를 사용해 입력을 명시적으로 배열로 변환하는 방법도 있습니다.

### 8.3.1.3. 이상치가 있는 데이터 스케일링하기

데이터에 이상치가 많으면 데이터의 평균과 분산을 사용한 스케일링은 잘 작동하지 않을 가능성이 큽니다. 이런 경우 대신 [`RobustScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.RobustScaler.html#sklearn.preprocessing.RobustScaler "(sklref에서)")를 그대로 바꿔 사용할 수 있습니다. 이 클래스는 데이터의 중심과 범위에 더 강건한 추정값을 사용합니다.

참고 문헌

데이터를 중심화하고 스케일링하는 것의 중요성에 관한 추가 논의는 FAQ [데이터를 정규화/표준화/재스케일링해야 할까요?](http://www.faqs.org/faqs/ai-faq/neural-nets/part2/section-16.html)에서 볼 수 있습니다

스케일링과 백색화 비교

뒤따르는 모델이 특성의 선형 독립성에 대해 추가로 가정할 수 있으므로, 특성을 독립적으로 중심화하고 스케일링하는 것만으로는 충분하지 않을 때가 있습니다.

이 문제를 해결하려면 `whiten=True`와 함께 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")를 사용해 특성 사이의 선형 상관관계를 추가로 제거할 수 있습니다.

### 8.3.1.4. 커널 행렬 중심화하기

함수 \(\phi(\cdot)\)로 정의되는 (암묵적일 수 있는) 특성 공간에서 점곱을 계산하는 커널 \(K\)의 커널 행렬이 있으면, [`KernelCenterer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.KernelCenterer.html#sklearn.preprocessing.KernelCenterer "(sklref에서)")는 \(\phi\)로 정의되는 특성 공간에서 평균을 제거한 다음의 내적이 들어 있도록 커널 행렬을 변환할 수 있습니다. 다시 말해 [`KernelCenterer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.KernelCenterer.html#sklearn.preprocessing.KernelCenterer "(sklref에서)")는 양의 준정부호 커널 \(K\)와 관련된 중심화된 그람 행렬을 계산합니다.

수학적 정식화

직관을 얻었으므로 이제 수학적 정식화를 살펴볼 수 있습니다. \(K\)를 `fit` 단계에서 형상이 `(n_samples, n_features)`인 데이터 행렬 \(X\)에서 계산한, 형상이 `(n_samples, n_samples)`인 커널 행렬이라고 합시다. \(K\)는 다음과 같이 정의됩니다.

\[K(X, X) = \phi(X) . \phi(X)^{T}\]

\(\phi(X)\)는 \(X\)를 힐베르트 공간으로 매핑하는 함수입니다. 중심화된 커널 \(\tilde{K}\)는 다음과 같이 정의됩니다.

\[\tilde{K}(X, X) = \tilde{\phi}(X) . \tilde{\phi}(X)^{T}\]

여기서 \(\tilde{\phi}(X)\)는 힐베르트 공간에서 \(\phi(X)\)를 중심화한 결과입니다.

따라서 함수 \(\phi(\cdot)\)를 사용해 \(X\)를 매핑하고 이 새로운 공간에서 데이터를 중심화해 \(\tilde{K}\)를 계산할 수 있습니다. 하지만 커널을 사용하는 이유는 \(\phi(\cdot)\)를 사용한 이 매핑을 명시적으로 계산하지 않는 대수 계산이 가능하기 때문인 경우가 많습니다. 실제로 [[Scholkopf1998]](#scholkopf1998)의 부록 B에 나온 것처럼 암묵적으로 중심화할 수 있습니다.

\[\tilde{K} = K - 1_{\text{n}_{samples}} K - K 1_{\text{n}_{samples}} + 1_{\text{n}_{samples}} K 1_{\text{n}_{samples}}\]

\(1_{\text{n}_{samples}}\)는 모든 항목이 \(\frac{1}{\text{n}_{samples}}\)인 `(n_samples, n_samples)` 행렬입니다. `transform` 단계에서 커널은 다음과 같이 정의되는 \(K_{test}(X, Y)\)가 됩니다.

\[K_{test}(X, Y) = \phi(Y) . \phi(X)^{T}\]

\(Y\)는 형상이 `(n_samples_test, n_features)`인 테스트 데이터셋이므로 \(K_{test}\)의 형상은 `(n_samples_test, n_samples)`입니다. 이 경우 \(K_{test}\)의 중심화는 다음과 같이 수행합니다.

\[\tilde{K}_{test}(X, Y) = K_{test} - 1'_{\text{n}_{samples}} K - K_{test} 1_{\text{n}_{samples}} + 1'_{\text{n}_{samples}} K 1_{\text{n}_{samples}}\]

\(1'_{\text{n}_{samples}}\)는 모든 항목이 \(\frac{1}{\text{n}_{samples}}\)이고 형상이 `(n_samples_test, n_samples)`인 행렬입니다.

참고 문헌

[[Scholkopf1998](#id1)]

B. Schölkopf, A. Smola, and K.R. Müller,
[“Nonlinear component analysis as a kernel eigenvalue problem.”](https://www.mlpack.org/papers/kpca.pdf)
Neural computation 10.5 (1998): 1299-1319.

## 8.3.2. 비선형 변환

분위수 변환과 거듭제곱 변환이라는 두 가지 유형의 변환을 사용할 수 있습니다. 두 변환 모두 특성의 단조 변환에 기반하므로 각 특성에서 값의 순위를 보존합니다.

분위수 변환은 공식 \(G^{-1}(F(X))\)에 기반해 모든 특성을 원하는 같은 분포로 만듭니다. 여기서 \(F\)는 특성의 누적 분포 함수이고 \(G^{-1}\)은 원하는 출력 분포 \(G\)의 [분위수 함수](https://en.wikipedia.org/wiki/Quantile_function)입니다. 이 공식은 다음 두 가지 사실을 사용합니다. (i) \(X\)가 연속 누적 분포 함수 \(F\)를 갖는 확률 변수이면 \(F(X)\)는 \([0,1]\)에서 균등 분포를 따릅니다. (ii) \(U\)가 \([0,1]\)에서 균등 분포를 따르는 확률 변수이면 \(G^{-1}(U)\)의 분포는 \(G\)입니다. 순위 변환을 수행하므로 분위수 변환은 특이한 분포를 매끄럽게 하며 스케일링 방법보다 이상치의 영향을 덜 받습니다. 하지만 특성 안과 특성 사이의 상관관계와 거리를 왜곡합니다.

거듭제곱 변환은 어떤 분포의 데이터든 가우스 분포에 가능한 한 가깝게 매핑하는 것을 목표로 하는 모수적 변환 계열입니다.

### 8.3.2.1. 균등 분포로 매핑하기

[`QuantileTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.QuantileTransformer.html#sklearn.preprocessing.QuantileTransformer "(sklref에서)")는 데이터를 0과 1 사이의 값을 갖는 균등 분포로 매핑하는 비모수적 변환을 제공합니다:

```python
>>> from sklearn.datasets import load_iris
>>> from sklearn.model_selection import train_test_split
>>> X, y = load_iris(return_X_y=True)
>>> X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=0)
>>> quantile_transformer = preprocessing.QuantileTransformer(random_state=0)
>>> X_train_trans = quantile_transformer.fit_transform(X_train)
>>> X_test_trans = quantile_transformer.transform(X_test)
>>> np.percentile(X_train[:, 0], [0, 25, 50, 75, 100])
array([ 4.3,  5.1,  5.8,  6.5,  7.9])
```

이 특성은 cm 단위의 꽃받침 길이에 해당합니다. 분위수 변환을 적용하면 이 기준점들은 앞에서 정의한 백분위수에 매우 가까워집니다:

```python
>>> np.percentile(X_train_trans[:, 0], [0, 25, 50, 75, 100])
...
array([ 0.00 ,  0.24,  0.49,  0.73,  0.99 ])
```

이는 독립적인 테스트 세트에서도 비슷하게 확인할 수 있습니다:

```python
>>> np.percentile(X_test[:, 0], [0, 25, 50, 75, 100])
...
array([ 4.4  ,  5.125,  5.75 ,  6.175,  7.3  ])
>>> np.percentile(X_test_trans[:, 0], [0, 25, 50, 75, 100])
...
array([ 0.01,  0.25,  0.46,  0.60 ,  0.94])
```

### 8.3.2.2. 가우스 분포로 매핑하기

많은 모델링 시나리오에서는 데이터셋의 특성이 정규성을 갖는 것이 바람직합니다. 거듭제곱 변환은 분산을 안정화하고 왜도를 최소화하기 위해, 어떤 분포의 데이터든 가우스 분포에 가능한 한 가깝게 매핑하는 것을 목표로 하는 모수적 단조 변환 계열입니다.

[`PowerTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.PowerTransformer.html#sklearn.preprocessing.PowerTransformer "(sklref에서)")는 현재 이런 거듭제곱 변환으로 Yeo-Johnson 변환과 Box-Cox 변환 두 가지를 제공합니다.

Yeo-Johnson 변환

\[\begin{split}x_i^{(\lambda)} =
\begin{cases}
[(x_i + 1)^\lambda - 1] / \lambda & \text{if } \lambda \neq 0, x_i \geq 0, \\[8pt]
\ln{(x_i + 1)} & \text{if } \lambda = 0, x_i \geq 0 \\[8pt]
-[(-x_i + 1)^{2 - \lambda} - 1] / (2 - \lambda) & \text{if } \lambda \neq 2, x_i < 0, \\[8pt]
- \ln (- x_i + 1) & \text{if } \lambda = 2, x_i < 0
\end{cases}\end{split}\]

Box-Cox 변환

\[\begin{split}x_i^{(\lambda)} =
\begin{cases}
\dfrac{x_i^\lambda - 1}{\lambda} & \text{if } \lambda \neq 0, \\[8pt]
\ln{(x_i)} & \text{if } \lambda = 0,
\end{cases}\end{split}\]

Box-Cox는 엄격하게 양수인 데이터에만 적용할 수 있습니다. 두 방법 모두 변환은 최대 가능도 추정으로 결정하는 \(\lambda\)로 매개변수화됩니다. 다음은 Box-Cox를 사용해 로그 정규 분포에서 추출한 샘플을 정규 분포로 매핑하는 예입니다:

```python
>>> pt = preprocessing.PowerTransformer(method='box-cox', standardize=False)
>>> X_lognormal = np.random.RandomState(616).lognormal(size=(3, 3))
>>> X_lognormal
array([[1.28, 1.18 , 0.84 ],
       [0.94, 1.60 , 0.388],
       [1.35, 0.217, 1.09 ]])
>>> pt.fit_transform(X_lognormal)
array([[ 0.49 ,  0.179, -0.156],
       [-0.051,  0.589, -0.576],
       [ 0.69 , -0.849,  0.101]])
```

위 예에서는 `standardize` 옵션을 `False`로 설정하지만, 기본적으로 [`PowerTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.PowerTransformer.html#sklearn.preprocessing.PowerTransformer "(sklref에서)")는 변환된 출력에 평균이 0이고 분산이 1인 정규화를 적용합니다.

아래는 다양한 확률 분포에 Box-Cox와 Yeo-Johnson을 적용한 예입니다. 거듭제곱 변환은 어떤 분포에 적용하면 가우스 분포와 매우 비슷한 결과를 얻지만, 다른 분포에는 효과가 없다는 점에 유의하세요. 이는 변환 전과 후에 데이터를 시각화하는 것이 중요하다는 점을 잘 보여 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_map_data_to_normal_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_map_data_to_normal_001.png.webp)](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_map_data_to_normal.html)

`output_distribution='normal'`로 설정하면 [`QuantileTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.QuantileTransformer.html#sklearn.preprocessing.QuantileTransformer "(sklref에서)")를 사용해 데이터를 정규 분포로 매핑할 수도 있습니다. iris 데이터셋을 사용한 앞의 예를 사용하면 다음과 같습니다:

```python
>>> quantile_transformer = preprocessing.QuantileTransformer(
...     output_distribution='normal', n_quantiles=150, random_state=0)
>>> X_trans = quantile_transformer.fit_transform(X)
>>> quantile_transformer.quantiles_
array([[4.3, 2. , 1. , 0.1],
       [4.4, 2.2, 1.1, 0.1],
       [4.4, 2.2, 1.2, 0.1],
       ...,
       [7.7, 4.1, 6.7, 2.5],
       [7.7, 4.2, 6.7, 2.5],
       [7.9, 4.4, 6.9, 2.5]])
```

따라서 입력의 중앙값은 0에 중심을 둔 출력의 평균이 됩니다. 정규 출력은 각각 1e-7 분위수와 1 - 1e-7 분위수에 해당하는 입력의 최솟값과 최댓값이 변환에서 무한대가 되지 않도록 잘립니다.

## 8.3.3. 정규화

**정규화**는 **개별 샘플의 노름이 1이 되도록 스케일링**하는 과정입니다. 이 과정은 점곱 같은 이차 형식이나 다른 커널을 사용해 샘플 쌍의 유사도를 정량화할 계획이라면 유용할 수 있습니다.

이 가정은 텍스트 분류와 군집화 맥락에서 자주 사용되는 [벡터 공간 모델](https://en.wikipedia.org/wiki/Vector_Space_Model)의 기초입니다.

[`normalize`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.normalize.html#sklearn.preprocessing.normalize "(sklref에서)") 함수는 `l1`, `l2` 또는 `max` 노름을 사용해 단일 배열 유사 데이터셋에 이 연산을 빠르고 쉽게 수행하는 방법을 제공합니다:

```python
>>> X = [[ 1., -1.,  2.],
...      [ 2.,  0.,  0.],
...      [ 0.,  1., -1.]]
>>> X_normalized = preprocessing.normalize(X, norm='l2')

>>> X_normalized
array([[ 0.408, -0.408,  0.812],
       [ 1.   ,  0.   ,  0.   ],
       [ 0.   ,  0.707, -0.707]])
```

`preprocessing` 모듈은 `Transformer` API를 사용해 같은 연산을 구현하는 유틸리티 클래스 [`Normalizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Normalizer.html#sklearn.preprocessing.Normalizer "(sklref에서)")도 제공합니다(이 경우 `fit` 메서드는 쓸모가 없습니다. 이 연산은 샘플을 독립적으로 처리하므로 클래스에 상태가 없기 때문입니다).

따라서 이 클래스는 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")의 초기 단계에서 사용하기에 적합합니다:

```python
>>> normalizer = preprocessing.Normalizer().fit(X)  # fit does nothing
>>> normalizer
Normalizer()
```

그런 다음 정규화기 인스턴스를 다른 변환기처럼 샘플 벡터에 사용할 수 있습니다:

```python
>>> normalizer.transform(X)
array([[ 0.408, -0.408,  0.812],
       [ 1.   ,  0.   ,  0.   ],
       [ 0.   ,  0.707, -0.707]])

>>> normalizer.transform([[-1.,  1., 0.]])
array([[-0.707,  0.707,  0.]])
```

참고: L2 정규화는 공간 부호(spatial sign) 전처리라고도 합니다.

희소 입력

[`normalize`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.normalize.html#sklearn.preprocessing.normalize "(sklref에서)")와 [`Normalizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Normalizer.html#sklearn.preprocessing.Normalizer "(sklref에서)")는 **밀집 배열 유사 객체와 scipy.sparse의 희소 행렬을 모두 입력으로** 받습니다.

희소 입력의 경우 데이터는 효율적인 Cython 루틴에 입력되기 전에 **압축 희소 행 표현으로 변환됩니다**(`scipy.sparse.csr_matrix` 참고). 불필요한 메모리 복사를 피하려면 앞 단계에서 CSR 표현을 선택하는 것이 좋습니다.

## 8.3.4. 범주형 특성 인코딩하기

특성이 연속값이 아니라 범주형으로 주어지는 경우가 많습니다. 예를 들어 사람은 `["male", "female"]`, `["from Europe", "from US", "from Asia"]`, `["uses Firefox", "uses Chrome", "uses Safari", "uses Internet Explorer"]` 특성을 가질 수 있습니다. 이런 특성은 정수로 효율적으로 인코딩할 수 있습니다. 예를 들어 `["male", "from US", "uses Internet Explorer"]`는 `[0, 1, 3]`으로, `["female", "from Asia", "uses Chrome"]`은 `[1, 2, 1]`로 표현할 수 있습니다.

범주형 특성을 이런 정수 코드로 변환하려면 [`OrdinalEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OrdinalEncoder.html#sklearn.preprocessing.OrdinalEncoder "(sklref에서)")를 사용할 수 있습니다. 이 추정기는 각 범주형 특성을 정수(0부터 n_categories - 1까지)로 이루어진 새로운 특성 하나로 변환합니다:

```python
>>> enc = preprocessing.OrdinalEncoder()
>>> X = [['male', 'from US', 'uses Safari'], ['female', 'from Europe', 'uses Firefox']]
>>> enc.fit(X)
OrdinalEncoder()
>>> enc.transform([['female', 'from US', 'uses Safari']])
array([[0., 1., 1.]])
```

하지만 이런 정수 표현을 모든 scikit-learn 추정기에 직접 사용할 수는 없습니다. 추정기는 연속적인 입력을 기대하고 범주에 순서가 있다고 해석하는데, 이는 바람직하지 않은 경우가 많기 때문입니다(즉 브라우저 집합의 순서는 임의로 정한 것입니다).

기본적으로 [`OrdinalEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OrdinalEncoder.html#sklearn.preprocessing.OrdinalEncoder "(sklref에서)")는 `np.nan`으로 표시된 결측값도 그대로 통과시킵니다.

```python
>>> enc = preprocessing.OrdinalEncoder()
>>> X = [['male'], ['female'], [np.nan], ['female']]
>>> enc.fit_transform(X)
array([[ 1.],
       [ 0.],
       [nan],
       [ 0.]])
```

[`OrdinalEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OrdinalEncoder.html#sklearn.preprocessing.OrdinalEncoder "(sklref에서)")는 파이프라인을 만들고 [`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)")를 사용할 필요 없이 결측값을 인코딩하는 `encoded_missing_value` 매개변수를 제공합니다.

```python
>>> enc = preprocessing.OrdinalEncoder(encoded_missing_value=-1)
>>> X = [['male'], ['female'], [np.nan], ['female']]
>>> enc.fit_transform(X)
array([[ 1.],
       [ 0.],
       [-1.],
       [ 0.]])
```

위의 처리는 다음 파이프라인과 동등합니다:

```python
>>> from sklearn.pipeline import Pipeline
>>> from sklearn.impute import SimpleImputer
>>> enc = Pipeline(steps=[
...     ("encoder", preprocessing.OrdinalEncoder()),
...     ("imputer", SimpleImputer(strategy="constant", fill_value=-1)),
... ])
>>> enc.fit_transform(X)
array([[ 1.],
       [ 0.],
       [-1.],
       [ 0.]])
```

범주형 특성을 scikit-learn 추정기에 사용할 수 있는 특성으로 변환하는 또 다른 방법은 원-핫 인코딩 또는 더미 인코딩이라고도 하는 K개 중 1개 인코딩을 사용하는 것입니다. 이 유형의 인코딩은 가능한 값이 `n_categories`개인 각 범주형 특성을, 그중 하나는 1이고 나머지는 모두 0인 이진 특성 `n_categories`개로 변환하는 [`OneHotEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder "(sklref에서)")로 얻을 수 있습니다.

위의 예를 계속하면 다음과 같습니다:

```python
>>> enc = preprocessing.OneHotEncoder()
>>> X = [['male', 'from US', 'uses Safari'], ['female', 'from Europe', 'uses Firefox']]
>>> enc.fit(X)
OneHotEncoder()
>>> enc.transform([['female', 'from US', 'uses Safari'],
...                ['male', 'from Europe', 'uses Safari']]).toarray()
array([[1., 0., 0., 1., 0., 1.],
       [0., 1., 1., 0., 0., 1.]])
```

기본적으로 각 특성이 가질 수 있는 값은 데이터셋에서 자동으로 추론되며 `categories_` 어트리뷰트에서 찾을 수 있습니다:

```python
>>> enc.categories_
[array(['female', 'male'], dtype=object), array(['from Europe', 'from US'], dtype=object), array(['uses Firefox', 'uses Safari'], dtype=object)]
```

`categories` 매개변수를 사용해 이를 명시적으로 지정할 수 있습니다. 이 데이터셋에는 성별 두 개, 가능한 대륙 네 개, 웹 브라우저 네 개가 있습니다:

```python
>>> genders = ['female', 'male']
>>> locations = ['from Africa', 'from Asia', 'from Europe', 'from US']
>>> browsers = ['uses Chrome', 'uses Firefox', 'uses IE', 'uses Safari']
>>> enc = preprocessing.OneHotEncoder(categories=[genders, locations, browsers])
>>> # Note that for there are missing categorical values for the 2nd and 3rd
>>> # feature
>>> X = [['male', 'from US', 'uses Safari'], ['female', 'from Europe', 'uses Firefox']]
>>> enc.fit(X)
OneHotEncoder(categories=[['female', 'male'],
                          ['from Africa', 'from Asia', 'from Europe',
                           'from US'],
                          ['uses Chrome', 'uses Firefox', 'uses IE',
                           'uses Safari']])
>>> enc.transform([['female', 'from Asia', 'uses Chrome']]).toarray()
array([[1., 0., 0., 1., 0., 0., 1., 0., 0., 0.]])
```

훈련 데이터에 누락된 범주형 특성이 있을 가능성이 있으면, 위에서처럼 `categories`를 직접 설정하는 대신 `handle_unknown='infrequent_if_exist'`를 지정하는 것이 더 나은 경우가 많습니다. `handle_unknown='infrequent_if_exist'`를 지정하고 변환 중에 알 수 없는 범주를 만나면 오류가 발생하지 않지만, 이 특성에 대한 결과 원-핫 인코딩 열은 모두 0이 되거나, 활성화된 경우 드문 범주로 간주됩니다. (`handle_unknown='infrequent_if_exist'`는 원-핫 인코딩에서만 지원됩니다):

```python
>>> enc = preprocessing.OneHotEncoder(handle_unknown='infrequent_if_exist')
>>> X = [['male', 'from US', 'uses Safari'], ['female', 'from Europe', 'uses Firefox']]
>>> enc.fit(X)
OneHotEncoder(handle_unknown='infrequent_if_exist')
>>> enc.transform([['female', 'from Asia', 'uses Chrome']]).toarray()
array([[1., 0., 0., 0., 0., 0.]])
```

`drop` 매개변수를 사용하면 각 열을 `n_categories`개의 열 대신 `n_categories - 1`개의 열로 인코딩할 수도 있습니다. 이 매개변수를 사용하면 사용자가 각 특성에서 제거할 범주를 지정할 수 있습니다. 이는 일부 분류기에서 입력 행렬의 공선성을 피하는 데 유용합니다. 이런 기능은 예를 들어 규제하지 않은 회귀([`LinearRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html#sklearn.linear_model.LinearRegression "(sklref에서)"))를 사용할 때 유용합니다. 공선성이 있으면 공분산 행렬의 역행렬을 구할 수 없게 되기 때문입니다:

```python
>>> X = [['male', 'from US', 'uses Safari'],
...      ['female', 'from Europe', 'uses Firefox']]
>>> drop_enc = preprocessing.OneHotEncoder(drop='first').fit(X)
>>> drop_enc.categories_
[array(['female', 'male'], dtype=object), array(['from Europe', 'from US'], dtype=object),
 array(['uses Firefox', 'uses Safari'], dtype=object)]
>>> drop_enc.transform(X).toarray()
array([[1., 1., 1.],
       [0., 0., 0.]])
```

범주가 2개인 특성에서만 두 열 중 하나를 제거하고 싶을 수 있습니다. 이 경우 `drop='if_binary'` 매개변수를 설정할 수 있습니다.

```python
>>> X = [['male', 'US', 'Safari'],
...      ['female', 'Europe', 'Firefox'],
...      ['female', 'Asia', 'Chrome']]
>>> drop_enc = preprocessing.OneHotEncoder(drop='if_binary').fit(X)
>>> drop_enc.categories_
[array(['female', 'male'], dtype=object), array(['Asia', 'Europe', 'US'], dtype=object),
 array(['Chrome', 'Firefox', 'Safari'], dtype=object)]
>>> drop_enc.transform(X).toarray()
array([[1., 0., 0., 1., 0., 0., 1.],
       [0., 0., 1., 0., 0., 1., 0.],
       [0., 1., 0., 0., 1., 0., 0.]])
```

변환된 `X`에서 첫 번째 열은 범주가 “male”/”female”인 특성의 인코딩이고, 나머지 열 6개는 각각 범주가 3개인 특성 2개의 인코딩입니다.

`handle_unknown='ignore'`이고 `drop`이 None이 아니면 알 수 없는 범주는 모두 0으로 인코딩됩니다:

```python
>>> drop_enc = preprocessing.OneHotEncoder(drop='first',
...                                        handle_unknown='ignore').fit(X)
>>> X_test = [['unknown', 'America', 'IE']]
>>> drop_enc.transform(X_test).toarray()
array([[0., 0., 0., 0., 0.]])
```

`X_test`의 모든 범주는 변환 중에 알 수 없는 범주이므로 모두 0으로 매핑됩니다. 이는 알 수 없는 범주가 제거된 범주와 같은 매핑을 갖는다는 뜻입니다. [`OneHotEncoder.inverse_transform`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder.inverse_transform "(sklref에서)")은 범주가 제거되었으면 모두 0인 값을 제거된 범주로 매핑하고, 범주가 제거되지 않았으면 `None`으로 매핑합니다:

```python
>>> drop_enc = preprocessing.OneHotEncoder(drop='if_binary', sparse_output=False,
...                                        handle_unknown='ignore').fit(X)
>>> X_test = [['unknown', 'America', 'IE']]
>>> X_trans = drop_enc.transform(X_test)
>>> X_trans
array([[0., 0., 0., 0., 0., 0., 0.]])
>>> drop_enc.inverse_transform(X_trans)
array([['female', None, None]], dtype=object)
```

결측값이 있는 범주형 특성 지원

[`OneHotEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder "(sklref에서)")는 결측값을 추가 범주로 간주해 결측값이 있는 범주형 특성을 지원합니다:

```python
>>> X = [['male', 'Safari'],
...      ['female', None],
...      [np.nan, 'Firefox']]
>>> enc = preprocessing.OneHotEncoder(handle_unknown='error').fit(X)
>>> enc.categories_
[array(['female', 'male', nan], dtype=object),
array(['Firefox', 'Safari', None], dtype=object)]
>>> enc.transform(X).toarray()
array([[0., 1., 0., 0., 1., 0.],
      [1., 0., 0., 0., 0., 1.],
      [0., 0., 1., 1., 0., 0.]])
```

특성에 `np.nan`과 `None`이 모두 있으면 별도의 범주로 간주됩니다:

```python
>>> X = [['Safari'], [None], [np.nan], ['Firefox']]
>>> enc = preprocessing.OneHotEncoder(handle_unknown='error').fit(X)
>>> enc.categories_
[array(['Firefox', 'Safari', None, nan], dtype=object)]
>>> enc.transform(X).toarray()
array([[0., 1., 0., 0.],
      [0., 0., 1., 0.],
      [0., 0., 0., 1.],
      [1., 0., 0., 0.]])
```

스칼라가 아니라 딕셔너리로 표현된 범주형 특성은 [딕셔너리에서 특성 불러오기](feature_extraction.md#dict-feature-extraction)를 참고하세요.

### 8.3.4.1. 드문 범주

[`OneHotEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder "(sklref에서)")와 [`OrdinalEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OrdinalEncoder.html#sklearn.preprocessing.OrdinalEncoder "(sklref에서)")는 각 특성에서 드문 범주를 단일 출력으로 모으는 것을 지원합니다. 드문 범주를 모으는 기능을 활성화하는 매개변수는 `min_frequency`와 `max_categories`입니다.

1. `min_frequency`는 1 이상의 정수이거나 구간 `(0.0, 1.0)`의 float입니다. `min_frequency`가 정수이면 카디널리티가 `min_frequency`보다 작은 범주를 드문 것으로 간주합니다. `min_frequency`가 float이면 카디널리티가 전체 샘플 수의 이 비율보다 작은 범주를 드문 것으로 간주합니다. 기본값은 1이며, 이는 모든 범주를 따로 인코딩한다는 뜻입니다.
2. `max_categories`는 `None`이거나 1보다 큰 정수입니다. 이 매개변수는 각 입력 특성에 대한 출력 특성 수의 상한을 설정합니다. `max_categories`에는 드문 범주를 합친 특성이 포함됩니다.

[`OrdinalEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OrdinalEncoder.html#sklearn.preprocessing.OrdinalEncoder "(sklref에서)")를 사용하는 다음 예에서는 범주 `'dog'`와 `'snake'`를 드문 것으로 간주합니다:

```python
>>> X = np.array([['dog'] * 5 + ['cat'] * 20 + ['rabbit'] * 10 +
...               ['snake'] * 3], dtype=object).T
>>> enc = preprocessing.OrdinalEncoder(min_frequency=6).fit(X)
>>> enc.infrequent_categories_
[array(['dog', 'snake'], dtype=object)]
>>> enc.transform(np.array([['dog'], ['cat'], ['rabbit'], ['snake']]))
array([[2.],
       [0.],
       [1.],
       [2.]])
```

[`OrdinalEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OrdinalEncoder.html#sklearn.preprocessing.OrdinalEncoder "(sklref에서)")의 `max_categories`는 결측 범주나 알 수 없는 범주를 고려하지 **않습니다**. `unknown_value`나 `encoded_missing_value`를 정수로 설정하면 고유한 정수 코드의 수가 각각 하나씩 늘어납니다. 그 결과 정수 코드가 최대 `max_categories + 2`개가 될 수 있습니다. 다음 예에서 “a”와 “d”는 드문 것으로 간주되어 단일 범주로 묶이고, “b”와 “c”는 각자의 범주이며, 알 수 없는 값은 3으로, 결측값은 4로 인코딩됩니다.

```python
>>> X_train = np.array(
...     [["a"] * 5 + ["b"] * 20 + ["c"] * 10 + ["d"] * 3 + [np.nan]],
...     dtype=object).T
>>> enc = preprocessing.OrdinalEncoder(
...     handle_unknown="use_encoded_value", unknown_value=3,
...     max_categories=3, encoded_missing_value=4)
>>> _ = enc.fit(X_train)
>>> X_test = np.array([["a"], ["b"], ["c"], ["d"], ["e"], [np.nan]], dtype=object)
>>> enc.transform(X_test)
array([[2.],
       [0.],
       [1.],
       [2.],
       [3.],
       [4.]])
```

마찬가지로 [`OneHotEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder "(sklref에서)")도 드문 범주를 함께 묶도록 구성할 수 있습니다:

```python
>>> enc = preprocessing.OneHotEncoder(min_frequency=6, sparse_output=False).fit(X)
>>> enc.infrequent_categories_
[array(['dog', 'snake'], dtype=object)]
>>> enc.transform(np.array([['dog'], ['cat'], ['rabbit'], ['snake']]))
array([[0., 0., 1.],
       [1., 0., 0.],
       [0., 1., 0.],
       [0., 0., 1.]])
```

handle_unknown을 `'infrequent_if_exist'`로 설정하면 알 수 없는 범주는 드문 것으로 간주됩니다:

```python
>>> enc = preprocessing.OneHotEncoder(
...    handle_unknown='infrequent_if_exist', sparse_output=False, min_frequency=6)
>>> enc = enc.fit(X)
>>> enc.transform(np.array([['dragon']]))
array([[0., 0., 1.]])
```

[`OneHotEncoder.get_feature_names_out`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html#sklearn.preprocessing.OneHotEncoder.get_feature_names_out "(sklref에서)")은 드문 특성의 이름으로 ‘infrequent’를 사용합니다:

```python
>>> enc.get_feature_names_out()
array(['x0_cat', 'x0_rabbit', 'x0_infrequent_sklearn'], dtype=object)
```

`'handle_unknown'`이 `'infrequent_if_exist'`로 설정되어 있고 변환 중에 알 수 없는 범주를 만나면 다음과 같이 됩니다.

1. 드문 범주 지원이 구성되지 않았거나 훈련 중에 드문 범주가 없었으면, 이 특성에 대한 결과 원-핫 인코딩 열은 모두 0이 됩니다. 역변환에서 알 수 없는 범주는 `None`으로 표시됩니다.
2. 훈련 중에 드문 범주가 있으면 알 수 없는 범주는 드문 것으로 간주됩니다. 역변환에서는 드문 범주를 나타내는 데 ‘infrequent_sklearn’을 사용합니다.

드문 범주는 `max_categories`를 사용해서도 구성할 수 있습니다. 다음 예에서는 `max_categories=2`로 설정해 출력의 특성 수를 제한합니다. 그 결과 `'cat'` 범주를 제외한 모든 범주가 드문 것으로 간주되어 특성이 두 개, 즉 `'cat'`에 대한 것 하나와 나머지 모두인 드문 범주에 대한 것 하나가 만들어집니다:

```python
>>> enc = preprocessing.OneHotEncoder(max_categories=2, sparse_output=False)
>>> enc = enc.fit(X)
>>> enc.transform([['dog'], ['cat'], ['rabbit'], ['snake']])
array([[0., 1.],
       [1., 0.],
       [0., 1.],
       [0., 1.]])
```

`max_categories`와 `min_frequency`가 모두 기본값이 아니면, 먼저 `min_frequency`에 기반해 범주를 선택하고 `max_categories`개의 범주를 유지합니다. 다음 예에서 `min_frequency=4`는 `snake`만 드문 것으로 간주하지만, `max_categories=3`은 `dog`도 드문 것이 되도록 강제합니다:

```python
>>> enc = preprocessing.OneHotEncoder(min_frequency=4, max_categories=3, sparse_output=False)
>>> enc = enc.fit(X)
>>> enc.transform([['dog'], ['cat'], ['rabbit'], ['snake']])
array([[0., 0., 1.],
       [1., 0., 0.],
       [0., 1., 0.],
       [0., 0., 1.]])
```

`max_categories`의 경계에 카디널리티가 같은 드문 범주가 있으면 사전 순서에 따라 처음 `max_categories`개를 선택합니다. 다음 예에서 “b”, “c”, “d”는 카디널리티가 같으며, `max_categories=2`를 사용하면 “b”와 “c”는 사전 순서가 더 높으므로 드문 범주가 됩니다.

```python
>>> X = np.asarray([["a"] * 20 + ["b"] * 10 + ["c"] * 10 + ["d"] * 10], dtype=object).T
>>> enc = preprocessing.OneHotEncoder(max_categories=3).fit(X)
>>> enc.infrequent_categories_
[array(['b', 'c'], dtype=object)]
```

### 8.3.4.2. 타깃 인코더

[`TargetEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder "(sklref에서)")는 범주형 특성을 조건으로 하는 타깃 평균을 사용해 순서가 없는 범주, 즉 명목형 범주를 인코딩합니다 [[PAR]](#par) [[MIC]](#mic). 이 인코딩 방식은 원-핫 인코딩을 사용하면 특성 공간이 부풀어 뒤따르는 모델이 처리하는 비용이 커지는, 카디널리티가 높은 범주형 특성에 유용합니다. 카디널리티가 높은 범주의 고전적인 예는 우편번호나 지역 같은 위치 기반 범주입니다.

이진 분류 타깃

이진 분류 타깃의 경우 타깃 인코딩은 다음과 같습니다.

\[S_i = \lambda_i\frac{n_{iY}}{n_i} + (1 - \lambda_i)\frac{n_Y}{n}\]

여기서 \(S_i\)는 범주 \(i\)의 인코딩, \(n_{iY}\)는 \(Y=1\)이고 범주가 \(i\)인 관측값의 수, \(n_i\)는 범주가 \(i\)인 관측값의 수, \(n_Y\)는 \(Y=1\)인 관측값의 수, \(n\)은 관측값의 수, \(\lambda_i\)는 범주 \(i\)의 축소 인자입니다. 축소 인자는 다음과 같습니다.

\[\lambda_i = \frac{n_i}{m + n_i}\]

여기서 \(m\)은 [`TargetEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder "(sklref에서)")의 `smooth` 매개변수로 제어하는 평활화 인자입니다. 평활화 인자가 크면 전역 평균에 더 큰 가중치를 부여합니다. `smooth="auto"`이면 평활화 인자는 경험적 베이즈 추정값 \(m=\sigma_i^2/\tau^2\)으로 계산됩니다. 여기서 \(\sigma_i^2\)은 범주가 \(i\)인 `y`의 분산이고 \(\tau^2\)은 `y`의 전역 분산입니다.

다중 클래스 분류 타깃

다중 클래스 분류 타깃의 경우 정식화는 이진 분류와 비슷합니다.

\[S_{ij} = \lambda_i\frac{n_{iY_j}}{n_i} + (1 - \lambda_i)\frac{n_{Y_j}}{n}\]

여기서 \(S_{ij}\)는 범주 \(i\)와 클래스 \(j\)의 인코딩, \(n_{iY_j}\)는 \(Y=j\)이고 범주가 \(i\)인 관측값의 수, \(n_i\)는 범주가 \(i\)인 관측값의 수, \(n_{Y_j}\)는 \(Y=j\)인 관측값의 수, \(n\)은 관측값의 수, \(\lambda_i\)는 범주 \(i\)의 축소 인자입니다.

연속 타깃

연속 타깃의 경우 정식화는 이진 분류와 비슷합니다.

\[S_i = \lambda_i\frac{\sum_{k\in L_i}Y_k}{n_i} + (1 - \lambda_i)\frac{\sum_{k=1}^{n}Y_k}{n}\]

여기서 \(L_i\)는 범주가 \(i\)인 관측값의 집합이고 \(n_i\)는 범주가 \(i\)인 관측값의 수입니다.

참고

[`TargetEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder "(sklref에서)")에서 `fit(X, y).transform(X)`는 `fit_transform(X, y)`와 같지 않습니다.

[`fit_transform`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder.fit_transform "(sklref에서)")은 내부적으로 [교차 적합](../glossary.md#term-0) 방식에 의존해 타깃 정보가 훈련 시점의 표현으로 누출되는 것을 막습니다. 이는 특히 유용한 정보가 없고 카디널리티가 높은 범주형 변수(각 범주가 몇 번만 나타나는 고유 범주가 많은 특성)에서 중요하며, 뒤따르는 모델이 가짜 상관관계에 과대적합되는 것을 막는 데도 도움이 됩니다. [`fit_transform`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder.fit_transform "(sklref에서)")에서는 훈련 데이터를 (`cv` 매개변수로 결정되는) *k*개의 폴드로 분할하고, 각 폴드는 *다른 k-1*개의 폴드를 사용해 학습한 인코딩으로 인코딩합니다. 이런 이유로 훈련 데이터는 항상 `fit_transform(X_train, y_train)`으로 훈련하고 변환해야 합니다.

이 도표는 기본값 `cv=5`를 사용하는 [`fit_transform`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder.fit_transform "(sklref에서)")의 [교차 적합](../glossary.md#term-0) 방식을 보여 줍니다.

[![../../../../scikit-learn/_images/target_encoder_cross_validation.svg](../../../scikit-learn/_images/target_encoder_cross_validation.svg)](../../../scikit-learn/_images/target_encoder_cross_validation.svg)

[`fit`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder.fit "(sklref에서)") 메서드는 [교차 적합](../glossary.md#term-0) 방식을 사용하지 **않으며** 전체 훈련 세트에서 인코딩 하나를 학습합니다. 위에서 말한 것처럼 데이터 누출을 일으킬 수 있으므로 이 메서드는 사용하지 않는 것이 좋습니다. 대신 [`fit_transform`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder.fit_transform "(sklref에서)")을 사용하세요.

[`fit_transform`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder.fit_transform "(sklref에서)") 중에 인코더는 전체 훈련 데이터에서 범주 인코딩을 학습해 `encodings_` 어트리뷰트에 저장합니다. [교차 적합](../glossary.md#term-0) 과정에서 각 폴드에 대해 학습한 중간 인코딩은 일시적이며 저장되지 않습니다. 저장된 인코딩은 이후 `encoder.transform(X_test)`로 테스트 데이터를 변환하는 데 사용할 수 있습니다.

참고

[`TargetEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder "(sklref에서)")는 `np.nan`이나 `None` 같은 결측값을 또 다른 범주로 간주해 다른 범주처럼 인코딩합니다. `fit` 중에 보지 못한 범주는 타깃 평균, 즉 `target_mean_`으로 인코딩됩니다.

예제

- [Comparing Target Encoder with Other Encoders](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_target_encoder.html#sphx-glr-auto-examples-preprocessing-plot-target-encoder-py "(sklref에서)")
- [Target Encoder's Internal Cross fitting](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_target_encoder_cross_val.html#sphx-glr-auto-examples-preprocessing-plot-target-encoder-cross-val-py "(sklref에서)")

참고 문헌

[[MIC](#id4)]

[Micci-Barreca, Daniele. “A preprocessing scheme for high-cardinality
categorical attributes in classification and prediction problems”
SIGKDD Explor. Newsl. 3, 1 (July 2001), 27-32.](https://doi.org/10.1145/507533.507538)

[[PAR](#id3)]

[Pargent, F., Pfisterer, F., Thomas, J. et al. “Regularized target
encoding outperforms traditional methods in supervised machine learning with
high cardinality features” Comput Stat 37, 2671-2692 (2022)](https://doi.org/10.1007/s00180-022-01207-6)

## 8.3.5. 이산화

[이산화](https://en.wikipedia.org/wiki/Discretization_of_continuous_features)(양자화 또는 구간화라고도 함)는 연속 특성을 이산값으로 분할하는 방법을 제공합니다. 연속 특성이 있는 일부 데이터셋은 이산화에서 이점을 얻을 수 있습니다. 이산화는 연속 속성의 데이터셋을 명목형 속성만 있는 데이터셋으로 변환할 수 있기 때문입니다.

원-핫 인코딩된 이산화 특성은 해석 가능성을 유지하면서 모델의 표현력을 높일 수 있습니다. 예를 들어 이산화기로 전처리하면 선형 모델에 비선형성을 도입할 수 있습니다. 더 고급 가능성, 특히 매끄러운 것은 아래의 [다항 특성 생성하기](#generating-polynomial-features)를 참고하세요.

### 8.3.5.1. K구간 이산화

[`KBinsDiscretizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.KBinsDiscretizer.html#sklearn.preprocessing.KBinsDiscretizer "(sklref에서)")는 특성을 `k`개의 구간으로 이산화합니다:

```python
>>> X = np.array([[ -3., 5., 15 ],
...               [  0., 6., 14 ],
...               [  6., 3., 11 ]])
>>> est = preprocessing.KBinsDiscretizer(n_bins=[3, 2, 2], encode='ordinal').fit(X)
```

기본적으로 출력은 희소 행렬로 원-핫 인코딩되며([범주형 특성 인코딩하기](#preprocessing-categorical-features) 참고), 이는 `encode` 매개변수로 구성할 수 있습니다. 각 특성에 대해 `fit` 중에 구간 경계를 계산하며, 이는 구간의 수와 함께 간격을 정의합니다. 따라서 현재 예에서 이 간격들은 다음과 같이 정의됩니다.

- 특성 1: \({[-\infty, -1), [-1, 2), [2, \infty)}\)
- 특성 2: \({[-\infty, 5), [5, \infty)}\)
- 특성 3: \({[-\infty, 14), [14, \infty)}\)

이 구간 간격에 기반해 `X`는 다음과 같이 변환됩니다:

```python
>>> est.transform(X)
array([[ 0., 1., 1.],
       [ 1., 1., 1.],
       [ 2., 0., 0.]])
```

결과 데이터셋에는 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")에서 이어서 사용할 수 있는 순서형 속성이 들어 있습니다.

이산화는 연속 데이터의 히스토그램을 만드는 것과 비슷합니다. 하지만 히스토그램은 특정 구간에 속하는 특성을 세는 데 초점을 맞추는 반면, 이산화는 특성값을 이 구간들에 할당하는 데 초점을 맞춥니다.

[`KBinsDiscretizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.KBinsDiscretizer.html#sklearn.preprocessing.KBinsDiscretizer "(sklref에서)")는 `strategy` 매개변수로 선택할 수 있는 여러 구간화 전략을 구현합니다. ‘uniform’ 전략은 너비가 일정한 구간을 사용합니다. ‘quantile’ 전략은 분위숫값을 사용해 각 특성에서 데이터가 균등하게 채워진 구간을 만듭니다. ‘kmeans’ 전략은 각 특성에 독립적으로 수행한 k-평균 군집화 절차에 기반해 구간을 정의합니다.

이산화 전략을 정의하는 콜러블을 [`FunctionTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.FunctionTransformer.html#sklearn.preprocessing.FunctionTransformer "(sklref에서)")에 전달해 사용자 정의 구간을 지정할 수 있다는 점을 알아 두세요. 예를 들어 Pandas 함수 [`pandas.cut`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)")을 사용할 수 있습니다:

```python
>>> import pandas as pd
>>> import numpy as np
>>> from sklearn import preprocessing
>>>
>>> bins = [0, 1, 13, 20, 60, np.inf]
>>> labels = ['infant', 'kid', 'teen', 'adult', 'senior citizen']
>>> transformer = preprocessing.FunctionTransformer(
...     pd.cut, kw_args={'bins': bins, 'labels': labels, 'retbins': False}
... )
>>> X = np.array([0.2, 2, 15, 25, 97])
>>> transformer.fit_transform(X)
['infant', 'kid', 'teen', 'adult', 'senior citizen']
Categories (5, str): ['infant' < 'kid' < 'teen' < 'adult' < 'senior citizen']
```

예제

- [Using KBinsDiscretizer to discretize continuous features](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_discretization.html#sphx-glr-auto-examples-preprocessing-plot-discretization-py "(sklref에서)")
- [Feature discretization](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_discretization_classification.html#sphx-glr-auto-examples-preprocessing-plot-discretization-classification-py "(sklref에서)")
- [Demonstrating the different strategies of KBinsDiscretizer](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_discretization_strategies.html#sphx-glr-auto-examples-preprocessing-plot-discretization-strategies-py "(sklref에서)")

### 8.3.5.2. 특성 이진화

**특성 이진화**는 **수치형 특성에 임곗값을 적용해 불리언 값을 얻는** 과정입니다. 이는 입력 데이터가 다변량 [베르누이 분포](https://en.wikipedia.org/wiki/Bernoulli_distribution)를 따른다고 가정하는 뒤따르는 확률적 추정기에 유용할 수 있습니다. 예를 들어 [`BernoulliRBM`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.BernoulliRBM.html#sklearn.neural_network.BernoulliRBM "(sklref에서)")이 이런 경우입니다.

텍스트 처리 커뮤니티에서는 정규화된 횟수(용어 빈도라고도 함)나 TF-IDF 값을 갖는 특성이 실제로 조금 더 좋은 성능을 내는 경우가 많더라도, (아마 확률적 추론을 단순하게 하기 위해) 이진 특성값을 흔히 사용합니다.

[`Normalizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Normalizer.html#sklearn.preprocessing.Normalizer "(sklref에서)")와 마찬가지로 유틸리티 클래스 [`Binarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Binarizer.html#sklearn.preprocessing.Binarizer "(sklref에서)")는 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")의 초기 단계에서 사용하기 위한 것입니다. 각 샘플을 다른 샘플과 독립적으로 처리하므로 `fit` 메서드는 아무 일도 하지 않습니다:

```python
>>> X = [[ 1., -1.,  2.],
...      [ 2.,  0.,  0.],
...      [ 0.,  1., -1.]]

>>> binarizer = preprocessing.Binarizer().fit(X)  # fit does nothing
>>> binarizer
Binarizer()

>>> binarizer.transform(X)
array([[1., 0., 1.],
       [1., 0., 0.],
       [0., 1., 0.]])
```

이진화기의 임곗값을 조정할 수 있습니다:

```python
>>> binarizer = preprocessing.Binarizer(threshold=1.1)
>>> binarizer.transform(X)
array([[0., 0., 1.],
       [1., 0., 0.],
       [0., 0., 0.]])
```

[`Normalizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Normalizer.html#sklearn.preprocessing.Normalizer "(sklref에서)") 클래스와 마찬가지로 preprocessing 모듈은 변환기 API가 필요하지 않을 때 사용할 수 있는 동반 함수 [`binarize`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.binarize.html#sklearn.preprocessing.binarize "(sklref에서)")를 제공합니다.

[`Binarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Binarizer.html#sklearn.preprocessing.Binarizer "(sklref에서)")는 `k = 2`이고 구간 경계가 `threshold` 값에 있는 [`KBinsDiscretizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.KBinsDiscretizer.html#sklearn.preprocessing.KBinsDiscretizer "(sklref에서)")와 비슷하다는 점에 유의하세요.

희소 입력

[`binarize`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.binarize.html#sklearn.preprocessing.binarize "(sklref에서)")와 [`Binarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Binarizer.html#sklearn.preprocessing.Binarizer "(sklref에서)")는 **밀집 배열 유사 객체와 scipy.sparse의 희소 행렬을 모두 입력으로** 받습니다.

희소 입력의 경우 데이터는 **압축 희소 행 표현으로 변환됩니다**(`scipy.sparse.csr_matrix` 참고). 불필요한 메모리 복사를 피하려면 앞 단계에서 CSR 표현을 선택하는 것이 좋습니다.

## 8.3.6. 결측값 대치

결측값을 대치하는 도구는 [결측값 대치](impute.md#impute)에서 다룹니다.

## 8.3.7. 다항 특성 생성하기

입력 데이터의 비선형 특성을 고려해 모델에 복잡도를 더하는 것이 유용한 경우가 많습니다. 다항식에 기반한 두 가지 방법을 소개합니다. 첫 번째는 순수한 다항식을 사용하고, 두 번째는 스플라인, 즉 조각별 다항식을 사용합니다.

### 8.3.7.1. 다항 특성

간단하고 흔히 사용하는 방법은 특성의 고차 항과 상호작용 항을 얻을 수 있는 다항 특성입니다. 이는 [`PolynomialFeatures`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.PolynomialFeatures.html#sklearn.preprocessing.PolynomialFeatures "(sklref에서)")에 구현되어 있습니다:

```python
>>> import numpy as np
>>> from sklearn.preprocessing import PolynomialFeatures
>>> X = np.arange(6).reshape(3, 2)
>>> X
array([[0, 1],
       [2, 3],
       [4, 5]])
>>> poly = PolynomialFeatures(2)
>>> poly.fit_transform(X)
array([[ 1.,  0.,  1.,  0.,  0.,  1.],
       [ 1.,  2.,  3.,  4.,  6.,  9.],
       [ 1.,  4.,  5., 16., 20., 25.]])
```

X의 특성이 \((X_1, X_2)\)에서 \((1, X_1, X_2, X_1^2, X_1X_2, X_2^2)\)로 변환되었습니다.

어떤 경우에는 특성 사이의 상호작용 항만 필요하며, 이는 `interaction_only=True` 설정으로 얻을 수 있습니다:

```python
>>> X = np.arange(9).reshape(3, 3)
>>> X
array([[0, 1, 2],
       [3, 4, 5],
       [6, 7, 8]])
>>> poly = PolynomialFeatures(degree=3, interaction_only=True)
>>> poly.fit_transform(X)
array([[  1.,   0.,   1.,   2.,   0.,   0.,   2.,   0.],
       [  1.,   3.,   4.,   5.,  12.,  15.,  20.,  60.],
       [  1.,   6.,   7.,   8.,  42.,  48.,  56., 336.]])
```

X의 특성이 \((X_1, X_2, X_3)\)에서 \((1, X_1, X_2, X_3, X_1X_2, X_1X_3, X_2X_3, X_1X_2X_3)\)로 변환되었습니다.

다항 [커널 함수](svm.md#svm-kernels)를 사용할 때 [커널 방법](https://en.wikipedia.org/wiki/Kernel_method)(예: [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)"), [`KernelPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.KernelPCA.html#sklearn.decomposition.KernelPCA "(sklref에서)"))에서 다항 특성이 암묵적으로 사용된다는 점에 유의하세요.

만든 다항 특성을 사용하는 릿지 회귀는 [Polynomial and Spline interpolation](https://scikit-learn.org/stable/auto_examples/linear_model/plot_polynomial_interpolation.html#sphx-glr-auto-examples-linear-model-plot-polynomial-interpolation-py "(sklref에서)")를 참고하세요.

### 8.3.7.2. 스플라인 변환기

특성의 순수한 다항식 대신 비선형 항을 추가하는 또 다른 방법은 [`SplineTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.SplineTransformer.html#sklearn.preprocessing.SplineTransformer "(sklref에서)")를 사용해 각 특성에 대해 스플라인 기저 함수를 생성하는 것입니다. 스플라인은 다항식 차수와 매듭의 위치로 매개변수화되는 조각별 다항식입니다. [`SplineTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.SplineTransformer.html#sklearn.preprocessing.SplineTransformer "(sklref에서)")는 B-스플라인 기저를 구현합니다. 아래의 참고 문헌을 확인하세요.

참고

[`SplineTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.SplineTransformer.html#sklearn.preprocessing.SplineTransformer "(sklref에서)")는 각 특성을 따로 처리합니다. 즉 상호작용 항을 제공하지 않습니다.

다항식에 비해 스플라인의 장점은 다음과 같습니다.

- B-스플라인은 고정된 낮은 차수(보통 3)를 유지하고 매듭의 수를 절약해서 조정하면 매우 유연하고 강건합니다. 다항식은 더 높은 차수가 필요하며, 이는 다음 항목으로 이어집니다.
- B-스플라인은 다항식과 달리 경계에서 진동하는 동작이 없습니다(다항식은 차수가 높을수록 더 나쁩니다). 이는 [룽게 현상](https://en.wikipedia.org/wiki/Runge%27s_phenomenon)으로 알려져 있습니다.
- B-스플라인은 경계 밖, 즉 적합된 값의 범위 밖으로 외삽하는 좋은 옵션을 제공합니다. `extrapolation` 옵션을 살펴보세요.
- B-스플라인은 띠 구조의 특성 행렬을 생성합니다. 단일 특성에 대해 모든 행에는 0이 아닌 요소가 `degree + 1`개만 있으며, 이들은 연속해서 나타나고 양수이기도 합니다. 그 결과 [방데르몽드 행렬](https://en.wikipedia.org/wiki/Vandermonde_matrix)이라고 하는 다항식의 행렬과는 크게 대조적으로, 조건수가 작은 것과 같은 좋은 수치적 성질을 가진 행렬이 됩니다. 작은 조건수는 선형 모델의 안정적인 알고리즘에 중요합니다.

다음 코드 조각은 스플라인이 작동하는 모습을 보여 줍니다:

```python
>>> import numpy as np
>>> from sklearn.preprocessing import SplineTransformer
>>> X = np.arange(5).reshape(5, 1)
>>> X
array([[0],
       [1],
       [2],
       [3],
       [4]])
>>> spline = SplineTransformer(degree=2, n_knots=3)
>>> spline.fit_transform(X)
array([[0.5  , 0.5  , 0.   , 0.   ],
       [0.125, 0.75 , 0.125, 0.   ],
       [0.   , 0.5  , 0.5  , 0.   ],
       [0.   , 0.125, 0.75 , 0.125],
       [0.   , 0.   , 0.5  , 0.5  ]])
```

`X`가 정렬되어 있으므로 띠 행렬 출력을 쉽게 볼 수 있습니다. `degree=2`이면 가운데 대각선 세 개만 0이 아닙니다. 차수가 높을수록 스플라인이 더 많이 겹칩니다.

흥미롭게도 `knots = strategy`이면 `degree=0`인 [`SplineTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.SplineTransformer.html#sklearn.preprocessing.SplineTransformer "(sklref에서)")는 `encode='onehot-dense'`이고 `n_bins = n_knots - 1`인 [`KBinsDiscretizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.KBinsDiscretizer.html#sklearn.preprocessing.KBinsDiscretizer "(sklref에서)")와 같습니다.

예제

- [Polynomial and Spline interpolation](https://scikit-learn.org/stable/auto_examples/linear_model/plot_polynomial_interpolation.html#sphx-glr-auto-examples-linear-model-plot-polynomial-interpolation-py "(sklref에서)")
- [Time-related feature engineering](https://scikit-learn.org/stable/auto_examples/applications/plot_cyclical_feature_engineering.html#sphx-glr-auto-examples-applications-plot-cyclical-feature-engineering-py "(sklref에서)")

참고 문헌

- Eilers, P., & Marx, B. (1996). [Flexible Smoothing with B-splines and
  Penalties](https://doi.org/10.1214/ss/1038425655). Statist. Sci. 11 (1996), no. 2, 89–121.
- Perperoglou, A., Sauerbrei, W., Abrahamowicz, M. et al. [A review of
  spline function procedures in R](https://doi.org/10.1186/s12874-019-0666-3).
  BMC Med Res Methodol 19, 46 (2019).

## 8.3.8. 사용자 정의 변환기

데이터 정제나 처리를 돕기 위해 기존 Python 함수를 변환기로 바꾸고 싶은 경우가 많습니다. [`FunctionTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.FunctionTransformer.html#sklearn.preprocessing.FunctionTransformer "(sklref에서)")를 사용하면 임의의 함수로 변환기를 구현할 수 있습니다. 예를 들어 파이프라인에서 로그 변환을 적용하는 변환기를 만들려면 다음과 같이 하세요:

```python
>>> import numpy as np
>>> from sklearn.preprocessing import FunctionTransformer
>>> transformer = FunctionTransformer(np.log1p, validate=True)
>>> X = np.array([[0, 1], [2, 3]])
>>> # Since FunctionTransformer is no-op during fit, we can call transform directly
>>> transformer.transform(X)
array([[0.        , 0.69314718],
       [1.09861229, 1.38629436]])
```

`check_inverse=True`로 설정하고 `transform` 전에 `fit`을 호출하면 `func`와 `inverse_func`가 서로 역함수인지 확인할 수 있습니다. 이때 경고가 발생하며 `filterwarnings`를 사용해 오류로 바꿀 수 있다는 점에 유의하세요:

```python
>>> import warnings
>>> warnings.filterwarnings("error", message=".*check_inverse*.",
...                         category=UserWarning, append=False)
```

[`FunctionTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.FunctionTransformer.html#sklearn.preprocessing.FunctionTransformer "(sklref에서)")를 사용해 텍스트 데이터에서 특성을 추출하는 방법을 보여 주는 전체 코드 예는 [Column Transformer with Heterogeneous Data Sources](https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer.html#sphx-glr-auto-examples-compose-plot-column-transformer-py "(sklref에서)")와 [Time-related feature engineering](https://scikit-learn.org/stable/auto_examples/applications/plot_cyclical_feature_engineering.html#sphx-glr-auto-examples-applications-plot-cyclical-feature-engineering-py "(sklref에서)")를 참고하세요.
