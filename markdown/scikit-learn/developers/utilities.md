<!-- 원문: https://scikit-learn.org/stable/developers/utilities.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 개발자를 위한 유틸리티

scikit-learn에는 개발을 돕는 여러 유틸리티가 있습니다. 이들은 [`sklearn.utils`](https://scikit-learn.org/stable/api/sklearn.utils.html#module-sklearn.utils "(sklref에서)")에 있으며 여러 범주의 도구를 포함합니다. 다음 함수와 클래스는 모두 [`sklearn.utils`](https://scikit-learn.org/stable/api/sklearn.utils.html#module-sklearn.utils "(sklref에서)") 모듈에 있습니다.

경고

이 유틸리티는 scikit-learn 패키지 내부에서 사용하기 위한 것입니다. scikit-learn 버전 사이에 안정적이라고 보장하지 않습니다. 특히 백포트는 scikit-learn의 의존성이 발전함에 따라 제거됩니다.

## 유효성 검사 도구

입력을 확인하고 검증하는 데 사용하는 도구입니다. 배열, 행렬 또는 희소 행렬을 인수로 받는 함수를 작성할 때는 해당하는 경우 다음을 사용해야 합니다.

- [`assert_all_finite`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.assert_all_finite.html#sklearn.utils.assert_all_finite "(sklref에서)"): 배열에 NaN이나 Inf가 있으면 오류를 발생시킵니다.
- [`as_float_array`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.as_float_array.html#sklearn.utils.as_float_array "(sklref에서)"): 입력을 실수 배열로 변환합니다. 희소 행렬을 전달하면 희소 행렬을 반환합니다.
- [`check_array`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.check_array.html#sklearn.utils.check_array "(sklref에서)"): 입력이 2차원 배열인지 확인하고, 희소 행렬이면 오류를 발생시킵니다. 허용할 희소 행렬 형식을 선택적으로 지정할 수 있으며, 1차원 또는 N차원 배열을 허용할 수도 있습니다. 기본적으로 [`assert_all_finite`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.assert_all_finite.html#sklearn.utils.assert_all_finite "(sklref에서)")를 호출합니다.
- [`check_X_y`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.check_X_y.html#sklearn.utils.check_X_y "(sklref에서)"): X와 y의 길이가 일치하는지 확인하고, X에 대해 check_array를, y에 대해 column_or_1d를 호출합니다. 다중 레이블 분류나 다중 타깃 회귀에서는 multi_output=True를 지정하면 y에 대해 check_array를 호출합니다.
- [`indexable`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.indexable.html#sklearn.utils.indexable "(sklref에서)"): 모든 입력 배열의 길이가 일치하고 safe_index로 슬라이싱하거나 인덱싱할 수 있는지 확인합니다. 교차 검증의 입력을 검증하는 데 사용됩니다.
- [`validation.check_memory`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.validation.check_memory.html#sklearn.utils.validation.check_memory "(sklref에서)")는 입력이 `joblib.Memory`와 유사한지 확인합니다. 즉 `sklearn.utils.Memory` 인스턴스로 변환할 수 있거나(보통 `cachedir`를 나타내는 str) 같은 인터페이스를 가지고 있는지 확인합니다.

코드가 난수 생성기에 의존한다면 `numpy.random.random`이나 `numpy.random.normal` 같은 함수를 절대 사용하지 않아야 합니다. 이런 방식은 단위 테스트에서 재현성 문제를 일으킬 수 있습니다. 대신 클래스나 함수에 전달된 `random_state` 인수로 만든 `numpy.random.RandomState` 객체를 사용해야 합니다. 그러면 아래의 [`check_random_state`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.check_random_state.html#sklearn.utils.check_random_state "(sklref에서)") 함수를 사용해 난수 생성기 객체를 만들 수 있습니다.

- [`check_random_state`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.check_random_state.html#sklearn.utils.check_random_state "(sklref에서)"): `random_state` 매개변수로 `np.random.RandomState` 객체를 만듭니다.

  - `random_state`가 `None` 또는 `np.random`이면 무작위로 초기화된 `RandomState` 객체를 반환합니다.
  - `random_state`가 정수이면 새 `RandomState` 객체의 시드로 사용합니다.
  - `random_state`가 `RandomState` 객체이면 그대로 전달합니다.

예를 들면 다음과 같습니다:

```python
>>> from sklearn.utils import check_random_state
>>> random_state = 0
>>> random_state = check_random_state(random_state)
>>> random_state.rand(4)
array([0.5488135 , 0.71518937, 0.60276338, 0.54488318])
```

scikit-learn과 호환되는 자신만의 추정기를 개발할 때는 다음 도우미를 사용할 수 있습니다.

- [`validation.check_is_fitted`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.validation.check_is_fitted.html#sklearn.utils.validation.check_is_fitted "(sklref에서)"): `transform`, `predict` 또는 비슷한 메서드를 호출하기 전에 추정기가 학습되었는지 확인합니다. 이 도우미를 사용하면 추정기 전체에서 표준화된 오류 메시지로 예외를 발생시킬 수 있습니다.
- [`validation.has_fit_parameter`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.validation.has_fit_parameter.html#sklearn.utils.validation.has_fit_parameter "(sklref에서)"): 주어진 추정기의 `fit` 메서드가 주어진 매개변수를 지원하는지 확인합니다.

## 효율적인 선형대수 및 배열 연산

- [`extmath.randomized_range_finder`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.extmath.randomized_range_finder.html#sklearn.utils.extmath.randomized_range_finder "(sklref에서)"): 치역이 입력의 치역을 근사하는 정규 직교 행렬을 구성합니다. 아래의 [`extmath.randomized_svd`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.extmath.randomized_svd.html#sklearn.utils.extmath.randomized_svd "(sklref에서)")에서 사용됩니다.
- [`extmath.randomized_svd`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.extmath.randomized_svd.html#sklearn.utils.extmath.randomized_svd "(sklref에서)"): k개로 절단된 무작위 SVD를 계산합니다. 이 알고리즘은 무작위화를 사용해 계산 속도를 높이면서 정확한 절단 특잇값 분해를 찾습니다. 큰 행렬에서 적은 수의 성분만 추출하려고 할 때 특히 빠릅니다.
- `arrayfuncs.cholesky_delete`: ([`lars_path`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.lars_path.html#sklearn.linear_model.lars_path "(sklref에서)")에서 사용) 촐레스키 분해에서 항목을 제거합니다.
- [`arrayfuncs.min_pos`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.arrayfuncs.min_pos.html#sklearn.utils.arrayfuncs.min_pos "(sklref에서)"): (`sklearn.linear_model.least_angle`에서 사용) 배열에 있는 양수 값의 최솟값을 찾습니다.
- [`extmath.fast_logdet`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.extmath.fast_logdet.html#sklearn.utils.extmath.fast_logdet "(sklref에서)"): 행렬의 행렬식의 로그를 효율적으로 계산합니다.
- [`extmath.density`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.extmath.density.html#sklearn.utils.extmath.density "(sklref에서)"): 희소 벡터의 밀도를 효율적으로 계산합니다.
- [`extmath.safe_sparse_dot`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.extmath.safe_sparse_dot.html#sklearn.utils.extmath.safe_sparse_dot "(sklref에서)"): `scipy.sparse` 입력을 올바르게 처리하는 내적입니다. 입력이 밀집이면 `numpy.dot`과 동등합니다.
- [`extmath.weighted_mode`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.extmath.weighted_mode.html#sklearn.utils.extmath.weighted_mode "(sklref에서)"): 각 항목이 실수 값 가중치를 가질 수 있게 하는 `scipy.stats.mode`의 확장입니다.
- [`resample`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.resample.html#sklearn.utils.resample "(sklref에서)"): 배열이나 희소 행렬을 일관된 방식으로 재표본추출합니다. 아래의 [`shuffle`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.shuffle.html#sklearn.utils.shuffle "(sklref에서)")에서 사용됩니다.
- [`shuffle`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.shuffle.html#sklearn.utils.shuffle "(sklref에서)"): 배열이나 희소 행렬을 일관된 방식으로 섞습니다. [`k_means`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.k_means.html#sklearn.cluster.k_means "(sklref에서)")에서 사용됩니다.

## 효율적인 무작위 표본추출

- [`random.sample_without_replacement`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.random.sample_without_replacement.html#sklearn.utils.random.sample_without_replacement "(sklref에서)"): 크기가 `n_population`인 모집단에서 정수 `n_samples`개를 비복원 추출하는 효율적인 알고리즘을 구현합니다.

## 희소 행렬을 위한 효율적인 루틴

`sklearn.utils.sparsefuncs` cython 모듈에는 `scipy.sparse` 데이터를 효율적으로 처리하는 컴파일된 확장이 있습니다.

- [`sparsefuncs.mean_variance_axis`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.sparsefuncs.mean_variance_axis.html#sklearn.utils.sparsefuncs.mean_variance_axis "(sklref에서)"): CSR 행렬의 지정된 축을 따라 평균과 분산을 계산합니다. [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")에서 허용 오차 중지 기준을 정규화하는 데 사용됩니다.
- [`sparsefuncs_fast.inplace_csr_row_normalize_l1`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.sparsefuncs_fast.inplace_csr_row_normalize_l1.html#sklearn.utils.sparsefuncs_fast.inplace_csr_row_normalize_l1 "(sklref에서)")과 [`sparsefuncs_fast.inplace_csr_row_normalize_l2`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.sparsefuncs_fast.inplace_csr_row_normalize_l2.html#sklearn.utils.sparsefuncs_fast.inplace_csr_row_normalize_l2 "(sklref에서)"): [`Normalizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Normalizer.html#sklearn.preprocessing.Normalizer "(sklref에서)")에서처럼 개별 희소 샘플을 단위 L1 또는 L2 노름으로 정규화하는 데 사용할 수 있습니다.
- [`sparsefuncs.inplace_csr_column_scale`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.sparsefuncs.inplace_csr_column_scale.html#sklearn.utils.sparsefuncs.inplace_csr_column_scale "(sklref에서)"): CSR 행렬의 열에 상수 스케일(열마다 하나씩)을 곱하는 데 사용할 수 있습니다. [`StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")에서 특성을 단위 표준 편차로 스케일링하는 데 사용됩니다.
- [`sort_graph_by_row_values`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.sort_graph_by_row_values.html#sklearn.neighbors.sort_graph_by_row_values "(sklref에서)"): 각 행이 값이 커지는 순서로 저장되도록 CSR 희소 행렬을 정렬하는 데 사용할 수 있습니다. 최근접 이웃 그래프에 의존하는 추정기에서 미리 계산된 희소 거리 행렬을 사용할 때 효율성을 높이는 데 유용합니다.

## 그래프 루틴

- [`graph.single_source_shortest_path_length`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.graph.single_source_shortest_path_length.html#sklearn.utils.graph.single_source_shortest_path_length "(sklref에서)"): (현재 scikit-learn에서 사용하지 않음) 그래프에서 단일 출발점으로부터 연결된 모든 노드까지의 최단 경로를 반환합니다. 코드는 [networkx](https://networkx.github.io/)의 코드를 수정한 것입니다. 이 기능이 다시 필요해진다면 `graph_shortest_path`의 다익스트라 알고리즘을 한 번만 반복하는 편이 훨씬 빠를 것입니다.

## 테스트 함수

- [`discovery.all_estimators`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.discovery.all_estimators.html#sklearn.utils.discovery.all_estimators "(sklref에서)"): 동작과 인터페이스의 일관성을 테스트하기 위해 scikit-learn에 있는 모든 추정기의 리스트를 반환합니다.
- [`discovery.all_displays`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.discovery.all_displays.html#sklearn.utils.discovery.all_displays "(sklref에서)"): 동작과 인터페이스의 일관성을 테스트하기 위해 scikit-learn에 있는 (플로팅 API와 관련된) 모든 디스플레이의 리스트를 반환합니다.
- [`discovery.all_functions`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.discovery.all_functions.html#sklearn.utils.discovery.all_functions "(sklref에서)"): 동작과 인터페이스의 일관성을 테스트하기 위해 scikit-learn에 있는 모든 함수의 리스트를 반환합니다.

## 다중 클래스 및 다중 레이블 유틸리티 함수

- [`multiclass.is_multilabel`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.is_multilabel.html#sklearn.utils.multiclass.is_multilabel "(sklref에서)"): 작업이 다중 레이블 분류인지 확인하는 도우미 함수입니다.
- [`multiclass.unique_labels`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.unique_labels.html#sklearn.utils.multiclass.unique_labels "(sklref에서)"): 여러 형식의 타깃에서 고유한 레이블의 정렬된 배열을 추출하는 도우미 함수입니다.

## 도우미 함수

- [`gen_even_slices`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.gen_even_slices.html#sklearn.utils.gen_even_slices "(sklref에서)"): `n`까지 이어지는 슬라이스 `n`개 묶음을 만드는 제너레이터입니다. [`dict_learning`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.dict_learning.html#sklearn.decomposition.dict_learning "(sklref에서)")과 [`k_means`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.k_means.html#sklearn.cluster.k_means "(sklref에서)")에서 사용됩니다.
- [`gen_batches`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.gen_batches.html#sklearn.utils.gen_batches "(sklref에서)"): 0부터 `n`까지 배치 크기만큼의 요소를 담은 슬라이스를 만드는 제너레이터입니다.
- [`safe_mask`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.safe_mask.html#sklearn.utils.safe_mask "(sklref에서)"): 마스크를, 그 마스크를 사용할 numpy 배열이나 scipy 희소 행렬이 기대하는 형식으로 변환하는 도우미 함수입니다(희소 행렬은 정수 인덱스만 지원하지만 numpy 배열은 불리언 마스크와 정수 인덱스를 모두 지원합니다).
- [`safe_sqr`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.safe_sqr.html#sklearn.utils.safe_sqr "(sklref에서)"): 배열과 유사한 객체, 행렬, 희소 행렬의 제곱(`**2`)을 통일해 처리하는 도우미 함수입니다.

## 해시 함수

- [`murmurhash3_32`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.murmurhash3_32.html#sklearn.utils.murmurhash3_32 "(sklref에서)")는 `MurmurHash3_x86_32` C++ 비암호학적 해시 함수의 python 래퍼를 제공합니다. 이 해시 함수는 조회 테이블, 블룸 필터, Count Min Sketch, 특성 해싱, 암묵적으로 정의된 희소 무작위 투영을 구현하는 데 적합합니다:

  ```python
  >>> from sklearn.utils import murmurhash3_32
  >>> murmurhash3_32("some feature", seed=0) == -384616559
  True

  >>> murmurhash3_32("some feature", seed=0, positive=True) == 3910350737
  True
  ```

  MurmurHash의 높은 성능을 활용하면서 Python 인터프리터의 오버헤드를 건너뛰기 위해 다른 cython 모듈에서 `sklearn.utils.murmurhash` 모듈을 “cimport”할 수도 있습니다.

## 경고와 예외

- [`deprecated`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.deprecated.html#sklearn.utils.deprecated "(sklref에서)"): 함수나 클래스를 사용 중단으로 표시하는 데코레이터입니다.
- [`ConvergenceWarning`](https://scikit-learn.org/stable/modules/generated/sklearn.exceptions.ConvergenceWarning.html#sklearn.exceptions.ConvergenceWarning "(sklref에서)"): 수렴 문제를 잡아내기 위한 사용자 정의 경고입니다. `sklearn.covariance.graphical_lasso`에서 사용됩니다.
