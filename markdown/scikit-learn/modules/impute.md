<!-- 원문: https://scikit-learn.org/stable/modules/impute.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 8.4. 결측값 대치

결측값이 있는 머신러닝의 핵심 사항

- 결측값이 있는 행을 제거하지 마세요. 편향이 생길 위험이 있습니다.
- [일부 지도 학습 방법](#estimators-that-handle-nan)(보통 트리 기반 학습기)은 결측값이 있는 데이터에서 기본적으로 예측할 수 있으며, 추가 비용 없이 상당히 잘 작동합니다.
- 대치는 계산 비용이 매우 클 수 있으며, 이후의 예측 성능을 높이는 효과는 빠르게 줄어듭니다 [[3]](#id8).

여러 가지 이유로 많은 실제 데이터셋에는 결측값이 있으며, 보통 공백, NaN 또는 다른 자리 표시자로 인코딩됩니다. 결측값은 잘못된 측정, 응답하지 않은 설문 항목, 또는 단순히 기록되지 않은 정보에서 발생하며, 데이터 `X`와 타깃 `y` 모두에 영향을 줄 수 있습니다. 대부분의 scikit-learn 추정기는 배열의 모든 항목이 숫자이고 의미가 있다고 가정하므로, 불완전한 데이터에서 직접 훈련할 수 없습니다.

이 요구 사항을 충족하는 단순한 방법은 결측값이 있는 모든 행이나 열을 버리는 것입니다. 이는 두 가지 면에서 해롭습니다. 그 사례들의 가치 있는 정보를 잃게 되고, (값이 완전히 무작위로 누락된 경우가 아니면) 남은 샘플이 원래 모집단을 대표하는 경우가 드물기 때문에 일반적으로 편향이 생깁니다. 타깃에도 같은 주의가 필요합니다. 결과 `y`를 알 수 없는 샘플을 알리지 않고 제거하면 분석이 편향됩니다. 특히 결과가 아직 관측되지 않은 경우는 [중도 절단 문제](https://en.wikipedia.org/wiki/Survival_analysis#Censoring)이며, 데이터를 버리지 말고 [생존 분석](https://en.wikipedia.org/wiki/Survival_analysis)의 전용 방법으로 처리해야 합니다.

이 페이지에서 설명하는 도구는 `X`의 결측값을 다룹니다. 데이터를 버리는 것보다 더 좋은 전략은 결측값을 대치하는 것, 즉 데이터의 알려진 부분에서 추론하는 것입니다([대치](../glossary.md#term-imputation)에 관한 용어집 항목 참고). scikit-learn은 [`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)")로 간단한 열 통계량을 제공하며, 모델 기반의 [`IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)")와 [`KNNImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.KNNImputer.html#sklearn.impute.KNNImputer "(sklref에서)")도 제공합니다.

대치 품질에는 주로 예측이 아니라 데이터 자체를 재구성하는 것이 목적일 때 투자하세요. 목표가 데이터 재구성이 아니라 예측일 때는 다음과 같은 몇 가지 개략적인 지침이 이 도구들 중에서 선택하는 데 도움이 됩니다 [[3]](#id8).

- 간단하게 시작하세요. [`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)")를 사용한 상수 대치 또는 평균/최빈값 대치는 강력하고 저렴한 기준선이며, 더 정교한 대치는 예측 성능에서 아주 작은 이득만 가져오는 경우가 많습니다.
- 결측 항목을 표시하세요. 결측 지시자(대치기의 `add_indicator` 옵션 또는 [`MissingIndicator`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.MissingIndicator.html#sklearn.impute.MissingIndicator "(sklref에서)"))를 추가하면 값이 완전히 무작위로 누락된 경우에도 예측에 도움이 되는 경향이 있습니다.
- 지도 학습기 단계에서는 표현력이 큰 모델을 선호하세요. 유연한 추정기는 정교한 대치에서 얻는 이득이 더 적으며, 일부는 대치 없이 결측값을 기본적으로 처리합니다([NaN 값을 처리하는 추정기](#estimators-that-handle-nan) 참고).
- 정교한 대치는 예측에 도움이 될 수 있지만 계산 비용이 매우 클 수 있습니다(데이터 크기에 따른 확장성이 좋지 않습니다).
- 대치 품질에는 주로 예측이 아니라 데이터 자체를 재구성하는 것이 목적일 때 많이 투자하세요.

## 8.4.1. 단변량 대치와 다변량 대치 비교

대치 알고리즘의 한 유형은 단변량으로, i번째 특성 차원의 값을 그 특성 차원에 있는 결측이 아닌 값만 사용해 대치합니다(예: [`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)")). 반면 다변량 대치 알고리즘은 사용할 수 있는 특성 차원의 전체 집합을 사용해 결측값을 추정합니다(예: [`IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)")).

## 8.4.2. 단변량 특성 대치

[`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)") 클래스는 결측값을 대치하는 기본 전략을 제공합니다. 결측값은 제공된 상숫값이나, 결측값이 있는 각 열의 통계량(평균, 중앙값 또는 최빈값)을 사용해 대치할 수 있습니다. 이 클래스에서는 여러 가지 결측값 인코딩도 사용할 수 있습니다.

다음 코드 조각은 `np.nan`으로 인코딩된 결측값을, 결측값이 있는 열(축 0)의 평균값을 사용해 바꾸는 방법을 보여 줍니다:

```python
>>> import numpy as np
>>> from sklearn.impute import SimpleImputer
>>> imp = SimpleImputer(missing_values=np.nan, strategy='mean')
>>> imp.fit([[1, 2], [np.nan, 3], [7, 6]])
SimpleImputer()
>>> X = [[np.nan, 2], [6, np.nan], [7, 6]]
>>> print(imp.transform(X))
[[4.          2.        ]
 [6.          3.666]
 [7.          6.        ]]
```

[`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)") 클래스는 희소 행렬도 지원합니다:

```python
>>> import scipy.sparse as sp
>>> X = sp.csc_array([[1, 2], [0, -1], [8, 4]])
>>> imp = SimpleImputer(missing_values=-1, strategy='mean')
>>> imp.fit(X)
SimpleImputer(missing_values=-1)
>>> X_test = sp.csc_array([[-1, 2], [6, -1], [7, 6]])
>>> print(imp.transform(X_test).toarray())
[[3. 2.]
 [6. 3.]
 [7. 6.]]
```

이 형식은 행렬에 결측값을 암묵적으로 저장하는 데 사용하기 위한 것이 아니라는 점에 유의하세요. 변환할 때 행렬이 밀집되기 때문입니다. 0으로 인코딩된 결측값은 밀집 입력과 함께 사용해야 합니다.

[`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)") 클래스는 `'most_frequent'` 전략이나 `'constant'` 전략을 사용할 때 문자열 값이나 pandas categorical로 표현된 범주형 데이터도 지원합니다:

```python
>>> import pandas as pd
>>> df = pd.DataFrame([["a", "x"],
...                    [np.nan, "y"],
...                    ["a", np.nan],
...                    ["b", "y"]], dtype="category")
...
>>> imp = SimpleImputer(strategy="most_frequent")
>>> print(imp.fit_transform(df))
[['a' 'x']
 ['a' 'y']
 ['a' 'y']
 ['b' 'y']]
```

사용법의 또 다른 예는 [Imputing missing values before building an estimator](https://scikit-learn.org/stable/auto_examples/impute/plot_missing_values.html#sphx-glr-auto-examples-impute-plot-missing-values-py "(sklref에서)")를 참고하세요.

## 8.4.3. 다변량 특성 대치

더 정교한 방법은 결측값이 있는 각 특성을 다른 특성의 함수로 모델링하고 그 추정값을 대치에 사용하는 [`IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)") 클래스를 사용하는 것입니다. 이는 반복적인 라운드 로빈 방식으로 수행합니다. 각 단계에서 특성 열 하나를 출력 `y`로 지정하고 다른 특성 열은 입력 `X`로 취급합니다. 알려진 `y`에 대해 `(X, y)`에서 회귀기를 학습시킵니다. 그런 다음 회귀기를 사용해 `y`의 결측값을 예측합니다. 이를 각 특성에 대해 반복적으로 수행하고, 대치 라운드를 `max_iter`번 반복합니다. 마지막 대치 라운드의 결과가 반환됩니다.

```python
>>> import numpy as np
>>> from sklearn.impute import IterativeImputer
>>> imp = IterativeImputer(max_iter=10, random_state=0)
>>> imp.fit([[1, 2], [3, 6], [4, 8], [np.nan, 3], [7, np.nan]])
IterativeImputer(random_state=0)
>>> X_test = [[np.nan, 2], [6, np.nan], [np.nan, 6]]
>>> # the model learns that the second feature is double the first
>>> print(np.round(imp.transform(X_test)))
[[ 1.  2.]
 [ 6. 12.]
 [ 3.  6.]]
```

[`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)")와 [`IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)")는 모두 대치를 지원하는 복합 추정기를 만드는 방법으로 Pipeline에서 사용할 수 있습니다. [Imputing missing values before building an estimator](https://scikit-learn.org/stable/auto_examples/impute/plot_missing_values.html#sphx-glr-auto-examples-impute-plot-missing-values-py "(sklref에서)")를 참고하세요.

### 8.4.3.1. 수렴과 줄어드는 이득

[`IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)")는 라운드 로빈 대치를 `max_iter` 라운드 동안 반복하며, 연속된 두 라운드 사이의 변화가 `tol` 아래로 떨어지면 일찍 중단합니다(`sample_posterior=False`인 경우). 실제로는 대치된 값이 수렴하지 않는 경우가 많습니다. 라운드 로빈 방식은 고정점에 도달한다는 보장이 없으므로, 반복 횟수는 충족해야 할 목표라기보다 사용할 수 있는 시간 예산과의 절충으로 보는 것이 가장 좋습니다.

목표가 예측이면 이는 거의 문제가 되지 않습니다. Le Morvan과 Varoquaux [[3]](#id8)는 이득이 크게 줄어든다고 보고합니다. 대치 정확도가 더 좋아져도 뒤따르는 예측 성능의 이득은 작으며, 특히 표현력이 큰 모델과 결측 지시자(`add_indicator`)를 사용하면 그렇습니다.

실제로는 수렴에 투자하는 것보다 작고 고정된 `max_iter`(즉 `max_iter=10`)를 결측 지시자 및 표현력이 큰 뒤따르는 모델과 함께 사용하는 것을 선호하세요. 예측이 아니라 대치 자체가 목표이면(즉 *데이터를 재구성*하기 위해서이면) 반복 횟수(즉 `max_iter>50`)와 대치기의 선택이 더 중요하며, 해당 작업에서 평가해야 합니다.

### 8.4.3.2. IterativeImputer의 유연성

R 데이터 과학 생태계에는 Amelia, mi, mice, missForest 등 잘 확립된 대치 패키지가 많이 있습니다. missForest는 널리 쓰이며, 결측 특성값을 예측하는 데 사용할 서로 다른 회귀기를 전달해 [`IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)")로 모두 구현할 수 있는 여러 순차 대치 알고리즘의 특정 사례임이 밝혀졌습니다. missForest의 경우 이 회귀기는 랜덤 포레스트입니다. [Imputing missing values with variants of IterativeImputer](https://scikit-learn.org/stable/auto_examples/impute/plot_iterative_imputer_variants_comparison.html#sphx-glr-auto-examples-impute-plot-iterative-imputer-variants-comparison-py "(sklref에서)")를 참고하세요.

### 8.4.3.3. 다중 대치와 단일 대치 비교

통계 커뮤니티에서는 예를 들어 단일 특성 행렬에 대해 별도의 대치를 `m`개 생성하는 다중 대치를 수행하는 것이 일반적입니다. 그런 다음 이 `m`개의 대치 각각을 이후의 분석 파이프라인(예: 특성 공학, 군집화, 회귀, 분류)에 통과시킵니다. `m`개의 최종 분석 결과(예: 떼어 둔 데이터의 검증 오차)를 통해 데이터 과학자는 결측값으로 생긴 본질적인 불확실성의 결과로 분석 결과가 어떻게 달라질 수 있는지 이해할 수 있습니다. 이런 방법을 다중 대치라고 합니다.

[`IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)") 구현은 R MICE 패키지(Multivariate Imputation by Chained Equations) [[1]](#id6)에서 영감을 받았지만, 여러 대치 대신 단일 대치를 반환한다는 점이 다릅니다. 하지만 `sample_posterior=True`일 때 같은 데이터셋에 서로 다른 난수 시드로 반복해서 적용하면 [`IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)")를 다중 대치에도 사용할 수 있습니다. 다중 대치와 단일 대치에 관한 자세한 논의는 [[2]](#id7)의 4장을 참고하세요.

사용자가 결측값으로 인한 불확실성을 측정하는 데 관심이 없을 때, 예측과 분류의 맥락에서 단일 대치와 다중 대치가 얼마나 유용한지는 아직 풀리지 않은 문제입니다.

[`IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)")의 `transform` 메서드 호출은 샘플의 수를 바꿀 수 없다는 점에 유의하세요. 따라서 `transform`을 한 번 호출하는 것으로는 다중 대치를 수행할 수 없습니다.

참고 문헌

[[1](#id4)]

[Stef van Buuren, Karin Groothuis-Oudshoorn (2011). “mice: Multivariate
Imputation by Chained Equations in R”. Journal of Statistical Software 45:
1-67.](https://www.jstatsoft.org/article/view/v045i03)

[[2](#id5)]

Roderick J A Little and Donald B Rubin (1986). “Statistical Analysis
with Missing Data”. John Wiley & Sons, Inc., New York, NY, USA.

[3]
([1](#id1),[2](#id2),[3](#id3))

[Marine Le Morvan, Gaël Varoquaux (2025). “Imputation for prediction:
beware of diminishing returns”. International Conference on Learning
Representations (ICLR).](https://arxiv.org/abs/2407.19804)

## 8.4.4. 최근접 이웃 대치

[`KNNImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.KNNImputer.html#sklearn.impute.KNNImputer "(sklref에서)") 클래스는 k-최근접 이웃 접근법을 사용해 결측값을 채우는 대치를 제공합니다. 기본적으로 결측값을 지원하는 유클리드 거리 척도인 [`nan_euclidean_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.nan_euclidean_distances.html#sklearn.metrics.pairwise.nan_euclidean_distances "(sklref에서)")를 사용해 최근접 이웃을 찾습니다. 각 결측 특성은 그 특성의 값이 있는 최근접 이웃 `n_neighbors`개의 값을 사용해 대치합니다. 이웃의 특성은 균등하게 평균하거나 각 이웃까지의 거리로 가중해 평균합니다. 샘플에 결측 특성이 둘 이상 있으면, 대치하는 특정 특성에 따라 그 샘플의 이웃이 다를 수 있습니다. 사용할 수 있는 이웃의 수가 `n_neighbors`보다 적고 훈련 세트까지의 정의된 거리가 없으면, 대치 중에 그 특성의 훈련 세트 평균을 사용합니다. 정의된 거리가 있는 이웃이 하나 이상 있으면, 대치 중에 나머지 이웃의 가중 평균이나 비가중 평균을 사용합니다. 훈련에서 특성이 항상 누락되어 있으면 `transform` 중에 제거됩니다. 방법론에 관한 자세한 내용은 [[OL2001]](#ol2001)을 참고하세요.

다음 코드 조각은 `np.nan`으로 인코딩된 결측값을, 결측값이 있는 샘플의 최근접 이웃 두 개의 평균 특성값을 사용해 바꾸는 방법을 보여 줍니다:

```python
>>> import numpy as np
>>> from sklearn.impute import KNNImputer
>>> nan = np.nan
>>> X = [[1, 2, nan], [3, 4, 3], [nan, 6, 5], [8, 8, 7]]
>>> imputer = KNNImputer(n_neighbors=2, weights="uniform")
>>> imputer.fit_transform(X)
array([[1. , 2. , 4. ],
       [3. , 4. , 3. ],
       [5.5, 6. , 5. ],
       [8. , 8. , 7. ]])
```

사용법의 또 다른 예는 [Imputing missing values before building an estimator](https://scikit-learn.org/stable/auto_examples/impute/plot_missing_values.html#sphx-glr-auto-examples-impute-plot-missing-values-py "(sklref에서)")를 참고하세요.

참고 문헌

[[OL2001](#id9)]

[Olga Troyanskaya, Michael Cantor, Gavin Sherlock, Pat Brown,
Trevor Hastie, Robert Tibshirani, David Botstein and Russ B. Altman,
Missing value estimation methods for DNA microarrays, BIOINFORMATICS
Vol. 17 no. 6, 2001 Pages 520-525.](https://academic.oup.com/bioinformatics/article/17/6/520/272365)

## 8.4.5. 특성의 수를 일정하게 유지하기

기본적으로 scikit-learn의 대치기는 완전히 비어 있는 특성, 즉 결측값만 들어 있는 열을 제거합니다. 예를 들면 다음과 같습니다:

```python
>>> imputer = SimpleImputer()
>>> X = np.array([[np.nan, 1], [np.nan, 2], [np.nan, 3]])
>>> imputer.fit_transform(X)
array([[1.],
       [2.],
       [3.]])
```

`np.nan`만 들어 있는 `X`의 첫 번째 특성이 대치 다음에 제거되었습니다. 이 특성은 예측 설정에 도움이 되지 않지만, 열을 제거하면 `X`의 형상이 바뀌므로 더 복잡한 머신러닝 파이프라인에서 대치기를 사용할 때 문제가 될 수 있습니다. `keep_empty_features` 매개변수를 사용하면 상숫값으로 대치해 비어 있는 특성을 유지할 수 있습니다. 대부분의 경우 이 상숫값은 0입니다:

```python
>>> imputer.set_params(keep_empty_features=True)
SimpleImputer(keep_empty_features=True)
>>> imputer.fit_transform(X)
array([[0., 1.],
       [0., 2.],
       [0., 3.]])
```

## 8.4.6. 대치된 값 표시하기

[`MissingIndicator`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.MissingIndicator.html#sklearn.impute.MissingIndicator "(sklref에서)") 변환기는 데이터셋을, 데이터셋에 결측값이 있는지 나타내는 대응하는 이진 행렬로 변환하는 데 유용합니다. 이 변환은 대치와 함께 사용하면 유용합니다. 대치를 사용할 때 어떤 값이 누락되어 있었는지에 관한 정보를 보존하면 유용한 정보가 될 수 있습니다. [`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)")와 [`IterativeImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html#sklearn.impute.IterativeImputer "(sklref에서)")에는 모두 불리언 매개변수 `add_indicator`(기본값은 `False`)가 있으며, `True`로 설정하면 [`MissingIndicator`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.MissingIndicator.html#sklearn.impute.MissingIndicator "(sklref에서)") 변환기의 출력을 대치기의 출력과 편리하게 쌓을 수 있다는 점에 유의하세요.

보통 `NaN`을 결측값의 자리 표시자로 사용합니다. 하지만 이는 데이터 타입을 float으로 강제합니다. `missing_values` 매개변수를 사용하면 정수 같은 다른 자리 표시자를 지정할 수 있습니다. 다음 예에서는 `-1`을 결측값으로 사용합니다:

```python
>>> from sklearn.impute import MissingIndicator
>>> X = np.array([[-1, -1, 1, 3],
...               [4, -1, 0, -1],
...               [8, -1, 1, 0]])
>>> indicator = MissingIndicator(missing_values=-1)
>>> mask_missing_values_only = indicator.fit_transform(X)
>>> mask_missing_values_only
array([[ True,  True, False],
       [False,  True,  True],
       [False,  True, False]])
```

`features` 매개변수는 마스크를 만들 특성을 선택하는 데 사용합니다. 기본값은 `fit` 시점에 결측값이 있는 특성의 대치기 마스크를 반환하는 `'missing-only'`입니다:

```python
>>> indicator.features_
array([0, 1, 3])
```

`features` 매개변수를 `'all'`로 설정하면 결측값이 있는지 여부와 관계없이 모든 특성을 반환합니다:

```python
>>> indicator = MissingIndicator(missing_values=-1, features="all")
>>> mask_all = indicator.fit_transform(X)
>>> mask_all
array([[ True,  True, False, False],
       [False,  True, False,  True],
       [False,  True, False, False]])
>>> indicator.features_
array([0, 1, 2, 3])
```

[`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")에서 [`MissingIndicator`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.MissingIndicator.html#sklearn.impute.MissingIndicator "(sklref에서)")를 사용할 때는 [`FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")이나 [`ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)")를 사용해 지시자 특성을 일반 특성에 추가하세요. 먼저 `iris` 데이터셋을 가져와 결측값을 몇 개 추가합니다.

```python
>>> from sklearn.datasets import load_iris
>>> from sklearn.impute import SimpleImputer, MissingIndicator
>>> from sklearn.model_selection import train_test_split
>>> from sklearn.pipeline import FeatureUnion, make_pipeline
>>> from sklearn.tree import DecisionTreeClassifier
>>> X, y = load_iris(return_X_y=True)
>>> mask = np.random.randint(0, 2, size=X.shape).astype(bool)
>>> X[mask] = np.nan
>>> X_train, X_test, y_train, _ = train_test_split(X, y, test_size=100,
...                                                random_state=0)
```

이제 [`FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")을 만듭니다. 분류기가 이 데이터에서 작동할 수 있도록 모든 특성을 [`SimpleImputer`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html#sklearn.impute.SimpleImputer "(sklref에서)")를 사용해 대치합니다. 또한 [`MissingIndicator`](https://scikit-learn.org/stable/modules/generated/sklearn.impute.MissingIndicator.html#sklearn.impute.MissingIndicator "(sklref에서)")의 지시자 변수를 추가합니다.

```python
>>> transformer = FeatureUnion(
...     transformer_list=[
...         ('features', SimpleImputer(strategy='mean')),
...         ('indicators', MissingIndicator())])
>>> transformer = transformer.fit(X_train, y_train)
>>> results = transformer.transform(X_test)
>>> results.shape
(100, 8)
```

물론 변환기로는 예측을 할 수 없습니다. 예측할 수 있으려면 이를 분류기(예: [`DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)"))와 함께 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")으로 감싸야 합니다.

```python
>>> clf = make_pipeline(transformer, DecisionTreeClassifier())
>>> clf = clf.fit(X_train, y_train)
>>> results = clf.predict(X_test)
>>> results.shape
(100,)
```

## 8.4.7. NaN 값을 처리하는 추정기

어떤 추정기는 전처리 없이 NaN 값을 처리하도록 설계되어 있습니다. 다음은 이런 추정기를 유형(cluster, regressor, classifier, transform)별로 분류한 목록입니다.

- **NaN 값을 허용하는 추정기, 유형** `cluster`**:**
  - [HDBSCAN](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.HDBSCAN.html)
- **NaN 값을 허용하는 추정기, 유형** `regressor`**:**
  - [BaggingRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.BaggingRegressor.html)
  - [DecisionTreeRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeRegressor.html)
  - [ExtraTreeRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeRegressor.html)
  - [ExtraTreesRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesRegressor.html)
  - [HistGradientBoostingRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html)
  - [RandomForestRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html)
  - [StackingRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingRegressor.html)
  - [VotingRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingRegressor.html)
- **NaN 값을 허용하는 추정기, 유형** `classifier`**:**
  - [BaggingClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.BaggingClassifier.html)
  - [DecisionTreeClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html)
  - [ExtraTreeClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeClassifier.html)
  - [ExtraTreesClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesClassifier.html)
  - [HistGradientBoostingClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html)
  - [RandomForestClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html)
  - [StackingClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html)
  - [VotingClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html)
- **NaN 값을 허용하는 추정기, 유형** `transformer`**:**
  - [IterativeImputer](https://scikit-learn.org/stable/modules/generated/sklearn.impute.IterativeImputer.html)
  - [KNNImputer](https://scikit-learn.org/stable/modules/generated/sklearn.impute.KNNImputer.html)
  - [MaxAbsScaler](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MaxAbsScaler.html)
  - [MinMaxScaler](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MinMaxScaler.html)
  - [MissingIndicator](https://scikit-learn.org/stable/modules/generated/sklearn.impute.MissingIndicator.html)
  - [OneHotEncoder](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OneHotEncoder.html)
  - [OrdinalEncoder](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OrdinalEncoder.html)
  - [PowerTransformer](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.PowerTransformer.html)
  - [QuantileTransformer](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.QuantileTransformer.html)
  - [RandomTreesEmbedding](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomTreesEmbedding.html)
  - [RobustScaler](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.RobustScaler.html)
  - [SimpleImputer](https://scikit-learn.org/stable/modules/generated/sklearn.impute.SimpleImputer.html)
  - [SplineTransformer](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.SplineTransformer.html)
  - [StackingClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingClassifier.html)
  - [StackingRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.StackingRegressor.html)
  - [StandardScaler](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html)
  - [TargetEncoder](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html)
  - [VarianceThreshold](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.VarianceThreshold.html)
  - [VotingClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html)
  - [VotingRegressor](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingRegressor.html)
