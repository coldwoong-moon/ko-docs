<!-- 원문: https://scikit-learn.org/stable/modules/tree.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.10. 결정 트리

**결정 트리(DT)**는 [분류](#tree-classification)와 [회귀](#tree-regression)에 사용하는 비모수적 지도 학습 방법입니다. 목표는 데이터 특성에서 추론한 단순한 결정 규칙을 학습해 타깃 변수의 값을 예측하는 모델을 만드는 것입니다. 트리는 조각별 상수 근사로 볼 수 있습니다.

예를 들어 아래 예에서 결정 트리는 데이터로부터 학습해 if-then-else 결정 규칙의 집합으로 사인 곡선을 근사합니다. 트리가 깊을수록 결정 규칙이 더 복잡해지고 모델이 더 잘 맞습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_tree_regression_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_tree_regression_001.png.webp)](https://scikit-learn.org/stable/auto_examples/tree/plot_tree_regression.html)

결정 트리의 장점은 다음과 같습니다.

- 이해하고 해석하기 쉽습니다. 트리를 시각화할 수 있습니다.
- 데이터 준비가 거의 필요 없습니다. 다른 기법은 데이터를 정규화하고, 더미 변수를 만들고, 빈 값을 제거해야 하는 경우가 많습니다. 일부 트리와 알고리즘의 조합은 [결측값](#tree-missing-value-support)을 지원합니다.
- 트리를 사용하는(즉 데이터를 예측하는) 비용은 트리를 훈련하는 데 사용한 데이터 포인트 수에 대해 로그적입니다.
- 수치 데이터와 범주형 데이터를 모두 처리할 수 있습니다. 다른 기법은 보통 한 가지 유형의 변수만 있는 데이터셋을 분석하는 데 특화되어 있습니다. 자세한 내용은 [알고리즘](#tree-algorithms)을 참고하세요.
- 다중 출력 문제를 처리할 수 있습니다.
- 화이트박스 모델을 사용합니다. 주어진 상황을 모델에서 관찰할 수 있다면 그 조건에 대한 설명은 불리언 논리로 쉽게 설명됩니다. 반면 블랙박스 모델(예: 인공 신경망)에서는 결과를 해석하기가 더 어려울 수 있습니다.
- 통계적 검정으로 모델을 검증할 수 있습니다. 따라서 모델의 신뢰성을 설명할 수 있습니다.
- 데이터를 생성한 실제 모델이 트리의 가정을 다소 위반하더라도 성능이 좋습니다.

결정 트리의 단점은 다음과 같습니다.

- 결정 트리 학습기는 데이터를 잘 일반화하지 못하는 지나치게 복잡한 트리를 만들 수 있습니다. 이를 과대적합이라고 합니다. 이 문제를 피하려면 가지치기, 리프 노드에 필요한 최소 샘플 수 설정, 트리의 최대 깊이 설정 같은 메커니즘이 필요합니다.
- 데이터의 작은 변화로 완전히 다른 트리가 생성될 수 있으므로 결정 트리는 불안정할 수 있습니다. 이 문제는 앙상블 안에서 결정 트리를 사용해 완화합니다.
- 위 그림에서 보듯이 결정 트리의 예측은 매끄럽지도 연속적이지도 않은 조각별 상수 근사입니다. 따라서 외삽에는 적합하지 않습니다.
- 최적의 결정 트리를 학습하는 문제는 최적성의 여러 측면에서, 그리고 단순한 개념에 대해서도 NP-완전으로 알려져 있습니다. 그래서 실용적인 결정 트리 학습 알고리즘은 각 노드에서 국소적으로 최적인 결정을 내리는 탐욕 알고리즘 같은 휴리스틱 알고리즘에 기반합니다. 이런 알고리즘은 전역적으로 최적인 결정 트리를 반환한다고 보장할 수 없습니다. 이는 특성과 샘플을 무작위로 복원 추출하는 앙상블 학습기에서 여러 트리를 훈련해 완화할 수 있습니다.
- XOR, 패리티, 멀티플렉서 문제처럼 결정 트리가 쉽게 표현하지 못해 학습하기 어려운 개념이 있습니다.
- 일부 클래스가 지배적이면 결정 트리 학습기는 편향된 트리를 만듭니다. 따라서 결정 트리를 학습시키기 전에 데이터셋의 균형을 맞추는 것이 좋습니다.

## 1.10.1. 분류

[`DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)")는 데이터셋에서 다중 클래스 분류를 수행할 수 있는 클래스입니다.

다른 분류기와 마찬가지로 [`DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)")는 두 배열을 입력으로 받습니다. 훈련 샘플을 담은 형상 `(n_samples, n_features)`의 희소 또는 밀집 배열 X와, 훈련 샘플의 클래스 레이블을 담은 형상 `(n_samples,)`의 정숫값 배열 Y입니다:

```python
>>> from sklearn import tree
>>> X = [[0, 0], [1, 1]]
>>> Y = [0, 1]
>>> clf = tree.DecisionTreeClassifier()
>>> clf = clf.fit(X, Y)
```

학습시킨 모델은 샘플의 클래스를 예측하는 데 사용할 수 있습니다:

```python
>>> clf.predict([[2., 2.]])
array([1])
```

가장 높은 확률이 같은 클래스가 여러 개 있으면 분류기는 그 클래스 가운데 인덱스가 가장 낮은 클래스를 예측합니다.

특정 클래스를 출력하는 대신 각 클래스의 확률을 예측할 수도 있습니다. 이 확률은 리프에서 해당 클래스에 속하는 훈련 샘플의 비율입니다:

```python
>>> clf.predict_proba([[2., 2.]])
array([[0., 1.]])
```

[`DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)")는 이진(레이블이 [-1, 1]인) 분류와 다중 클래스(레이블이 [0, …, K-1]인) 분류를 모두 할 수 있습니다.

Iris 데이터셋을 사용해 다음과 같이 트리를 구성할 수 있습니다:

```python
>>> from sklearn.datasets import load_iris
>>> from sklearn import tree
>>> iris = load_iris()
>>> X, y = iris.data, iris.target
>>> clf = tree.DecisionTreeClassifier()
>>> clf = clf.fit(X, y)
```

훈련이 끝나면 [`plot_tree`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.plot_tree.html#sklearn.tree.plot_tree "(sklref에서)") 함수로 트리를 그릴 수 있습니다:

```python
>>> tree.plot_tree(clf)
[...]
```

[![../../../../scikit-learn/_images/sphx_glr_plot_iris_dtc_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_iris_dtc_002.png.webp)](https://scikit-learn.org/stable/auto_examples/tree/plot_iris_dtc.html)

트리를 내보내는 다른 방법

[`export_graphviz`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.export_graphviz.html#sklearn.tree.export_graphviz "(sklref에서)") 내보내기 도구를 사용해 트리를 [Graphviz](https://www.graphviz.org/) 형식으로 내보낼 수도 있습니다. [conda](https://conda.io) 패키지 관리자를 사용한다면 graphviz 바이너리와 python 패키지를 `conda install python-graphviz`로 설치할 수 있습니다.

또는 graphviz 프로젝트 홈페이지에서 graphviz 바이너리를 다운로드하고, pypi에서 `pip install graphviz`로 Python 래퍼를 설치할 수 있습니다.

다음은 전체 iris 데이터셋으로 훈련한 위 트리를 graphviz로 내보내는 예입니다. 결과는 출력 파일 `iris.pdf`에 저장됩니다:

```python
>>> import graphviz
>>> dot_data = tree.export_graphviz(clf, out_file=None)
>>> graph = graphviz.Source(dot_data)
>>> graph.render("iris")
```

[`export_graphviz`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.export_graphviz.html#sklearn.tree.export_graphviz "(sklref에서)") 내보내기 도구는 클래스(회귀의 경우 값)에 따른 노드 색칠, 원하는 경우 변수와 클래스 이름을 명시적으로 사용하는 것 등 다양한 외관 옵션도 지원합니다. Jupyter 노트북에서도 이 그림을 자동으로 인라인 렌더링합니다:

```python
>>> dot_data = tree.export_graphviz(clf, out_file=None,
...                      feature_names=iris.feature_names,
...                      class_names=iris.target_names,
...                      filled=True, rounded=True,
...                      special_characters=True)
>>> graph = graphviz.Source(dot_data)
>>> graph
```

![../../../../scikit-learn/_images/iris.svg](../../../scikit-learn/_images/iris.svg)

[![../../../../scikit-learn/_images/sphx_glr_plot_iris_dtc_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_iris_dtc_001.png.webp)](https://scikit-learn.org/stable/auto_examples/tree/plot_iris_dtc.html)

또는 [`export_text`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.export_text.html#sklearn.tree.export_text "(sklref에서)") 함수로 트리를 텍스트 형식으로 내보낼 수도 있습니다. 이 방법은 외부 라이브러리를 설치하지 않아도 되고 더 간결합니다.

```python
>>> from sklearn.datasets import load_iris
>>> from sklearn.tree import DecisionTreeClassifier
>>> from sklearn.tree import export_text
>>> iris = load_iris()
>>> decision_tree = DecisionTreeClassifier(random_state=0, max_depth=2)
>>> decision_tree = decision_tree.fit(iris.data, iris.target)
>>> r = export_text(decision_tree, feature_names=iris['feature_names'])
>>> print(r)
|--- petal width (cm) <= 0.80
|   |--- class: 0
|--- petal width (cm) >  0.80
|   |--- petal width (cm) <= 1.75
|   |   |--- class: 1
|   |--- petal width (cm) >  1.75
|   |   |--- class: 2
```

예제

- [Plot the decision surface of decision trees trained on the iris dataset](https://scikit-learn.org/stable/auto_examples/tree/plot_iris_dtc.html#sphx-glr-auto-examples-tree-plot-iris-dtc-py "(sklref에서)")
- [Understanding the decision tree structure](https://scikit-learn.org/stable/auto_examples/tree/plot_unveil_tree_structure.html#sphx-glr-auto-examples-tree-plot-unveil-tree-structure-py "(sklref에서)")

## 1.10.2. 회귀

[![../../../../scikit-learn/_images/sphx_glr_plot_tree_regression_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_tree_regression_001.png.webp)](https://scikit-learn.org/stable/auto_examples/tree/plot_tree_regression.html)

결정 트리는 [`DecisionTreeRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeRegressor.html#sklearn.tree.DecisionTreeRegressor "(sklref에서)") 클래스를 사용해 회귀 문제에도 적용할 수 있습니다.

분류 설정에서와 마찬가지로 fit 메서드는 배열 X와 y를 인수로 받지만, 이 경우 y에는 정숫값 대신 부동 소수점 값이 있어야 합니다:

```python
>>> from sklearn import tree
>>> X = [[0, 0], [2, 2]]
>>> y = [0.5, 2.5]
>>> clf = tree.DecisionTreeRegressor()
>>> clf = clf.fit(X, y)
>>> clf.predict([[1, 1]])
array([0.5])
```

예제

- [Decision Tree Regression](https://scikit-learn.org/stable/auto_examples/tree/plot_tree_regression.html#sphx-glr-auto-examples-tree-plot-tree-regression-py "(sklref에서)")

## 1.10.3. 다중 출력 문제

다중 출력 문제는 예측할 출력이 여러 개인, 즉 Y가 형상 `(n_samples, n_outputs)`의 2차원 배열인 지도 학습 문제입니다.

출력 사이에 상관관계가 없을 때 이런 문제를 푸는 매우 간단한 방법은 독립적인 모델 n개, 즉 출력마다 하나씩 모델을 만든 다음 그 모델들로 n개 출력을 각각 독립적으로 예측하는 것입니다. 하지만 같은 입력과 관련된 출력값은 그 자체로 상관되어 있을 가능성이 높으므로, n개 출력을 모두 동시에 예측할 수 있는 단일 모델을 만드는 것이 더 나은 방법인 경우가 많습니다. 첫째, 추정기를 하나만 만들므로 훈련 시간이 더 짧습니다. 둘째, 결과 추정기의 일반화 정확도가 높아지는 경우가 많습니다.

결정 트리의 경우 이 전략을 사용해 다중 출력 문제를 쉽게 지원할 수 있습니다. 이를 위해 다음과 같은 변경이 필요합니다.

- 리프에 출력값을 1개가 아니라 n개 저장합니다.
- n개 출력 전체의 평균 감소량을 계산하는 분할 기준을 사용합니다.

이 모듈은 [`DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)")와 [`DecisionTreeRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeRegressor.html#sklearn.tree.DecisionTreeRegressor "(sklref에서)") 모두에 이 전략을 구현해 다중 출력 문제를 지원합니다. 결정 트리를 형상 `(n_samples, n_outputs)`의 출력 배열 Y에 학습시키면 결과 추정기는 다음과 같이 동작합니다.

- `predict`를 호출하면 n_output개의 값을 출력합니다.
- `predict_proba`를 호출하면 클래스 확률 배열 n_output개의 목록을 출력합니다.

회귀에 다중 출력 트리를 사용하는 방법은 [Decision Tree Regression](https://scikit-learn.org/stable/auto_examples/tree/plot_tree_regression.html#sphx-glr-auto-examples-tree-plot-tree-regression-py "(sklref에서)")에서 보여 줍니다. 이 예제에서 입력 X는 단일 실숫값이고 출력 Y는 X의 사인과 코사인입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_tree_regression_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_tree_regression_002.png.webp)](https://scikit-learn.org/stable/auto_examples/tree/plot_tree_regression.html)

분류에 다중 출력 트리를 사용하는 방법은 [Face completion with a multi-output estimators](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_multioutput_face_completion.html#sphx-glr-auto-examples-miscellaneous-plot-multioutput-face-completion-py "(sklref에서)")에서 보여 줍니다. 이 예제에서 입력 X는 얼굴 위쪽 절반의 픽셀이고 출력 Y는 그 얼굴 아래쪽 절반의 픽셀입니다.

[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_multioutput_face_completion_001.png)

예제

- [Face completion with a multi-output estimators](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_multioutput_face_completion.html#sphx-glr-auto-examples-miscellaneous-plot-multioutput-face-completion-py "(sklref에서)")

참고 문헌

- M. Dumont et al, [Fast multi-class image annotation with random subwindows
  and multiple output randomized trees](https://www.montefiore.ulg.ac.be/services/stochastic/pubs/2009/DMWG09/dumont-visapp09-shortpaper.pdf),
  International Conference on Computer Vision Theory and Applications 2009

## 1.10.4. 복잡도

다음 표는 균형 이진 트리의 최악의 경우 복잡도 추정값을 보여 줍니다.

| 분할기 | 총 훈련 비용 | 총 추론 비용 |
| --- | --- | --- |
| “best” | \(\mathcal{O}(n_{features} \, n^2_{samples} \log(n_{samples}))\) | \(\mathcal{O}(\log(n_{samples}))\) |
| “random” | \(\mathcal{O}(n_{features} \, n^2_{samples})\) | \(\mathcal{O}(\log(n_{samples}))\) |

일반적으로 균형 이진 트리를 구성하는 훈련 비용은 **각 노드에서** 다음과 같습니다.

\[\mathcal{O}(n_{features}n_{samples}\log (n_{samples})) + \mathcal{O}(n_{features}n_{samples})\]

첫 번째 항은 \(n_{samples}\)개를 정렬하는 작업을 \(n_{features}\)번 반복하는 비용입니다. 두 번째 항은 불순도 기준을 가장 크게 줄이는 특성을 찾기 위해 후보 분할점을 선형으로 훑는 비용입니다. 후자는 탐욕적 분할기 전략 “best”에서 주도적이지 않은 항이므로 보통 버립니다.

분할 전략과 관계없이 **모든 내부 노드**에 걸쳐 비용을 합하면, 총 복잡도는 \(n_{nodes}=n_{leaves}-1\)에 따라 선형으로 증가하며, 최악의 경우 복잡도, 즉 각 샘플이 자신만의 리프에 놓일 때까지 트리를 키우는 경우에는 \(\mathcal{O}(n_{samples})\)입니다.

scikit-learn 같은 많은 구현은 효율적인 캐싱 기법을 사용해 각 노드에서 인덱스의 전반적인 순서를 추적하므로 노드마다 특성을 다시 정렬하지 않아도 됩니다. 따라서 이런 구현의 시간 복잡도는 \(\mathcal{O}(n_{features}n_{samples}\log(n_{samples}))\)에 불과합니다 [[1]](#id2).

추론 비용은 분할기 전략과 무관합니다. 트리 깊이에만 의존하며 \(\mathcal{O}(\text{depth})\)입니다. 근사적으로 균형 잡힌 이진 트리에서는 분할마다 데이터가 절반으로 나뉘며, 나뉜 조각의 수는 깊이에 따라 2의 거듭제곱으로 늘어납니다. 각 샘플이 자신만의 리프에 분리될 때까지 이 과정을 계속하면 결과 깊이는 \(\mathcal{O}(\log(n_{samples}))\)입니다.

참고 문헌

[[1](#id1)]

S. Raschka, [Stat 451: Machine learning lecture notes.](https://sebastianraschka.com/pdf/lecture-notes/stat451fs20/06-trees__notes.pdf)
University of Wisconsin-Madison (2020).

## 1.10.5. 실제 사용을 위한 팁

- 결정 트리는 특성 수가 많은 데이터에서 과대적합하는 경향이 있습니다. 고차원 공간에서 샘플이 적은 트리는 과대적합할 가능성이 매우 높으므로, 샘플 수와 특성 수의 비율을 적절하게 맞추는 것이 중요합니다.
- 구별력 있는 특성을 찾을 가능성을 높이려면 미리 차원 축소([PCA](decomposition.md#pca), [ICA](decomposition.md#ica), 또는 [특성 선택](feature_selection.md#feature-selection))를 수행하는 것을 고려하세요.
- [Understanding the decision tree structure](https://scikit-learn.org/stable/auto_examples/tree/plot_unveil_tree_structure.html#sphx-glr-auto-examples-tree-plot-unveil-tree-structure-py "(sklref에서)")는 결정 트리가 예측하는 방식을 더 깊이 이해하는 데 도움이 되며, 이는 데이터의 중요한 특성을 이해하는 데 중요합니다.
- 훈련하면서 `export` 함수로 트리를 시각화하세요. 처음에는 트리 깊이를 `max_depth=3`으로 두어 트리가 데이터에 어떻게 맞춰지는지 감을 잡은 다음 깊이를 늘리세요.
- 트리가 한 수준 더 자랄 때마다 트리를 채우는 데 필요한 샘플 수가 두 배가 된다는 점을 기억하세요. `max_depth`를 사용해 트리의 크기를 제어하고 과대적합을 막으세요.
- `min_samples_split`이나 `min_samples_leaf`를 사용해 어떤 분할을 고려할지 제어함으로써, 트리의 모든 결정에 여러 샘플이 반영되게 하세요. 매우 작은 수는 보통 트리가 과대적합함을 뜻하고, 큰 수는 트리가 데이터를 학습하지 못하게 합니다. 초깃값으로 `min_samples_leaf=5`를 시도해 보세요. 샘플 크기가 크게 변한다면 이 두 매개변수에 부동 소수점 수를 비율로 사용할 수 있습니다. `min_samples_split`은 임의로 작은 리프를 만들 수 있는 반면, `min_samples_leaf`는 각 리프의 최소 크기를 보장해 회귀 문제에서 분산이 작고 과대적합된 리프 노드가 생기는 것을 피합니다. 클래스가 적은 분류에서는 `min_samples_leaf=1`이 가장 좋은 선택인 경우가 많습니다.

  `min_samples_split`은 `sample_weight`가 제공되더라도 이와 무관하게 샘플을 직접 고려합니다(예를 들어 가중치가 있는 샘플이 m개인 노드도 정확히 m개의 샘플이 있는 것으로 취급합니다). 분할할 때 샘플 가중치를 고려해야 한다면 `min_weight_fraction_leaf`나 `min_impurity_decrease`를 고려하세요.
- 트리가 지배적인 클래스 쪽으로 편향되지 않도록 훈련 전에 데이터셋의 균형을 맞추세요. 클래스 균형은 각 클래스에서 같은 수의 샘플을 추출하거나, 더 바람직하게는 각 클래스의 샘플 가중치(`sample_weight`) 합을 같은 값으로 정규화해 맞출 수 있습니다. 또한 `min_weight_fraction_leaf` 같은 가중치 기반 사전 가지치기 기준은 `min_samples_leaf`처럼 샘플 가중치를 인식하지 못하는 기준보다 지배적인 클래스 쪽으로 덜 편향됩니다.
- 샘플에 가중치가 있으면 `min_weight_fraction_leaf` 같은 가중치 기반 사전 가지치기 기준을 사용해 트리 구조를 최적화하기가 더 쉽습니다. 이 기준은 리프 노드가 샘플 가중치 전체 합의 일정 비율 이상을 포함하도록 보장합니다.
- 모든 결정 트리는 내부에서 `np.float32` 배열을 사용합니다. 훈련 데이터가 이 형식이 아니면 데이터셋의 사본이 만들어집니다.
- 입력 행렬 X가 매우 희소하면 fit을 호출하기 전에 희소 `csc_matrix`로, predict를 호출하기 전에 희소 `csr_matrix`로 변환하는 것이 좋습니다. 대부분의 샘플에서 특성값이 0이면 희소 행렬 입력의 훈련 시간이 밀집 행렬보다 몇 자릿수나 빠를 수 있습니다.

## 1.10.6. 트리 알고리즘: ID3, C4.5, C5.0, CART

다양한 결정 트리 알고리즘에는 어떤 것이 있으며 서로 어떻게 다를까요? scikit-learn에는 어떤 알고리즘이 구현되어 있을까요?

다양한 결정 트리 알고리즘

[ID3](https://en.wikipedia.org/wiki/ID3_algorithm)(Iterative Dichotomiser 3)는 1986년에 Ross Quinlan이 개발했습니다. 이 알고리즘은 다지(multiway) 트리를 만들며, 각 노드에서 (즉 탐욕적으로) 범주형 타깃에 대해 가장 큰 정보 이득을 내는 범주형 특성을 찾습니다. 트리를 최대 크기까지 키운 다음, 보통 처음 보는 데이터에 일반화하는 능력을 높이기 위해 가지치기 단계를 적용합니다.

C4.5는 ID3의 후속 알고리즘으로, 연속 어트리뷰트 값을 이산 구간의 집합으로 분할하는 이산 어트리뷰트를 (수치 변수에 기반해) 동적으로 정의함으로써 특성이 범주형이어야 한다는 제한을 없앴습니다. C4.5는 훈련된 트리(즉 ID3 알고리즘의 출력)를 if-then 규칙의 집합으로 변환합니다. 그런 다음 각 규칙의 정확도를 평가해 규칙을 적용할 순서를 결정합니다. 규칙의 전제 조건이 없을 때 규칙의 정확도가 높아지면 그 전제 조건을 제거하는 방식으로 가지치기합니다.

C5.0은 독점 라이선스로 배포되는 Quinlan의 최신 버전입니다. C4.5보다 메모리를 적게 사용하고 더 작은 규칙 집합을 만들면서도 더 정확합니다.

CART(Classification and Regression Trees)는 C4.5와 매우 비슷하지만, 수치 타깃 변수(회귀)를 지원하고 규칙 집합을 계산하지 않는다는 점이 다릅니다. CART는 각 노드에서 가장 큰 정보 이득을 내는 특성과 임곗값을 사용해 이진 트리를 구성합니다.

scikit-learn은 CART 알고리즘의 최적화된 버전을 사용합니다.

## 1.10.7. 수학적 정식화

훈련 벡터 \(x_i \in R^n\), i=1,…, l과 레이블 벡터 \(y \in R^l\)이 주어지면, 결정 트리는 레이블이 같거나 타깃값이 비슷한 샘플이 함께 묶이도록 특성 공간을 재귀적으로 분할합니다.

노드 \(m\)의 데이터를 샘플이 \(n_m\)개인 \(Q_m\)으로 나타냅니다. 특성 \(j\)와 임곗값 \(t_m\)으로 이루어진 각 후보 분할 \(\theta = (j, t_m)\)에 대해 데이터를 부분 집합 \(Q_m^{left}(\theta)\)와 \(Q_m^{right}(\theta)\)로 분할합니다.

\[ \begin{align}\begin{aligned}Q_m^{left}(\theta) = \{(x, y) | x_j \leq t_m\}\\Q_m^{right}(\theta) = Q_m \setminus Q_m^{left}(\theta)\end{aligned}\end{align} \]

그런 다음 불순도 함수 또는 손실 함수 \(H()\)를 사용해 노드 \(m\)의 후보 분할의 품질을 계산합니다. 이 함수의 선택은 풀고 있는 작업(분류 또는 회귀)에 따라 달라집니다.

\[G(Q_m, \theta) = \frac{n_m^{left}}{n_m} H(Q_m^{left}(\theta))
+ \frac{n_m^{right}}{n_m} H(Q_m^{right}(\theta))\]

불순도를 최소화하는 매개변수를 선택합니다.

\[\theta^* = \operatorname{argmin}_\theta G(Q_m, \theta)\]

각 노드에서 분할을 선택하는 전략은 `splitter` 매개변수로 제어합니다.

- **best 분할기**(기본값, `splitter='best'`)에서는 사용 가능한 모든 특성과 가능한 모든 임곗값 \(t_m\)(즉 정렬된 서로 다른 특성값 사이의 중간점)에 대해 **탐욕적 전수 탐색**을 수행하고 \(G(Q_m, \theta)\)를 정확히 최소화하는 쌍을 선택해 \(\theta^*\)를 찾습니다.
- **random 분할기**(`splitter='random'`)에서는 사용 가능한 각 특성에 대해 **무작위 후보 임곗값 하나**를 추출해 \(\theta^*\)를 찾습니다. 이는 탐욕적 탐색의 확률적 근사를 수행해 계산 시간을 효과적으로 줄입니다([복잡도](#tree-complexity) 참고).

[`ExtraTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeClassifier.html#sklearn.tree.ExtraTreeClassifier "(sklref에서)")와 [`ExtraTreeRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeRegressor.html#sklearn.tree.ExtraTreeRegressor "(sklref에서)")는 기본적으로 `splitter='random'`을 사용하며, 매개변수의 기본값을 제외하면 대응하는 결정 트리 추정기와 같은 구현을 공유합니다.

노드 \(m\)에서 최적의 분할 \(\theta^*\)를 선택한 다음, 다음과 같은 중단 조건에 도달할 때까지 각 분할 영역 \(Q_m^{left}(\theta^*)\)와 \(Q_m^{right}(\theta^*)\)에 같은 분할 절차를 재귀적으로 적용합니다.

- 허용되는 최대 깊이에 도달합니다(`max_depth`).
- \(n_m\)이 `min_samples_split`보다 작습니다.
- 이 분할의 불순도 감소량이 `min_impurity_decrease`보다 작습니다.

다른 중단 조건은 각 추정기의 독스트링을 참고하세요.

### 1.10.7.1. 분류 기준

타깃이 0,1,…,K-1 값을 갖는 분류 결과이면, 노드 \(m\)에 대해 다음을

\[p_{mk} = \frac{1}{n_m} \sum_{y \in Q_m} I(y = k)\]

노드 \(m\)에서 클래스 k인 관측값의 비율이라고 합시다. \(m\)이 말단 노드이면 이 영역에 대한 `predict_proba`는 \(p_{mk}\)로 설정됩니다. 널리 쓰이는 불순도 척도는 다음과 같습니다.

지니:

\[H(Q_m) = \sum_k p_{mk} (1 - p_{mk})\]

로그 손실 또는 엔트로피:

\[H(Q_m) = - \sum_k p_{mk} \log(p_{mk})\]

섀넌 엔트로피

엔트로피 기준은 가능한 클래스의 섀넌 엔트로피를 계산합니다. 주어진 리프 \(m\)에 도달한 훈련 데이터 포인트의 클래스 빈도를 그 확률로 사용합니다. **섀넌 엔트로피를 트리 노드 분할 기준으로 사용하는 것은**, 클래스 \(k\)에 대해 참 레이블 \(y_i\)와 트리 모델 \(T\)의 확률적 예측 \(T_k(x_i)\) 사이의 **로그 손실**(교차 엔트로피 및 다항 이탈도라고도 함)**을 최소화하는 것과 같습니다**.

이를 확인하기 위해 먼저 데이터셋 \(D\)에서 계산한 트리 모델 \(T\)의 로그 손실이 다음과 같이 정의된다는 점을 떠올려 봅시다.

\[\mathrm{LL}(D, T) = -\frac{1}{n} \sum_{(x_i, y_i) \in D} \sum_k I(y_i = k) \log(T_k(x_i))\]

여기서 \(D\)는 쌍 \((x_i, y_i)\) \(n\)개로 이루어진 훈련 데이터셋입니다.

분류 트리에서 리프 노드 안의 예측 클래스 확률은 상수입니다. 즉 모든 \((x_i, y_i) \in Q_m\)에 대해 각 클래스 \(k\)마다 \(T_k(x_i) = p_{mk}\)가 성립합니다.

이 성질 덕분에 \(\mathrm{LL}(D, T)\)를, \(T\)의 각 리프에서 계산한 섀넌 엔트로피를 각 리프에 도달한 훈련 데이터 포인트 수로 가중한 합으로 다시 쓸 수 있습니다.

\[\mathrm{LL}(D, T) = \sum_{m \in T} \frac{n_m}{n} H(Q_m)\]

### 1.10.7.2. 회귀 기준

타깃이 연속값이면, 노드 \(m\)에서 이후 분할의 위치를 결정하기 위해 최소화하는 일반적인 기준은 평균 제곱 오차(MSE 또는 L2 오차), 푸아송 이탈도, 평균 절대 오차(MAE 또는 L1 오차)입니다. MSE와 푸아송 이탈도는 모두 말단 노드의 예측값을 노드의 학습된 평균값 \(\bar{y}_m\)으로 설정하는 반면, MAE는 말단 노드의 예측값을 중앙값 \(median(y)_m\)으로 설정합니다.

평균 제곱 오차:

\[ \begin{align}\begin{aligned}\bar{y}_m = \frac{1}{n_m} \sum_{y \in Q_m} y\\H(Q_m) = \frac{1}{n_m} \sum_{y \in Q_m} (y - \bar{y}_m)^2\end{aligned}\end{align} \]

평균 푸아송 이탈도:

\[H(Q_m) = \frac{2}{n_m} \sum_{y \in Q_m} (y \log\frac{y}{\bar{y}_m}
- y + \bar{y}_m)\]

타깃이 카운트이거나 빈도(어떤 단위당 카운트)이면 `criterion="poisson"`으로 설정하는 것이 좋은 선택일 수 있습니다. 어떤 경우든 이 기준을 사용하려면 \(y >= 0\)이 필요조건입니다. 성능상의 이유로 실제 구현은 평균 푸아송 이탈도의 절반, 즉 평균 푸아송 이탈도를 2로 나눈 값을 최소화합니다.

평균 절대 오차:

\[ \begin{align}\begin{aligned}median(y)_m = \underset{y \in Q_m}{\mathrm{median}}(y)\\H(Q_m) = \frac{1}{n_m} \sum_{y \in Q_m} |y - median(y)_m|\end{aligned}\end{align} \]

버전 1.8 기준으로 MSE 기준보다 학습이 3~6배 느립니다.

## 1.10.8. 결측값 지원

[`DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)"), [`DecisionTreeRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeRegressor.html#sklearn.tree.DecisionTreeRegressor "(sklref에서)"), [`ExtraTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeClassifier.html#sklearn.tree.ExtraTreeClassifier "(sklref에서)"), [`ExtraTreeRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeRegressor.html#sklearn.tree.ExtraTreeRegressor "(sklref에서)")는 희소 입력을 제외하고 결측값을 기본적으로 지원합니다.

먼저 [`DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)")와 [`DecisionTreeRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeRegressor.html#sklearn.tree.DecisionTreeRegressor "(sklref에서)")(`splitter='best'`)가 데이터의 결측값을 처리하는 방법을 설명합니다.

결측값이 아닌 데이터의 각 잠재적 임곗값에 대해, 분할기는 모든 결측값을 왼쪽 노드로 보내거나 오른쪽 노드로 보내는 분할을 평가합니다.

결정은 다음과 같이 이루어집니다.

- 기본적으로 예측할 때 결측값이 있는 샘플은 훈련 중에 찾은 분할에서 사용한 클래스로 분류됩니다:

  ```python
  >>> from sklearn.tree import DecisionTreeClassifier
  >>> import numpy as np

  >>> X = np.array([0, 1, 6, np.nan]).reshape(-1, 1)
  >>> y = [0, 0, 1, 1]

  >>> tree = DecisionTreeClassifier(random_state=0).fit(X, y)
  >>> tree.predict(X)
  array([0, 0, 1, 1])
  ```
- 기준의 평가 결과가 두 노드에서 같으면, 예측할 때 결측값의 동점은 오른쪽 노드로 보내 해소합니다. 분할기는 모든 결측값이 한 자식으로 가고 결측값이 아닌 값이 다른 자식으로 가는 분할도 확인합니다:

  ```python
  >>> from sklearn.tree import DecisionTreeClassifier
  >>> import numpy as np

  >>> X = np.array([np.nan, -1, np.nan, 1]).reshape(-1, 1)
  >>> y = [0, 0, 1, 1]

  >>> tree = DecisionTreeClassifier(random_state=0, max_depth=1).fit(X, y)

  >>> X_test = np.array([np.nan]).reshape(-1, 1)
  >>> tree.predict(X_test)
  array([1])
  ```
- 주어진 특성에 대해 훈련 중에 결측값이 없었다면, 예측할 때 결측값은 샘플이 가장 많은 자식으로 매핑됩니다:

  ```python
  >>> from sklearn.tree import DecisionTreeClassifier
  >>> import numpy as np

  >>> X = np.array([0, 1, 2, 3]).reshape(-1, 1)
  >>> y = [0, 1, 1, 1]

  >>> tree = DecisionTreeClassifier(random_state=0).fit(X, y)

  >>> X_test = np.array([np.nan]).reshape(-1, 1)
  >>> tree.predict(X_test)
  array([1])
  ```

[`ExtraTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeClassifier.html#sklearn.tree.ExtraTreeClassifier "(sklref에서)")와 [`ExtraTreeRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeRegressor.html#sklearn.tree.ExtraTreeRegressor "(sklref에서)")(`splitter='random'`)는 결측값을 약간 다른 방식으로 처리합니다. 노드를 분할할 때 결측값이 아닌 값을 분할할 무작위 임곗값을 선택하고, 결측값은 무작위로 선택한 한쪽에 모두 함께 할당합니다. 각 분할에서 고려하는 모든 특성에 대해 이를 반복합니다. 이들 가운데 가장 좋은 분할을 선택합니다.

예측할 때 결측값의 처리는 결정 트리와 같습니다.

- 기본적으로 예측할 때 결측값이 있는 샘플은 훈련 중에 찾은 분할에서 사용한 클래스로 분류됩니다.
- 주어진 특성에 대해 훈련 중에 결측값이 없었다면, 예측할 때 결측값은 샘플이 가장 많은 자식으로 매핑됩니다.

## 1.10.9. 최소 비용-복잡도 가지치기

최소 비용-복잡도 가지치기는 과대적합을 피하기 위해 트리를 가지치기하는 데 사용하는 알고리즘으로, [[BRE]](#bre)의 3장에 설명되어 있습니다. 이 알고리즘은 복잡도 매개변수라고 하는 \(\alpha\ge0\)으로 매개변수화됩니다. 복잡도 매개변수는 주어진 트리 \(T\)의 비용-복잡도 척도 \(R_\alpha(T)\)를 정의하는 데 사용합니다.

\[R_\alpha(T) = R(T) + \alpha|\widetilde{T}|\]

여기서 \(|\widetilde{T}|\)는 \(T\)의 말단 노드 수이고, \(R(T)\)는 전통적으로 말단 노드의 총 오분류율로 정의됩니다. 그 대신 scikit-learn은 \(R(T)\)로 말단 노드의 샘플 가중 불순도 총합을 사용합니다. 위에서 보았듯이 노드의 불순도는 기준에 따라 달라집니다. 최소 비용-복잡도 가지치기는 \(R_\alpha(T)\)를 최소화하는 \(T\)의 부분 트리를 찾습니다.

단일 노드의 비용 복잡도 척도는 \(R_\alpha(t)=R(t)+\alpha\)입니다. 가지 \(T_t\)는 노드 \(t\)가 루트인 트리로 정의합니다. 일반적으로 노드의 불순도는 그 말단 노드들의 불순도 합보다 큽니다. 즉 \(R(T_t)<R(t)\)입니다. 하지만 \(\alpha\)에 따라 노드 \(t\)와 그 가지 \(T_t\)의 비용 복잡도 척도가 같을 수 있습니다. 노드의 유효 \(\alpha\)는 이 둘이 같아지는 값, 즉 \(R_\alpha(T_t)=R_\alpha(t)\) 또는 \(\alpha_{eff}(t)=\frac{R(t)-R(T_t)}{|T|-1}\)로 정의합니다. \(\alpha_{eff}\) 값이 가장 작은 비말단 노드가 가장 약한 연결이며 가지치기됩니다. 이 과정은 가지치기한 트리의 최소 \(\alpha_{eff}\)가 `ccp_alpha` 매개변수보다 커지면 멈춥니다.

예제

- [Post pruning decision trees with cost complexity pruning](https://scikit-learn.org/stable/auto_examples/tree/plot_cost_complexity_pruning.html#sphx-glr-auto-examples-tree-plot-cost-complexity-pruning-py "(sklref에서)")

참고 문헌

[[BRE](#id5)]

L. Breiman, J. Friedman, R. Olshen, and C. Stone. Classification
and Regression Trees. Wadsworth, Belmont, CA, 1984.

- <https://en.wikipedia.org/wiki/Decision_tree_learning>
- <https://en.wikipedia.org/wiki/Predictive_analytics>
- J.R. Quinlan. C4. 5: programs for machine learning. Morgan
  Kaufmann, 1993.
- T. Hastie, R. Tibshirani and J. Friedman. Elements of Statistical
  Learning, Springer, 2009.
