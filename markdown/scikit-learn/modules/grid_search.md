<!-- 원문: https://scikit-learn.org/stable/modules/grid_search.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 3.2. 추정기의 하이퍼파라미터 튜닝하기

하이퍼파라미터는 추정기 안에서 직접 학습되지 않는 매개변수입니다. scikit-learn에서는 추정기 클래스의 생성자에 인수로 전달됩니다. 일반적인 예로는 서포트 벡터 분류기의 `C`, `kernel`, `gamma`와 라쏘의 `alpha` 등이 있습니다.

가장 좋은 [교차 검증](cross_validation.md#cross-validation) 점수를 얻기 위해 하이퍼파라미터 공간을 검색할 수 있으며, 그렇게 하는 것이 좋습니다.

추정기를 만들 때 제공하는 어떤 매개변수든 이 방식으로 최적화할 수 있습니다. 구체적으로, 주어진 추정기의 모든 매개변수의 이름과 현재 값을 찾으려면 다음을 사용하세요:

```python
estimator.get_params()
```

검색은 다음으로 이루어집니다.

- 추정기(`sklearn.svm.SVC()` 같은 회귀기나 분류기)
- 매개변수 공간
- 후보를 검색하거나 샘플링하는 방법
- 교차 검증 방식
- a [score function](#gridsearch-scoring).

scikit-learn은 매개변수 검색에 대한 두 가지 일반적인 접근법을 제공합니다. 주어진 값에 대해 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")는 모든 매개변수 조합을 빠짐없이 고려하는 반면, [`RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")는 지정된 분포를 가진 매개변수 공간에서 주어진 수의 후보를 샘플링할 수 있습니다. 두 도구 모두 successive halving 방식의 대응 클래스인 [`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")와 [`HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")가 있으며, 이들은 좋은 매개변수 조합을 훨씬 더 빨리 찾을 수 있습니다.

이 도구들을 설명한 다음 이 접근법에 적용할 수 있는 [모범 사례](#grid-search-tips)를 자세히 다룹니다. 어떤 모델에서는 [무차별 대입 매개변수 검색의 대안](#alternative-cv)에 설명된 특화된 효율적인 매개변수 검색 전략을 사용할 수 있습니다.

이 매개변수 중 작은 부분집합이 모델의 예측 성능이나 계산 성능에 큰 영향을 주고 나머지는 기본값으로 두어도 되는 경우가 흔하다는 점에 유의하세요. 추정기 클래스의 docstring을 읽고, 가능하면 함께 실린 참고 문헌도 읽어 예상 동작을 더 자세히 이해하는 것이 좋습니다.

## 3.2.1. 전체 그리드 검색

[`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")가 제공하는 그리드 검색은 `param_grid` 매개변수로 지정한 매개변숫값의 그리드에서 후보를 빠짐없이 생성합니다. 예를 들어 다음 `param_grid`:

```python
param_grid = [
  {'C': [1, 10, 100, 1000], 'kernel': ['linear']},
  {'C': [1, 10, 100, 1000], 'gamma': [0.001, 0.0001], 'kernel': ['rbf']},
 ]
```

는 두 개의 그리드를 탐색해야 한다고 지정합니다. 하나는 선형 커널과 [1, 10, 100, 1000]의 C 값을 사용하고, 두 번째는 RBF 커널과 [1, 10, 100, 1000] 범위의 C 값과 [0.001, 0.0001]의 gamma 값의 교차 곱을 사용합니다.

[`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)") 인스턴스는 일반적인 추정기 API를 구현합니다. 데이터셋에 “학습”시키면 가능한 모든 매개변숫값 조합을 평가하고 가장 좋은 조합을 유지합니다.

예제

- iris 데이터셋에서 교차 검증 반복문 안의 그리드 검색 예는 [Nested versus non-nested cross-validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html#sphx-glr-auto-examples-model-selection-plot-nested-cross-validation-iris-py "(sklref에서)")를 참고하세요. 이는 그리드 검색을 사용한 모델의 성능을 평가하는 모범 사례입니다.
- [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)") 인스턴스를 사용해 텍스트 문서 특성 추출기(n-gram 카운트 벡터화기와 TF-IDF 변환기)의 매개변수와 분류기(여기서는 엘라스틱넷 페널티나 L2 페널티를 사용해 SGD로 훈련한 선형 SVM)의 매개변수를 결합하는 그리드 검색 예는 [Sample pipeline for text feature extraction and evaluation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_text_feature_extraction.html#sphx-glr-auto-examples-model-selection-plot-grid-search-text-feature-extraction-py "(sklref에서)")를 참고하세요.

고급 예제

- iris 데이터셋에서 교차 검증 반복문 안의 그리드 검색 예는 [Nested versus non-nested cross-validation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_nested_cross_validation_iris.html#sphx-glr-auto-examples-model-selection-plot-nested-cross-validation-iris-py "(sklref에서)")를 참고하세요. 이는 그리드 검색을 사용한 모델의 성능을 평가하는 모범 사례입니다.
- 여러 지표를 동시에 평가하는 데 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")를 사용하는 예는 [Demonstration of multi-metric evaluation on cross_val_score and GridSearchCV](https://scikit-learn.org/stable/auto_examples/model_selection/plot_multi_metric_evaluation.html#sphx-glr-auto-examples-model-selection-plot-multi-metric-evaluation-py "(sklref에서)")를 참고하세요.
- [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")에서 `refit=callable` 인터페이스를 사용하는 예는 [Balance model complexity and cross-validated score](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_refit_callable.html#sphx-glr-auto-examples-model-selection-plot-grid-search-refit-callable-py "(sklref에서)")를 참고하세요. 이 예제는 이 인터페이스가 “가장 좋은” 추정기를 식별하는 데 어느 정도의 유연성을 더하는 방법을 보여 줍니다. 이 인터페이스는 여러 지표 평가에도 사용할 수 있습니다.
- [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")의 출력에 대해 통계적 비교를 하는 방법의 예는 [Statistical comparison of models using grid search](https://scikit-learn.org/stable/auto_examples/model_selection/plot_grid_search_stats.html#sphx-glr-auto-examples-model-selection-plot-grid-search-stats-py "(sklref에서)")를 참고하세요.

## 3.2.2. 무작위 매개변수 최적화

매개변수 설정의 그리드를 사용하는 것이 현재 매개변수 최적화에 가장 널리 쓰이는 방법이지만, 다른 검색 방법에는 더 유리한 성질이 있습니다. [`RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")는 매개변수에 대한 무작위 검색을 구현하며, 각 설정은 가능한 매개변숫값에 대한 분포에서 샘플링됩니다. 이는 전체 검색에 비해 두 가지 주요 이점이 있습니다.

- 매개변수의 수나 가능한 값과 무관하게 예산을 선택할 수 있습니다.
- 성능에 영향을 주지 않는 매개변수를 추가해도 효율이 떨어지지 않습니다.

매개변수를 어떻게 샘플링할지는 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")의 매개변수를 지정할 때와 매우 비슷하게 딕셔너리로 지정합니다. 또한 샘플링할 후보의 수 또는 샘플링 반복 횟수인 계산 예산은 `n_iter` 매개변수로 지정합니다. 각 매개변수에는 가능한 값에 대한 분포나 (균등하게 샘플링되는) 이산 선택지의 리스트를 지정할 수 있습니다:

```python
{'C': scipy.stats.expon(scale=100), 'gamma': scipy.stats.expon(scale=.1),
  'kernel': ['rbf'], 'class_weight':['balanced', None]}
```

이 예에서는 `expon`, `gamma`, `uniform`, `loguniform`, `randint`처럼 매개변수를 샘플링하는 데 유용한 분포가 많이 들어 있는 `scipy.stats` 모듈을 사용합니다.

원칙적으로는 값을 샘플링하는 `rvs`(확률 변량 샘플) 메서드를 제공하는 어떤 함수든 전달할 수 있습니다. `rvs` 함수를 연속으로 호출하면 가능한 매개변숫값에서 독립적인 무작위 샘플을 제공해야 합니다.

경고

scipy 0.16 이전 버전의 `scipy.stats`에 있는 분포에서는 난수 상태를 지정할 수 없습니다. 대신 전역 numpy 난수 상태를 사용하며, 이는 `np.random.seed`로 시드를 지정하거나 `np.random.set_state`로 설정할 수 있습니다. 하지만 scikit-learn 0.18부터는 scipy >= 0.16도 사용할 수 있으면 [`sklearn.model_selection`](https://scikit-learn.org/stable/api/sklearn.model_selection.html#module-sklearn.model_selection "(sklref에서)") 모듈이 사용자가 제공한 난수 상태를 설정합니다.

위의 `C` 같은 연속 매개변수에는 무작위화를 최대한 활용할 수 있도록 연속 분포를 지정하는 것이 중요합니다. 이렇게 하면 `n_iter`를 늘릴 때 항상 더 세밀한 검색이 됩니다.

연속 로그 균등 확률 변수는 로그 간격 매개변수의 연속 버전입니다. 예를 들어 위의 `C`와 동등한 것을 지정하려면 `[1, 10, 100]` 대신 `loguniform(1, 100)`을 사용할 수 있습니다.

위의 그리드 검색 예를 반영해, `1e0`과 `1e3` 사이에서 로그 균등 분포를 따르는 연속 확률 변수를 지정할 수 있습니다:

```python
from sklearn.utils.fixes import loguniform
{'C': loguniform(1e0, 1e3),
 'gamma': loguniform(1e-4, 1e-3),
 'kernel': ['rbf'],
 'class_weight':['balanced', None]}
```

예제

- [Comparing randomized search and grid search for hyperparameter estimation](https://scikit-learn.org/stable/auto_examples/model_selection/plot_randomized_search.html#sphx-glr-auto-examples-model-selection-plot-randomized-search-py "(sklref에서)")에서는 무작위 검색과 그리드 검색의 사용법과 효율을 비교합니다.

참고 문헌

- Bergstra, J. and Bengio, Y.,
  Random search for hyper-parameter optimization,
  The Journal of Machine Learning Research (2012)

## 3.2.3. successive halving으로 최적의 매개변수 검색하기

Scikit-learn은 successive halving [[1]](#id3) [[2]](#id4)을 사용해 매개변수 공간을 검색하는 데 쓸 수 있는 [`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)") 추정기와 [`HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)") 추정기도 제공합니다. Successive halving(SH)은 후보 매개변수 조합 사이의 토너먼트와 같습니다. SH는 첫 번째 반복에서 모든 후보(매개변수 조합)를 적은 양의 자원으로 평가하는 반복적인 선택 과정입니다. 이 후보 중 일부만 다음 반복에 선택되며, 다음 반복에는 더 많은 자원이 할당됩니다. 매개변수 튜닝에서 자원은 보통 훈련 샘플의 수이지만, 랜덤 포레스트의 `n_estimators`처럼 임의의 숫자 매개변수일 수도 있습니다.

참고

자원 증가량은 통계적 유의성을 고려했을 때 점수가 크게 향상되도록 충분히 크게 선택해야 합니다.

아래 그림에서 볼 수 있듯이 후보의 부분집합만 마지막 반복까지 ‘살아남습니다’. 이들은 모든 반복에서 일관되게 최고 점수 후보에 속한 후보들입니다. 각 반복에는 후보마다 점점 더 많은 양의 자원, 여기서는 샘플 수가 할당됩니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_successive_halving_iterations_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_successive_halving_iterations_001.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_successive_halving_iterations.html)

여기서는 주요 매개변수를 간단히 설명하며, 각 매개변수와 그 상호작용은 아래의 펼침 절에서 더 자세히 설명합니다. `factor`(> 1) 매개변수는 자원이 증가하는 비율과 후보의 수가 감소하는 비율을 제어합니다. 각 반복에서 후보당 자원의 수는 `factor`만큼 곱해지고 후보의 수는 같은 인자로 나누어집니다. 이 구현에서는 `resource`, `min_resources`와 함께 `factor`가 검색을 제어하는 가장 중요한 매개변수이지만, 보통 3이면 잘 작동합니다. `factor`는 사실상 [`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")의 반복 횟수와, [`HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")의 (기본적으로) 후보 수와 반복 횟수를 제어합니다. 사용할 수 있는 자원의 수가 적으면 `aggressive_elimination=True`도 사용할 수 있습니다. `min_resources` 매개변수를 튜닝하면 더 세밀하게 제어할 수 있습니다.

이 추정기들은 아직 **실험적**입니다. 예측과 API가 사용 중단 주기 없이 바뀔 수 있습니다. 사용하려면 `enable_halving_search_cv`를 명시적으로 임포트해야 합니다:

```python
>>> from sklearn.experimental import enable_halving_search_cv  # noqa
>>> from sklearn.model_selection import HalvingGridSearchCV
>>> from sklearn.model_selection import HalvingRandomSearchCV
```

예제

- [Comparison between grid search and successive halving](https://scikit-learn.org/stable/auto_examples/model_selection/plot_successive_halving_heatmap.html#sphx-glr-auto-examples-model-selection-plot-successive-halving-heatmap-py "(sklref에서)")
- [Successive Halving Iterations](https://scikit-learn.org/stable/auto_examples/model_selection/plot_successive_halving_iterations.html#sphx-glr-auto-examples-model-selection-plot-successive-halving-iterations-py "(sklref에서)")

아래 절들에서는 successive halving의 기술적인 측면을 자세히 다룹니다.

`min_resources`와 후보 수 선택하기

`factor` 외에 successive halving 검색의 동작에 영향을 주는 두 가지 주요 매개변수는 `min_resources` 매개변수와 평가할 후보(또는 매개변수 조합)의 수입니다. `min_resources`는 첫 번째 반복에서 각 후보에 할당되는 자원의 양입니다. 후보의 수는 [`HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")에서는 직접 지정하고, [`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")에서는 `param_grid` 매개변수에서 결정됩니다.

자원이 샘플의 수이고 샘플이 1000개 있는 경우를 생각해 봅시다. 이론적으로 `min_resources=10`이고 `factor=2`이면 다음과 같은 샘플 수로 **최대** 7번 반복할 수 있습니다: `[10, 20, 40, 80, 160, 320, 640]`.

하지만 후보의 수에 따라 7번보다 적게 반복할 수도 있습니다. **적은** 수의 후보로 시작하면 마지막 반복에서 샘플을 640개보다 적게 사용할 수 있으며, 이는 사용할 수 있는 자원(샘플)을 모두 사용하지 않는다는 뜻입니다. 예를 들어 후보 5개로 시작하면 반복이 2번만 필요합니다. 첫 번째 반복에서는 후보 5개, 두 번째 반복에서는 후보 `5 // 2 = 2`개를 평가하고 나면 어떤 후보의 성능이 가장 좋은지 알게 됩니다(따라서 세 번째 반복이 필요 없습니다). 최대 20개의 샘플만 사용하게 되는데, 사용할 수 있는 샘플이 1000개이므로 이는 낭비입니다. 반대로 **많은** 수의 후보로 시작하면 마지막 반복에 후보가 많이 남을 수 있으며, 이것이 항상 이상적인 것은 아닙니다. 많은 후보가 전체 자원으로 실행되어 사실상 절차가 표준 검색으로 축소되기 때문입니다.

[`HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")의 경우 후보의 수는 기본적으로 마지막 반복이 사용할 수 있는 자원을 가능한 한 많이 사용하도록 설정됩니다. [`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")의 경우 후보의 수는 `param_grid` 매개변수로 결정됩니다. `min_resources`의 값을 바꾸면 가능한 반복 횟수에 영향을 주며, 그 결과 이상적인 후보 수에도 영향을 줍니다.

`min_resources`를 선택할 때 고려할 또 다른 사항은 적은 양의 자원으로 좋은 후보와 나쁜 후보를 쉽게 구별할 수 있는지 여부입니다. 예를 들어 좋은 매개변수와 나쁜 매개변수를 구별하는 데 샘플이 많이 필요하면 높은 `min_resources`를 권장합니다. 반대로 적은 양의 샘플로도 구별이 분명하면 계산 속도가 빨라지므로 작은 `min_resources`가 더 나을 수 있습니다.

위 예에서 마지막 반복이 사용할 수 있는 최대 자원을 사용하지 않는다는 점에 주목하세요. 샘플은 1000개를 사용할 수 있지만 최대 640개만 사용합니다. 기본적으로 [`HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")와 [`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")는 모두 마지막 반복에서 자원을 가능한 한 많이 사용하려고 하며, 이 자원의 양은 `min_resources`와 `factor` 모두의 배수여야 한다는 제약이 있습니다(이 제약은 다음 절에서 분명해집니다). [`HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")는 적절한 양의 후보를 샘플링해 이를 달성하고, [`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")는 `min_resources`를 적절하게 설정해 이를 달성합니다.

각 반복에서의 자원의 양과 후보의 수

어떤 반복 `i`에서든 각 후보에는 주어진 양의 자원이 할당되며, 이를 `n_resources_i`로 표기합니다. 이 양은 다음과 같이 `factor` 매개변수와 `min_resources` 매개변수로 제어됩니다(`factor`는 1보다 엄격하게 큽니다):

```python
n_resources_i = factor**i * min_resources,
```

또는 동등하게 다음과 같습니다:

```python
n_resources_{i+1} = n_resources_i * factor
```

여기서 `min_resources == n_resources_0`은 첫 번째 반복에서 사용하는 자원의 양입니다. `factor`는 다음 반복에 선택될 후보의 비율도 정의합니다:

```python
n_candidates_i = n_candidates // (factor ** i)
```

또는 동등하게 다음과 같습니다:

```python
n_candidates_0 = n_candidates
n_candidates_{i+1} = n_candidates_i // factor
```

따라서 첫 번째 반복에서는 자원 `min_resources`를 `n_candidates`번 사용합니다. 두 번째 반복에서는 자원 `min_resources * factor`를 `n_candidates // factor`번 사용합니다. 세 번째 반복에서도 다시 후보당 자원을 곱하고 후보의 수를 나눕니다. 이 과정은 후보당 최대 자원의 양에 도달하거나 가장 좋은 후보를 식별하면 중단됩니다. 가장 좋은 후보는 `factor`개 이하의 후보를 평가하는 반복에서 식별됩니다(설명은 바로 아래를 참고하세요).

다음은 `min_resources=3`과 `factor=2`를 사용하고 후보 70개로 시작하는 예입니다.

| `n_resources_i` | `n_candidates_i` |
| --- | --- |
| 3 (=min_resources) | 70 (=n_candidates) |
| 3 * 2 = 6 | 70 // 2 = 35 |
| 6 * 2 = 12 | 35 // 2 = 17 |
| 12 * 2 = 24 | 17 // 2 = 8 |
| 24 * 2 = 48 | 8 // 2 = 4 |
| 48 * 2 = 96 | 4 // 2 = 2 |

다음 사항에 유의하세요.

- 이 과정은 `factor=2`개의 후보를 평가하는 첫 번째 반복에서 중단됩니다. 가장 좋은 후보는 이 후보 2개 중 가장 좋은 것입니다. 추가 반복을 실행할 필요가 없습니다. 후보 하나(즉 이미 식별한 가장 좋은 후보)만 평가하게 되기 때문입니다. 이런 이유로 일반적으로 마지막 반복에서는 최대 `factor`개의 후보를 실행하는 것이 바람직합니다. 마지막 반복에서 `factor`개보다 많은 후보를 평가하면 이 마지막 반복은 ([`RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")나 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")에서와 같은) 일반 검색으로 축소됩니다.
- 각 `n_resources_i`는 `factor`와 `min_resources` 모두의 배수입니다(위의 정의에서 확인할 수 있습니다).

각 반복에서 사용한 자원의 양은 `n_resources_` 어트리뷰트에서 확인할 수 있습니다.

자원 선택하기

기본적으로 자원은 샘플의 수로 정의됩니다. 즉 각 반복은 점점 더 많은 양의 샘플로 훈련합니다. 하지만 `resource` 매개변수를 사용해 자원으로 사용할 매개변수를 직접 지정할 수 있습니다. 다음은 자원을 랜덤 포레스트의 추정기 수로 정의하는 예입니다:

```python
>>> from sklearn.datasets import make_classification
>>> from sklearn.ensemble import RandomForestClassifier
>>> from sklearn.experimental import enable_halving_search_cv  # noqa
>>> from sklearn.model_selection import HalvingGridSearchCV
>>> import pandas as pd
>>> param_grid = {'max_depth': [3, 5, 10],
...               'min_samples_split': [2, 5, 10]}
>>> base_estimator = RandomForestClassifier(random_state=0)
>>> X, y = make_classification(n_samples=1000, random_state=0)
>>> sh = HalvingGridSearchCV(base_estimator, param_grid, cv=5,
...                          factor=2, resource='n_estimators',
...                          max_resources=30).fit(X, y)
>>> sh.best_estimator_
RandomForestClassifier(max_depth=5, n_estimators=24, random_state=0)
```

매개변수 그리드에 속하는 매개변수는 예산으로 사용할 수 없다는 점에 유의하세요.

사용할 수 있는 자원을 모두 사용하기

위에서 말한 것처럼 각 반복에서 사용하는 자원의 수는 `min_resources` 매개변수에 따라 달라집니다. 사용할 수 있는 자원이 많은데 적은 수의 자원으로 시작하면 일부가 낭비될 수 있습니다(즉 사용되지 않습니다):

```python
>>> from sklearn.datasets import make_classification
>>> from sklearn.svm import SVC
>>> from sklearn.experimental import enable_halving_search_cv  # noqa
>>> from sklearn.model_selection import HalvingGridSearchCV
>>> import pandas as pd
>>> param_grid= {'kernel': ('linear', 'rbf'),
...              'C': [1, 10, 100]}
>>> base_estimator = SVC(gamma='scale')
>>> X, y = make_classification(n_samples=1000)
>>> sh = HalvingGridSearchCV(base_estimator, param_grid, cv=5,
...                          factor=2, min_resources=20).fit(X, y)
>>> sh.n_resources_
[20, 40, 80]
```

사용할 수 있는 최대 자원의 양은 `n_samples=1000`이지만, 검색 과정은 최대 80개의 자원만 사용합니다. 여기서는 `min_resources = r_0 = 20`입니다.

[`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")의 경우 기본적으로 `min_resources` 매개변수가 ‘exhaust’로 설정됩니다. 이는 `max_resources` 한도 안에서 마지막 반복이 자원을 가능한 한 많이 사용할 수 있도록 `min_resources`가 자동으로 설정된다는 뜻입니다:

```python
>>> sh = HalvingGridSearchCV(base_estimator, param_grid, cv=5,
...                          factor=2, min_resources='exhaust').fit(X, y)
>>> sh.n_resources_
[250, 500, 1000]
```

여기서 `min_resources`는 자동으로 250으로 설정되었으며, 그 결과 마지막 반복이 모든 자원을 사용합니다. 사용되는 정확한 값은 후보 매개변수의 수, `max_resources`, `factor`에 따라 달라집니다.

[`HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")의 경우 자원을 모두 사용하는 방법은 다음 2가지입니다.

- [`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")에서처럼 `min_resources='exhaust'`로 설정하기
- `n_candidates='exhaust'`로 설정하기

두 옵션은 함께 사용할 수 없습니다. `min_resources='exhaust'`를 사용하려면 후보의 수를 알아야 하고, 반대로 `n_candidates='exhaust'`를 사용하려면 `min_resources`를 알아야 합니다.

일반적으로 전체 자원을 모두 사용하면 최종 후보 매개변수가 더 좋아지지만 시간이 조금 더 걸립니다.

### 3.2.3.1. 후보를 공격적으로 제거하기

`aggressive_elimination` 매개변수를 사용하면 마지막 반복에서 후보가 `factor`개보다 적어지도록 검색 과정을 강제할 수 있습니다.

공격적인 제거의 코드 예

이상적으로는 마지막 반복에서 `factor`개의 후보를 평가하는 것이 바람직합니다. 그러면 가장 좋은 것을 고르기만 하면 됩니다. 사용할 수 있는 자원의 수가 후보의 수에 비해 적으면 마지막 반복에서 `factor`개보다 많은 후보를 평가해야 할 수 있습니다:

```python
>>> from sklearn.datasets import make_classification
>>> from sklearn.svm import SVC
>>> from sklearn.experimental import enable_halving_search_cv  # noqa
>>> from sklearn.model_selection import HalvingGridSearchCV
>>> import pandas as pd
>>> param_grid = {'kernel': ('linear', 'rbf'),
...               'C': [1, 10, 100]}
>>> base_estimator = SVC(gamma='scale')
>>> X, y = make_classification(n_samples=1000)
>>> sh = HalvingGridSearchCV(base_estimator, param_grid, cv=5,
...                          factor=2, max_resources=40,
...                          aggressive_elimination=False).fit(X, y)
>>> sh.n_resources_
[20, 40]
>>> sh.n_candidates_
[6, 3]
```

`max_resources=40`보다 많은 자원을 사용할 수 없으므로, 이 과정은 `factor=2`개보다 많은 후보를 평가하는 두 번째 반복에서 중단해야 합니다.

`aggressive_elimination`을 사용하면 이 과정은 `min_resources` 자원을 사용해 필요한 만큼 후보를 제거합니다:

```python
>>> sh = HalvingGridSearchCV(base_estimator, param_grid, cv=5,
...                            factor=2,
...                            max_resources=40,
...                            aggressive_elimination=True,
...                            ).fit(X, y)
>>> sh.n_resources_
[20, 20, 40]
>>> sh.n_candidates_
[6, 3, 2]
```

첫 번째 반복들에서 `n_resources = min_resources = 20`을 사용해 후보를 충분히 제거했으므로 마지막 반복에 후보가 2개 남는다는 점에 주목하세요.

### 3.2.3.2. `cv_results_` 어트리뷰트로 결과 분석하기

`cv_results_` 어트리뷰트에는 **마지막** halving 반복에서만 평가한 후보의 교차 검증 결과가 들어 있습니다. `df = pd.DataFrame(est.cv_results_)`를 사용해 pandas 데이터프레임으로 변환할 수 있습니다.

`all_cv_results_` 어트리뷰트에는 검색의 전체 이력, 즉 모든 halving 반복에서 평가한 모든 후보가 들어 있습니다. 구조는 `cv_results_`와 같지만 각 행을 식별하는 `iter` 열과 `n_resources` 열이 추가로 있습니다. `df = pd.DataFrame(est.all_cv_results_)`를 사용해 pandas 데이터프레임으로 변환할 수 있습니다.

[`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")와 [`HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")의 `cv_results_` 어트리뷰트와 `all_cv_results_` 어트리뷰트는 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")와 [`RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")의 것과 비슷하며, successive halving 과정과 관련된 추가 정보가 있습니다.

(잘린) 출력 데이터프레임의 예는 다음과 같습니다.

|  | iter | n_resources | mean_test_score | params |
| --- | --- | --- | --- | --- |
| 0 | 0 | 125 | 0.983667 | {‘criterion’: ‘log_loss’, ‘max_depth’: None, ‘max_features’: 9, ‘min_samples_split’: 5} |
| 1 | 0 | 125 | 0.983667 | {‘criterion’: ‘gini’, ‘max_depth’: None, ‘max_features’: 8, ‘min_samples_split’: 7} |
| 2 | 0 | 125 | 0.983667 | {‘criterion’: ‘gini’, ‘max_depth’: None, ‘max_features’: 10, ‘min_samples_split’: 10} |
| 3 | 0 | 125 | 0.983667 | {‘criterion’: ‘log_loss’, ‘max_depth’: None, ‘max_features’: 6, ‘min_samples_split’: 6} |
| … | … | … | … | … |
| 15 | 2 | 500 | 0.951958 | {‘criterion’: ‘log_loss’, ‘max_depth’: None, ‘max_features’: 9, ‘min_samples_split’: 10} |
| 16 | 2 | 500 | 0.947958 | {‘criterion’: ‘gini’, ‘max_depth’: None, ‘max_features’: 10, ‘min_samples_split’: 10} |
| 17 | 2 | 500 | 0.951958 | {‘criterion’: ‘gini’, ‘max_depth’: None, ‘max_features’: 10, ‘min_samples_split’: 4} |
| 18 | 3 | 1000 | 0.961009 | {‘criterion’: ‘log_loss’, ‘max_depth’: None, ‘max_features’: 9, ‘min_samples_split’: 10} |
| 19 | 3 | 1000 | 0.955989 | {‘criterion’: ‘gini’, ‘max_depth’: None, ‘max_features’: 10, ‘min_samples_split’: 4} |

각 행은 주어진 매개변수 조합(후보)과 주어진 반복에 해당합니다. 반복은 `iter` 열에 나와 있습니다. `n_resources` 열은 자원을 얼마나 사용했는지 알려 줍니다. 이 표는 `all_cv_results_`에서 얻은 것이며, `cv_results_`에는 마지막 반복(여기서는 `iter` 3)의 행만 들어 있습니다.

위 예에서 가장 좋은 매개변수 조합은 `{'criterion': 'log_loss', 'max_depth': None, 'max_features': 9, 'min_samples_split': 10}`입니다. 마지막 반복(3)에 도달했고 점수가 0.96으로 가장 높기 때문입니다.

참고 문헌

[[1](#id1)]

K. Jamieson, A. Talwalkar,
[Non-stochastic Best Arm Identification and Hyperparameter
Optimization](https://proceedings.mlr.press/v51/jamieson16.html), in
proc. of Machine Learning Research, 2016.

[[2](#id2)]

L. Li, K. Jamieson, G. DeSalvo, A. Rostamizadeh, A. Talwalkar,
[Hyperband: A Novel Bandit-Based Approach to Hyperparameter Optimization](https://arxiv.org/abs/1603.06560), in Machine Learning Research 18, 2018.

## 3.2.4. 매개변수 검색 팁

### 3.2.4.1. 목적 지표 지정하기

기본적으로 매개변수 검색은 추정기의 `score` 함수를 사용해 매개변수 설정을 평가합니다. 이는 분류의 경우 [`sklearn.metrics.accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.accuracy_score.html#sklearn.metrics.accuracy_score "(sklref에서)"), 회귀의 경우 [`sklearn.metrics.r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)")입니다. 어떤 애플리케이션에는 다른 채점 함수가 더 적합합니다(예를 들어 불균형 분류에서는 정확도 점수가 유용한 정보를 주지 못하는 경우가 많습니다). 몇 가지 지침은 [어떤 채점 함수를 사용해야 할까요?](model_evaluation.md#which-scoring-function)을 참고하세요. 대부분의 매개변수 검색 도구에서는 `scoring` 매개변수로 다른 채점 함수를 지정할 수 있습니다. 자세한 내용은 [scoring 매개변수: 모델 평가 규칙 정의하기](model_evaluation.md#scoring-parameter)를 참고하세요.

### 3.2.4.2. 평가할 지표를 여러 개 지정하기

[`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")와 [`RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")에서는 `scoring` 매개변수에 지표를 여러 개 지정할 수 있습니다.

다중 지표 채점은 미리 정의된 점수 이름 문자열의 리스트로 지정하거나, 스코어러 이름을 스코어러 함수나 미리 정의된 스코어러 이름에 매핑하는 딕셔너리로 지정할 수 있습니다. 자세한 내용은 [여러 지표 평가 사용하기](model_evaluation.md#multimetric-scoring)를 참고하세요.

지표를 여러 개 지정할 때는 `refit` 매개변수를 `best_params_`를 찾는 기준이 되고 전체 데이터셋에서 `best_estimator_`를 만드는 데 사용할 지표(문자열)로 설정해야 합니다. 검색을 다시 학습시키지 않으려면 `refit=False`로 설정하세요. 여러 지표를 사용할 때 refit을 기본값 `None`으로 두면 오류가 발생합니다.

사용 예는 [Demonstration of multi-metric evaluation on cross_val_score and GridSearchCV](https://scikit-learn.org/stable/auto_examples/model_selection/plot_multi_metric_evaluation.html#sphx-glr-auto-examples-model-selection-plot-multi-metric-evaluation-py "(sklref에서)")를 참고하세요.

[`HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")와 [`HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")는 다중 지표 채점을 지원하지 않습니다.

### 3.2.4.3. 복합 추정기와 매개변수 공간

[`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")와 [`RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")에서는 전용 구문 `<estimator>__<parameter>`를 사용해 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)"), [`ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)"), [`VotingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.VotingClassifier.html#sklearn.ensemble.VotingClassifier "(sklref에서)"), [`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)") 같은 복합 추정기나 중첩 추정기의 매개변수를 검색할 수 있습니다:

```python
>>> from sklearn.model_selection import GridSearchCV
>>> from sklearn.calibration import CalibratedClassifierCV
>>> from sklearn.ensemble import RandomForestClassifier
>>> from sklearn.datasets import make_moons
>>> X, y = make_moons()
>>> calibrated_forest = CalibratedClassifierCV(
...    estimator=RandomForestClassifier(n_estimators=10))
>>> param_grid = {
...    'estimator__max_depth': [2, 4, 6, 8]}
>>> search = GridSearchCV(calibrated_forest, param_grid, cv=5)
>>> search.fit(X, y)
GridSearchCV(cv=5,
             estimator=CalibratedClassifierCV(estimator=RandomForestClassifier(n_estimators=10)),
             param_grid={'estimator__max_depth': [2, 4, 6, 8]})
```

여기서 `<estimator>`는 중첩 추정기의 매개변수 이름이며, 이 경우 `estimator`입니다. 메타 추정기가 `pipeline.Pipeline`에서처럼 추정기의 모음으로 구성되면 `<estimator>`는 추정기의 이름을 가리킵니다. [중첩된 매개변수에 접근하기](compose.md#pipeline-nested-parameters)를 참고하세요. 실제로는 여러 수준으로 중첩될 수 있습니다:

```python
>>> from sklearn.pipeline import Pipeline
>>> from sklearn.feature_selection import SelectKBest
>>> pipe = Pipeline([
...    ('select', SelectKBest()),
...    ('model', calibrated_forest)])
>>> param_grid = {
...    'select__k': [1, 2],
...    'model__estimator__max_depth': [2, 4, 6, 8]}
>>> search = GridSearchCV(pipe, param_grid, cv=5).fit(X, y)
```

파이프라인에 대해 매개변수 검색을 수행하는 방법은 [Pipeline: 추정기 연결하기](compose.md#pipeline)를 참고하세요.

### 3.2.4.4. 모델 선택: 개발과 평가

여러 매개변수 설정을 평가해 모델을 선택하는 것은 레이블이 있는 데이터를 사용해 그리드의 매개변수를 “훈련”하는 방법으로 볼 수 있습니다.

결과 모델을 평가할 때는 그리드 검색 과정에서 본 적이 없는, 떼어 둔 샘플에서 평가하는 것이 중요합니다. 데이터를 ([`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)") 인스턴스에 입력할) **개발 세트**와 성능 지표를 계산할 **평가 세트**로 분할하는 것이 좋습니다.

이는 [`train_test_split`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html#sklearn.model_selection.train_test_split "(sklref에서)") 유틸리티 함수를 사용해 할 수 있습니다.

### 3.2.4.5. 병렬 처리

매개변수 검색 도구는 각 데이터 폴드에서 각 매개변수 조합을 독립적으로 평가합니다. 키워드 `n_jobs=-1`을 사용하면 계산을 병렬로 실행할 수 있습니다. 자세한 내용은 함수 시그니처와 용어집의 [n_jobs](../glossary.md#term-n_jobs) 항목을 참고하세요.

### 3.2.4.6. 실패에 대한 강건성

어떤 매개변수 설정에서는 데이터 폴드 하나 이상에서 `fit`이 실패할 수 있습니다. 기본적으로 이런 설정의 점수는 `np.nan`이 됩니다. 이는 학습이 하나라도 실패하면 예외를 발생시키도록 `error_score="raise"`로 설정하거나, 예를 들어 실패한 매개변수 조합의 점수에 다른 값을 설정하도록 `error_score=0`으로 설정해 제어할 수 있습니다.

## 3.2.5. 무차별 대입 매개변수 검색의 대안

### 3.2.5.1. 모델별 교차 검증

어떤 모델은 어떤 매개변수의 값 범위에 대해, 그 매개변수의 단일 값에 대해 추정기를 학습시키는 것과 거의 같은 효율로 데이터를 학습할 수 있습니다. 이 기능을 활용하면 이 매개변수의 모델 선택에 사용하는 교차 검증을 더 효율적으로 수행할 수 있습니다.

이 전략에 적합한 가장 일반적인 매개변수는 규제의 강도를 인코딩하는 매개변수입니다. 이 경우 추정기의 **규제 경로**를 계산한다고 말합니다.

다음은 이런 모델의 목록입니다.

|  |  |
| --- | --- |
| [`linear_model.ElasticNetCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNetCV.html#sklearn.linear_model.ElasticNetCV "(sklref에서)")(*[, l1_ratio, ...]) | 규제 경로를 따라 반복적으로 학습하는 엘라스틱넷 모델. |
| [`linear_model.LarsCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LarsCV.html#sklearn.linear_model.LarsCV "(sklref에서)")(*[, fit_intercept, ...]) | 교차 검증된 최소각 회귀 모델. |
| [`linear_model.LassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoCV.html#sklearn.linear_model.LassoCV "(sklref에서)")(*[, eps, alphas, ...]) | 규제 경로를 따라 반복적으로 학습하는 라쏘 선형 모델. |
| [`linear_model.LassoLarsCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsCV.html#sklearn.linear_model.LassoLarsCV "(sklref에서)")(*[, fit_intercept, ...]) | LARS 알고리즘을 사용하는 교차 검증된 라쏘. |
| [`linear_model.LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")(*[, ...]) | 로지스틱 회귀 CV(logit, MaxEnt라고도 함) 분류기. |
| [`linear_model.MultiTaskElasticNetCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskElasticNetCV.html#sklearn.linear_model.MultiTaskElasticNetCV "(sklref에서)")(*[, ...]) | 내장 교차 검증을 사용하는 다중 작업 L1/L2 엘라스틱넷. |
| [`linear_model.MultiTaskLassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskLassoCV.html#sklearn.linear_model.MultiTaskLassoCV "(sklref에서)")(*[, eps, ...]) | L1/L2 혼합 노름을 규제로 사용해 훈련하는 다중 작업 라쏘 모델. |
| [`linear_model.OrthogonalMatchingPursuitCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.OrthogonalMatchingPursuitCV.html#sklearn.linear_model.OrthogonalMatchingPursuitCV "(sklref에서)")(*) | 교차 검증된 직교 정합 추구 모델(OMP). |
| [`linear_model.RidgeCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeCV.html#sklearn.linear_model.RidgeCV "(sklref에서)")([alphas, ...]) | 내장 교차 검증을 사용하는 릿지 회귀. |
| [`linear_model.RidgeClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifierCV.html#sklearn.linear_model.RidgeClassifierCV "(sklref에서)")([alphas, ...]) | 내장 교차 검증을 사용하는 릿지 분류기. |

### 3.2.5.2. 정보 기준

어떤 모델은 (교차 검증을 사용할 때처럼 여러 개가 아니라) 단일 규제 경로를 계산해, 규제 매개변수의 최적 추정값에 대한 정보 이론적 닫힌 형태의 공식을 제공할 수 있습니다.

다음은 자동 모델 선택에 아카이케 정보 기준(Akaike Information Criterion, AIC)이나 베이즈 정보 기준(Bayesian Information Criterion, BIC)의 이점을 누리는 모델의 목록입니다.

|  |  |
| --- | --- |
| [`linear_model.LassoLarsIC`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsIC.html#sklearn.linear_model.LassoLarsIC "(sklref에서)")([criterion, ...]) | 모델 선택에 BIC나 AIC를 사용하는, Lars로 학습하는 라쏘 모델. |

### 3.2.5.3. OOB(Out of Bag) 추정값

배깅에 기반한 앙상블 방법, 즉 복원 추출로 새로운 훈련 세트를 생성하는 방법을 사용하면 훈련 세트의 일부는 사용되지 않고 남습니다. 앙상블의 각 분류기마다 훈련 세트의 서로 다른 부분이 제외됩니다.

이렇게 제외된 부분은 별도의 검증 세트에 의존하지 않고 일반화 오차를 추정하는 데 사용할 수 있습니다. 추가 데이터가 필요 없으므로 이 추정값은 “공짜로” 얻을 수 있으며 모델 선택에 사용할 수 있습니다.

현재 다음 클래스에 구현되어 있습니다.

|  |  |
| --- | --- |
| [`ensemble.RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")([...]) | 랜덤 포레스트 분류기. |
| [`ensemble.RandomForestRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html#sklearn.ensemble.RandomForestRegressor "(sklref에서)")([...]) | 랜덤 포레스트 회귀기. |
| [`ensemble.ExtraTreesClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesClassifier.html#sklearn.ensemble.ExtraTreesClassifier "(sklref에서)")([...]) | 엑스트라 트리 분류기. |
| [`ensemble.ExtraTreesRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesRegressor.html#sklearn.ensemble.ExtraTreesRegressor "(sklref에서)")([n_estimators, ...]) | 엑스트라 트리 회귀기. |
| [`ensemble.GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")(*[, ...]) | 분류를 위한 그레이디언트 부스팅. |
| [`ensemble.GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")(*[, ...]) | 회귀를 위한 그레이디언트 부스팅. |
