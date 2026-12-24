<!-- 원문: https://scikit-learn.org/stable/callbacks.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 7. 콜백

참고

콜백 API는 실험적이며 아직 모든 추정기에 구현되어 있지 않습니다. 자세한 내용은 [콜백과 호환되는 추정기 목록](#callback-compatible-estimators)을 참고하세요. 일반적인 사용 중단 주기 없이 바뀔 수 있습니다.

이 안내서는 호환되는 [추정기](glossary.md#term-estimators)에서 scikit-learn의 [콜백](glossary.md#term-callbacks)을 사용하는 방법을 보여 줍니다. 콜백 API를 구현하는 방법에 관한 정보는 개발자 안내서의 다음 절을 참고하세요.

- 추정기를 콜백과 호환되게 만들기 위한 [추정기에 콜백 지원 구현하기](https://scikit-learn.org/stable/developers/callback_support.html#callbacks-support) 절
- 새로운 콜백을 구현하는 방법에 관한 [콜백 개발하기](https://scikit-learn.org/stable/developers/developing_callbacks.html#developing-callbacks) 절

scikit-learn에서 콜백은 기저의 학습 알고리즘을 수정하지 않고 진행 상황이나 지표를 모니터링하는 것과 같은 사용자 정의 로직을 삽입하기 위해 추정기에 등록할 수 있는, [`callback`](https://scikit-learn.org/stable/api/sklearn.callback.html#module-sklearn.callback "(sklref에서)") 모듈의 객체입니다. 등록된 콜백은 [학습](glossary.md#term-fitting) 과정의 특정 단계에서 호출됩니다.

이 절의 예에는 다음 임포트와 데이터가 필요합니다:

```python
>>> from sklearn.callback import ProgressBar, ScoringMonitor
>>> from sklearn.linear_model import LogisticRegression
>>> from sklearn.model_selection import GridSearchCV
>>> from sklearn.datasets import load_iris
>>> from sklearn.model_selection import train_test_split
>>> X, y = load_iris(return_X_y=True)
>>> X, X_val, y, y_val = train_test_split(X, y, test_size=0.25, random_state=42)
```

예에서는 검증 데이터에 대한 스코어러와 함께 [`ScoringMonitor`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ScoringMonitor.html#sklearn.callback.ScoringMonitor "(sklref에서)") 콜백을 사용하며, 이를 위해 [메타데이터 라우팅 API](metadata_routing.md#metadata-routing)를 활성화해야 합니다:

```python
>>> import sklearn
>>> sklearn.set_config(enable_metadata_routing=True)
```

## 7.1. 콜백 등록하기

콜백을 지원하는 추정기는 콜백을 등록하는 [`set_callbacks`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.CallbackSupportMixin.html#sklearn.callback.CallbackSupportMixin.set_callbacks "(sklref에서)") 메서드를 제공합니다. 다음 예는 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")에 [`ProgressBar`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ProgressBar.html#sklearn.callback.ProgressBar "(sklref에서)") 콜백을 등록하는 방법을 보여 줍니다:

```python
>>> progress_bar = ProgressBar()
>>> logreg = LogisticRegression(max_iter=200, solver="lbfgs")
>>> logreg.set_callbacks(progress_bar)
LogisticRegression(max_iter=200, solver='lbfgs')
```

이제 진행 표시줄이 추정기에 등록되었으므로 `fit` 메서드를 호출하면 진행 표시줄이 표시됩니다:

```python
>>> logreg.fit(X, y)
LogisticRegression - fit ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
LogisticRegression(max_iter=200, solver='lbfgs')
```

같은 추정기에 콜백을 여러 개 등록할 수 있습니다. 예를 들어 [`ProgressBar`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ProgressBar.html#sklearn.callback.ProgressBar "(sklref에서)")에 더해 [`ScoringMonitor`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ScoringMonitor.html#sklearn.callback.ScoringMonitor "(sklref에서)") 콜백을 등록할 수 있습니다:

```python
>>> scoring_monitor = ScoringMonitor(scoring_val=("roc_auc_ovr", "accuracy"))
>>> logreg.set_callbacks(progress_bar, scoring_monitor)
LogisticRegression(max_iter=200, solver='lbfgs')
```

## 7.2. 콜백 호출

`fit` 중에 콜백은 각 [작업](glossary.md#term-fit-task)의 시작과 끝에서 호출됩니다. 작업은 추정기가 정의하는 임의의 작업 단위입니다. 보통 작업은 추정기 학습 알고리즘의 반복에 해당하지만, 추정기 학습, 파이프라인의 단계, 교차 검증 폴드 등 더 추상적인 연산에 해당할 수도 있습니다. `fit` 안에서 작업은 하위 작업으로 나뉘고 하위 작업도 다시 나뉠 수 있으므로, 추정기 학습이 루트 작업인 자연스러운 [트리 구조](https://scikit-learn.org/stable/developers/callback_support.html#example-task-tree "(sklref에서)")를 이룹니다.

이 트리 구조는 보통 콜백이 생성하는 객체에 반영되며, 작업은 이름, id, 상위 작업에 대한 참조로 식별됩니다. 학습 알고리즘의 반복처럼 자연스러운 순서가 있는 작업의 id는 0부터 시작하는 연속된 정수입니다. 어떤 콜백은 작업에 관한 추가 맥락 정보를 제공할 수 있습니다. 다음은 [`ScoringMonitor`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ScoringMonitor.html#sklearn.callback.ScoringMonitor "(sklref에서)")의 로그 예입니다:

```python
>>> logreg.fit(X, y, X_val=X_val, y_val=y_val)
LogisticRegression - fit ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
LogisticRegression(max_iter=200, solver='lbfgs')
>>> log = scoring_monitor.get_logs().val_scores_as_pandas
>>> log[["task_name", "task_id", "roc_auc_ovr", "accuracy"]]
     task_name  task_id  roc_auc_ovr  accuracy
0          fit        0     1.00...   1.00...
1   lbfgs-iter        0     0.82...   0.31...
2   lbfgs-iter        1     0.92...   0.31...
3   lbfgs-iter        2     0.85...   0.68...
4   lbfgs-iter        3     0.87...   0.68...
...
```

## 7.3. 메타 추정기와 함께 사용하기

추정기와 [메타 추정기](glossary.md#term-meta-estimators)가 포함된 추정기 조합에서 콜백을 사용할 때는 일반 콜백과 자동 전파 콜백이라는 두 가지 유형의 콜백을 구별합니다. 이들은 목적이 서로 다르며, 조합 안의 서로 다른 추정기나 메타 추정기에 등록하도록 되어 있습니다.

### 7.3.1. 일반 콜백

일반 콜백은 주어진 추정기의 `fit` 안에서 호출하기 위한 것입니다. 목표는 보통 그 추정기의 학습 과정을 추적하는 것입니다. 예를 들어 [`ScoringMonitor`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ScoringMonitor.html#sklearn.callback.ScoringMonitor "(sklref에서)")는 모델의 각 반복에서 점수를 기록합니다. 일반 콜백은 조합의 어떤 수준에 있는 추정기에든 등록할 수 있습니다. 메타 추정기가 (여러 번일 수도 있게) [복제하는](glossary.md#term-cloned) 추정기에 일반 콜백을 등록하면, 그 콜백은 복제본의 `fit` 실행 각각에서 호출됩니다.

예를 들어 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")를 사용해 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")의 하이퍼파라미터를 튜닝할 때 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")에 [`ScoringMonitor`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ScoringMonitor.html#sklearn.callback.ScoringMonitor "(sklref에서)")를 등록하면, 그리드 검색의 각 매개변수 조합과 각 폴드에 대해 로지스틱 회귀 모델의 점수를 모니터링할 수 있습니다:

```python
>>> scoring_monitor = ScoringMonitor(scoring_val=("roc_auc_ovr", "accuracy"))
>>> logreg = LogisticRegression(max_iter=200, solver="lbfgs")
>>> logreg.set_callbacks(scoring_monitor)
LogisticRegression(max_iter=200, solver='lbfgs')
>>> grid_search = GridSearchCV(logreg, {"alpha": [10, 1, 0.1]})
>>> grid_search.fit(X, y, X_val=X_val, y_val=y_val)
GridSearchCV(estimator=LogisticRegression(max_iter=200, solver='lbfgs'),
             param_grid={'alpha': [10, 1, 0.1]})
>>> log = scoring_monitor.get_logs().val_scores_as_pandas
>>> # show the scores at the end of each fit of the search
>>> fit_scores = log[log["parent_task_id_path"] == (0, 0)]
>>> fit_scores[["task_name", "task_id", "roc_auc_ovr", "accuracy"]]
   task_name  task_id  roc_auc_ovr  accuracy
1        fit        0          1.0  0.97...
2        fit        1          1.0  1.00...
3        fit        2          1.0  0.97...
4        fit        3          1.0  0.97...
5        fit        4          1.0  0.97...
6        fit        5          1.0  1.00...
7        fit        6          1.0  1.00...
8        fit        7          1.0  1.00...
9        fit        8          1.0  1.00...
10       fit        9          1.0  1.00...
11       fit       10          1.0  1.00...
12       fit       11          1.0  1.00...
13       fit       12          1.0  1.00...
14       fit       13          1.0  1.00...
15       fit       14          1.0  1.00...
```

로그의 점수를 사용하고 그래프로 그리는 방법의 예는 [Analysis of the convergence of penalized logistic regression models](https://scikit-learn.org/stable/auto_examples/callbacks/plot_scoring_monitor.html#sphx-glr-auto-examples-callbacks-plot-scoring-monitor-py "(sklref에서)")를 참고하세요.

### 7.3.2. 자동 전파 콜백

[자동 전파](glossary.md#term-auto-propagated) 콜백은 추정기 조합에 있는 모든 추정기와 메타 추정기의 `fit` 안에서 호출하기 위한 것입니다. 목표는 보통 조합의 각 단계에서 상태에 관한 더 일반적인 정보를 보고하는 것입니다. 예를 들어 [`ProgressBar`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ProgressBar.html#sklearn.callback.ProgressBar "(sklref에서)")는 메타 추정기, 그 하위 추정기 등에 대해 중첩된 진행 표시줄을 표시합니다. 메타 추정기에 자동 전파 콜백을 등록하면 콜백을 지원하는 모든 하위 추정기에 자동으로 등록됩니다.

등록 제한

자동 전파 콜백은 추정기 조합의 최상위 메타 추정기에 등록하도록 설계되었습니다. 하위 추정기 중 일부에 이미 자동 전파 콜백이 등록되어 있으면 오류가 발생합니다.

최상위 메타 추정기 자체가 콜백을 지원하지 않으면 그 하위 추정기에 자동 전파 콜백을 등록할 수 있습니다. 하지만 이 방법은 최적이 아니며 콜백이 모든 기능을 제공하지 못할 수 있다는 점에 유의하세요.

앞 절의 예에 진행 표시줄을 추가해 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")의 하이퍼파라미터를 튜닝해 봅시다. [`ProgressBar`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ProgressBar.html#sklearn.callback.ProgressBar "(sklref에서)") 콜백은 그리드 검색에 등록해야 합니다:

```python
>>> grid_search.set_callbacks(ProgressBar())
GridSearchCV(estimator=LogisticRegression(max_iter=200, solver='lbfgs'),
             param_grid={'alpha': [10, 1, 0.1]})
>>> grid_search.fit(X, y)
GridSearchCV - fit                                                           ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
  GridSearchCV - search #0                                                   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #0  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #3  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #6  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #9  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #12 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #1  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #4  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #7  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #10 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #13 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #2  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #5  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #8  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #11 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
    GridSearchCV - candidate-split-evaluation | LogisticRegression - fit #14 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
  GridSearchCV - refit-with-best-params | LogisticRegression - fit #1        ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
GridSearchCV(estimator=LogisticRegression(max_iter=200, solver='lbfgs'),
             param_grid={'alpha': [10, 1, 0.1]})
```

전파 깊이 제어하기

자동 전파 콜백은 `max_propagation_depth` 어트리뷰트가 있다는 점에서 일반 콜백과 구별할 수 있습니다. 이 어트리뷰트는 콜백이 전파될 중첩 추정기의 최대 깊이를 나타냅니다. 예를 들어 앞의 예에서 그리드 검색은 깊이 0에, 로지스틱 회귀는 깊이 1에 있습니다.

`max_propagation_depth`를 0으로 설정하면 콜백은 어떤 하위 추정기에도 전파되지 않으며, 등록된 추정기나 메타 추정기에 대해서만 호출됩니다. `None`으로 설정하면 추정기 조합의 모든 중첩 수준으로 전파됩니다.

마지막으로 메타데이터 라우팅의 구성 플래그를 비활성화합니다:

```python
>>> sklearn.set_config(enable_metadata_routing=False)
```

## 7.4. Scikit-learn의 내장 콜백

현재 scikit-learn에서 사용할 수 있는 내장 콜백은 다음과 같습니다.

| 콜백 | 설명 |
| --- | --- |
| [`ProgressBar`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ProgressBar.html#sklearn.callback.ProgressBar "(sklref에서)") | 진행 표시줄을 표시합니다. |
| [`ScoringMonitor`](https://scikit-learn.org/stable/modules/generated/sklearn.callback.ScoringMonitor.html#sklearn.callback.ScoringMonitor "(sklref에서)") | 학습 중 각 작업의 끝에서 채점 지표를 기록합니다. |

## 7.5. 콜백 지원 현황

추정기의 콜백 지원은 개발이 진행 중입니다. 다음은 콜백을 지원하는 추정기의 목록입니다.

- [`sklearn.linear_model.LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")
- [`sklearn.model_selection.GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")
- [`sklearn.model_selection.HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")
- [`sklearn.model_selection.HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")
- [`sklearn.model_selection.RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")
- [`sklearn.pipeline.Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")
- [`sklearn.preprocessing.StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")
