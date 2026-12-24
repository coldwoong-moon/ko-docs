<!-- 원문: https://scikit-learn.org/stable/modules/multiclass.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.12. 다중 클래스와 다중 출력 알고리즘

사용자 안내서의 이 절에서는 [다중 클래스](../glossary.md#term-multiclass), [다중 레이블](../glossary.md#term-multilabel), [다중 출력](../glossary.md#term-multioutput) 분류와 회귀를 비롯한 다중 학습 문제와 관련된 기능을 다룹니다.

이 절의 모듈은 생성자에 베이스 추정기를 제공해야 하는 [메타 추정기](../glossary.md#term-meta-estimators)를 구현합니다. 메타 추정기는 다중 학습 문제를 더 단순한 문제의 집합으로 변환한 다음 문제마다 추정기 하나를 학습시키는 방식으로, 다중 학습 문제를 지원하도록 베이스 추정기의 기능을 확장합니다.

이 절에서는 두 모듈 [`sklearn.multiclass`](https://scikit-learn.org/stable/api/sklearn.multiclass.html#module-sklearn.multiclass "(sklref에서)")와 [`sklearn.multioutput`](https://scikit-learn.org/stable/api/sklearn.multioutput.html#module-sklearn.multioutput "(sklref에서)")을 다룹니다. 아래 도표는 각 모듈이 담당하는 문제 유형과 각 모듈이 제공하는 메타 추정기를 보여 줍니다.

![../../../../scikit-learn/_images/multi_org_chart.png.webp](../../../scikit-learn/_images/multi_org_chart.png.webp)

아래 표는 문제 유형 사이의 차이를 간략히 정리한 것입니다. 더 자세한 설명은 이 안내서의 이어지는 절에서 찾을 수 있습니다.

|  | 타깃의 수 | 타깃의 카디널리티 | 유효한 [`type_of_target`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.type_of_target.html#sklearn.utils.multiclass.type_of_target "(sklref에서)") |
| --- | --- | --- | --- |
| 다중 클래스 분류 | 1 | >2 | ‘multiclass’ |
| 다중 레이블 분류 | >1 | 2(0 또는 1) | ‘multilabel-indicator’ |
| 다중 클래스-다중 출력 분류 | >1 | >2 | ‘multiclass-multioutput’ |
| 다중 출력 회귀 | >1 | 연속 | ‘continuous-multioutput’ |

다음은 다중 학습 지원이 내장된 scikit-learn 추정기를 전략별로 묶어 정리한 것입니다. 이 추정기 중 하나를 사용한다면 이 절에서 제공하는 메타 추정기가 필요하지 않습니다. 하지만 메타 추정기는 내장된 것 외의 전략을 추가로 제공할 수 있습니다.

- **본질적으로 다중 클래스를 지원하는 추정기:**

  - [`naive_bayes.BernoulliNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.BernoulliNB.html#sklearn.naive_bayes.BernoulliNB "(sklref에서)")
  - [`tree.DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)")
  - [`tree.ExtraTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeClassifier.html#sklearn.tree.ExtraTreeClassifier "(sklref에서)")
  - [`ensemble.ExtraTreesClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesClassifier.html#sklearn.ensemble.ExtraTreesClassifier "(sklref에서)")
  - [`naive_bayes.GaussianNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.GaussianNB.html#sklearn.naive_bayes.GaussianNB "(sklref에서)")
  - [`neighbors.KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)")
  - [`semi_supervised.LabelPropagation`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.LabelPropagation.html#sklearn.semi_supervised.LabelPropagation "(sklref에서)")
  - [`semi_supervised.LabelSpreading`](https://scikit-learn.org/stable/modules/generated/sklearn.semi_supervised.LabelSpreading.html#sklearn.semi_supervised.LabelSpreading "(sklref에서)")
  - [`discriminant_analysis.LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)")
  - [`svm.LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)") (multi_class=”crammer_singer”로 설정)
  - [`linear_model.LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)") (“liblinear”를 제외한 모든 솔버)
  - [`linear_model.LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)") (“liblinear”를 제외한 모든 솔버)
  - [`neural_network.MLPClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPClassifier.html#sklearn.neural_network.MLPClassifier "(sklref에서)")
  - [`neighbors.NearestCentroid`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NearestCentroid.html#sklearn.neighbors.NearestCentroid "(sklref에서)")
  - [`discriminant_analysis.QuadraticDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis.html#sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis "(sklref에서)")
  - [`neighbors.RadiusNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.RadiusNeighborsClassifier.html#sklearn.neighbors.RadiusNeighborsClassifier "(sklref에서)")
  - [`ensemble.RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")
  - [`linear_model.RidgeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifier.html#sklearn.linear_model.RidgeClassifier "(sklref에서)")
  - [`linear_model.RidgeClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifierCV.html#sklearn.linear_model.RidgeClassifierCV "(sklref에서)")
- **일대일 방식으로 다중 클래스를 지원하는 추정기:**

  - [`svm.NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")
  - [`svm.SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)").
  - [`gaussian_process.GaussianProcessClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessClassifier.html#sklearn.gaussian_process.GaussianProcessClassifier "(sklref에서)") (multi_class = “one_vs_one”으로 설정)
- **일대다 방식으로 다중 클래스를 지원하는 추정기:**

  - [`ensemble.GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")
  - [`gaussian_process.GaussianProcessClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessClassifier.html#sklearn.gaussian_process.GaussianProcessClassifier "(sklref에서)") (multi_class = “one_vs_rest”로 설정)
  - [`svm.LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)") (multi_class=”ovr”로 설정)
  - [`linear_model.SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")
  - [`linear_model.Perceptron`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Perceptron.html#sklearn.linear_model.Perceptron "(sklref에서)")
- **다중 레이블을 지원하는 추정기:**

  - [`tree.DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)")
  - [`tree.ExtraTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeClassifier.html#sklearn.tree.ExtraTreeClassifier "(sklref에서)")
  - [`ensemble.ExtraTreesClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesClassifier.html#sklearn.ensemble.ExtraTreesClassifier "(sklref에서)")
  - [`neighbors.KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)")
  - [`neural_network.MLPClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPClassifier.html#sklearn.neural_network.MLPClassifier "(sklref에서)")
  - [`neighbors.RadiusNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.RadiusNeighborsClassifier.html#sklearn.neighbors.RadiusNeighborsClassifier "(sklref에서)")
  - [`ensemble.RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")
  - [`linear_model.RidgeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifier.html#sklearn.linear_model.RidgeClassifier "(sklref에서)")
  - [`linear_model.RidgeClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifierCV.html#sklearn.linear_model.RidgeClassifierCV "(sklref에서)")
- **다중 클래스-다중 출력을 지원하는 추정기:**

  - [`tree.DecisionTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html#sklearn.tree.DecisionTreeClassifier "(sklref에서)")
  - [`tree.ExtraTreeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeClassifier.html#sklearn.tree.ExtraTreeClassifier "(sklref에서)")
  - [`ensemble.ExtraTreesClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesClassifier.html#sklearn.ensemble.ExtraTreesClassifier "(sklref에서)")
  - [`neighbors.KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)")
  - [`neighbors.RadiusNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.RadiusNeighborsClassifier.html#sklearn.neighbors.RadiusNeighborsClassifier "(sklref에서)")
  - [`ensemble.RandomForestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestClassifier.html#sklearn.ensemble.RandomForestClassifier "(sklref에서)")

## 1.12.1. 다중 클래스 분류

경고

scikit-learn의 모든 분류기는 별도 설정 없이 다중 클래스 분류를 수행합니다. 다른 다중 클래스 전략을 실험해 보려는 것이 아니라면 [`sklearn.multiclass`](https://scikit-learn.org/stable/api/sklearn.multiclass.html#module-sklearn.multiclass "(sklref에서)") 모듈을 사용할 필요가 없습니다.

**다중 클래스 분류**는 클래스가 두 개보다 많은 분류 작업입니다. 각 샘플에는 클래스 하나의 레이블만 붙일 수 있습니다.

예를 들어 과일 이미지 집합에서 추출한 특성을 사용하는 분류로, 각 이미지가 오렌지, 사과, 배 중 하나일 수 있는 경우입니다. 각 이미지는 샘플 하나이며 가능한 3개 클래스 중 하나로 레이블이 붙습니다. 다중 클래스 분류는 각 샘플에 레이블이 오직 하나만 할당된다고 가정합니다. 예를 들어 한 샘플이 배이면서 동시에 사과일 수는 없습니다.

모든 scikit-learn 분류기가 다중 클래스 분류를 할 수 있지만, [`sklearn.multiclass`](https://scikit-learn.org/stable/api/sklearn.multiclass.html#module-sklearn.multiclass "(sklref에서)")에서 제공하는 메타 추정기를 사용하면 두 개보다 많은 클래스를 처리하는 방식을 바꿀 수 있습니다. 이 방식이 (일반화 오차나 필요한 계산 자원 측면에서) 분류기 성능에 영향을 줄 수 있기 때문입니다.

### 1.12.1.1. 타깃 형식

[`type_of_target`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.multiclass.type_of_target.html#sklearn.utils.multiclass.type_of_target "(sklref에서)")(`y`)에 유효한 [다중 클래스](../glossary.md#term-multiclass) 표현은 다음과 같습니다.

- 이산값을 두 개보다 많이 담은 1차원 벡터 또는 열 벡터. 샘플 4개에 대한 벡터 `y`의 예는 다음과 같습니다.

  ```python
  >>> import numpy as np
  >>> y = np.array(['apple', 'pear', 'apple', 'orange'])
  >>> print(y)
  ['apple' 'pear' 'apple' 'orange']
  ```
- 형상이 `(n_samples, n_classes)`이고 행마다 샘플 하나가 있으며 각 열이 클래스 하나를 나타내는 밀집 또는 희소 [이진](../glossary.md#term-binary) 행렬. 다음은 열이 순서대로 apple, orange, pear인 샘플 4개에 대한 밀집 [이진](../glossary.md#term-binary) 행렬 `y`와 희소 이진 행렬 `y`의 예입니다.

  ```python
  >>> import numpy as np
  >>> from sklearn.preprocessing import LabelBinarizer
  >>> y = np.array(['apple', 'pear', 'apple', 'orange'])
  >>> y_dense = LabelBinarizer().fit_transform(y)
  >>> print(y_dense)
  [[1 0 0]
   [0 0 1]
   [1 0 0]
   [0 1 0]]
  >>> from scipy import sparse
  >>> y_sparse = sparse.csr_array(y_dense)
  >>> print(y_sparse)
  <Compressed Sparse Row sparse array of dtype 'int64'
    with 4 stored elements and shape (4, 3)>
    Coords Values
    (0, 0) 1
    (1, 2) 1
    (2, 0) 1
    (3, 1) 1
  ```

[`LabelBinarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.LabelBinarizer.html#sklearn.preprocessing.LabelBinarizer "(sklref에서)")에 관한 자세한 내용은 [예측 타깃(y) 변환하기](preprocessing_targets.md#preprocessing-targets)를 참고하세요.

### 1.12.1.2. OneVsRestClassifier

**일대다(one-vs-rest)** 전략은 **일대전체(one-vs-all)**라고도 하며 [`OneVsRestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multiclass.OneVsRestClassifier.html#sklearn.multiclass.OneVsRestClassifier "(sklref에서)")에 구현되어 있습니다. 이 전략은 클래스마다 분류기 하나를 학습시킵니다. 각 분류기에서 해당 클래스를 다른 모든 클래스와 대비해 학습시킵니다. 계산 효율이 좋다는 점(분류기가 `n_classes`개만 필요함) 외에도, 해석하기 쉽다는 것이 이 접근법의 장점입니다. 각 클래스가 오직 하나의 분류기로 표현되므로 해당 분류기를 살펴보면 그 클래스에 관한 지식을 얻을 수 있습니다. 가장 널리 사용되는 전략이며 무난한 기본 선택입니다.

다음은 OvR을 사용한 다중 클래스 학습의 예입니다:

```python
>>> from sklearn import datasets
>>> from sklearn.multiclass import OneVsRestClassifier
>>> from sklearn.svm import LinearSVC
>>> X, y = datasets.load_iris(return_X_y=True)
>>> OneVsRestClassifier(LinearSVC(random_state=0)).fit(X, y).predict(X)
array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
       0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
       1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 1, 1, 1,
       1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
       2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2,
       2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2])
```

[`OneVsRestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multiclass.OneVsRestClassifier.html#sklearn.multiclass.OneVsRestClassifier "(sklref에서)")는 다중 레이블 분류도 지원합니다. 이 기능을 사용하려면 분류기에 지시 행렬을 전달하세요. 이 행렬에서 셀 [i, j]는 샘플 i에 레이블 j가 있는지를 나타냅니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_multilabel_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_multilabel_001.png.webp)](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_multilabel.html)

예제

- [Multilabel classification](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_multilabel.html#sphx-glr-auto-examples-miscellaneous-plot-multilabel-py "(sklref에서)")
- [Plot classification probability](https://scikit-learn.org/stable/auto_examples/classification/plot_classification_probability.html#sphx-glr-auto-examples-classification-plot-classification-probability-py "(sklref에서)")
- [Decision Boundaries of Multinomial and One-vs-Rest Logistic Regression](https://scikit-learn.org/stable/auto_examples/linear_model/plot_logistic_multinomial.html#sphx-glr-auto-examples-linear-model-plot-logistic-multinomial-py "(sklref에서)")

### 1.12.1.3. OneVsOneClassifier

[`OneVsOneClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multiclass.OneVsOneClassifier.html#sklearn.multiclass.OneVsOneClassifier "(sklref에서)")는 클래스 쌍마다 분류기 하나를 구성합니다. 예측할 때는 가장 많은 표를 받은 클래스가 선택됩니다. 동점인 경우(두 클래스의 득표수가 같은 경우)에는 내부 이진 분류기가 계산한 쌍별 분류 신뢰도를 합산해 총 분류 신뢰도가 가장 높은 클래스를 선택합니다.

`n_classes * (n_classes - 1) / 2`개의 분류기를 학습시켜야 하므로 이 방법은 O(n_classes^2) 복잡도 때문에 일반적으로 일대다보다 느립니다. 하지만 `n_samples`에 따라 잘 확장되지 않는 커널 알고리즘 같은 알고리즘에는 이 방법이 유리할 수 있습니다. 일대다에서는 전체 데이터셋을 `n_classes`번 사용하는 반면, 이 방법에서는 각 개별 학습 문제가 데이터의 작은 부분 집합만 다루기 때문입니다. 결정 함수는 일대일 분류를 단조 변환한 결과입니다.

다음은 OvO를 사용한 다중 클래스 학습의 예입니다:

```python
>>> from sklearn import datasets
>>> from sklearn.multiclass import OneVsOneClassifier
>>> from sklearn.svm import LinearSVC
>>> X, y = datasets.load_iris(return_X_y=True)
>>> OneVsOneClassifier(LinearSVC(random_state=0)).fit(X, y).predict(X)
array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
       0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
       1, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1,
       1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
       2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
       2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2])
```

참고 문헌

- “Pattern Recognition and Machine Learning. Springer”,
  Christopher M. Bishop, page 183, (First Edition)

### 1.12.1.4. OutputCodeClassifier

오류 정정 출력 코드(Error-Correcting Output Code) 기반 전략은 일대다나 일대일과 상당히 다릅니다. 이 전략에서는 각 클래스가 각 차원이 0 또는 1만 될 수 있는 유클리드 공간에서 표현됩니다. 달리 말하면 각 클래스가 이진 코드(0과 1의 배열)로 표현됩니다. 각 클래스의 위치/코드를 기록하는 행렬을 코드북이라고 합니다. 코드 크기는 앞서 말한 공간의 차원 수입니다. 직관적으로 각 클래스는 가능한 한 고유한 코드로 표현되어야 하며, 좋은 코드북은 분류 정확도를 최적화하도록 설계되어야 합니다. 이 구현에서는 [[3]](#id3)에서 주장하는 대로 단순히 무작위로 생성한 코드북을 사용하지만, 앞으로 더 정교한 방법이 추가될 수 있습니다.

학습할 때는 코드북의 비트마다 이진 분류기 하나를 학습시킵니다. 예측할 때는 분류기를 사용해 새로운 점을 클래스 공간에 투영하고, 그 점에 가장 가까운 클래스를 선택합니다.

[`OutputCodeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multiclass.OutputCodeClassifier.html#sklearn.multiclass.OutputCodeClassifier "(sklref에서)")에서는 `code_size` 어트리뷰트로 사용할 분류기의 수를 제어할 수 있습니다. 이 값은 전체 클래스 수에 대한 비율입니다.

0과 1 사이의 수를 지정하면 일대다보다 적은 분류기가 필요합니다. 이론적으로는 `log2(n_classes) / n_classes`이면 각 클래스를 모호하지 않게 표현하기에 충분합니다. 하지만 `log2(n_classes)`가 `n_classes`보다 훨씬 작으므로 실제로는 좋은 정확도를 얻지 못할 수 있습니다.

1보다 큰 수를 지정하면 일대다보다 많은 분류기가 필요합니다. 이 경우 이론적으로 일부 분류기가 다른 분류기의 실수를 정정하며, 그래서 “오류 정정”이라는 이름이 붙었습니다. 하지만 실제로는 분류기의 실수가 보통 서로 상관되어 있으므로 그렇게 되지 않을 수 있습니다. 오류 정정 출력 코드는 배깅과 비슷한 효과를 냅니다.

다음은 출력 코드를 사용한 다중 클래스 학습의 예입니다:

```python
>>> from sklearn import datasets
>>> from sklearn.multiclass import OutputCodeClassifier
>>> from sklearn.svm import LinearSVC
>>> X, y = datasets.load_iris(return_X_y=True)
>>> clf = OutputCodeClassifier(LinearSVC(random_state=0), code_size=2, random_state=0)
>>> clf.fit(X, y).predict(X)
array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
       0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
       0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1,
       1, 2, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1,
       1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
       2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 1, 2, 2, 2,
       2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2])
```

참고 문헌

- “Solving multiclass learning problems via error-correcting output codes”,
  Dietterich T., Bakiri G., Journal of Artificial Intelligence Research 2, 1995.

[[3](#id2)]

“The error coding method and PICTs”, James G., Hastie T.,
Journal of Computational and Graphical statistics 7, 1998.

- “The Elements of Statistical Learning”,
  Hastie T., Tibshirani R., Friedman J., page 606 (second-edition), 2008.

## 1.12.2. 다중 레이블 분류

**다중 레이블 분류**(**다중 출력** **분류**와 밀접하게 관련됨)는 `n_classes`개의 가능한 클래스에서 고른 `m`개의 레이블을 각 샘플에 붙이는 분류 작업이며, `m`은 0부터 `n_classes`까지의 값(양 끝 포함)이 될 수 있습니다. 이는 상호 배타적이지 않은 샘플의 속성을 예측하는 것으로 생각할 수 있습니다. 형식적으로는 모든 샘플에 대해 각 클래스에 이진 출력이 할당됩니다. 양성 클래스는 1로, 음성 클래스는 0 또는 -1로 표시합니다. 따라서 예를 들어 [`MultiOutputClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.MultiOutputClassifier.html#sklearn.multioutput.MultiOutputClassifier "(sklref에서)")로 `n_classes`개의 이진 분류 작업을 실행하는 것과 비슷합니다. 이 접근법은 각 레이블을 독립적으로 다루는 반면, 다중 레이블 분류기는 여러 클래스를 동시에 다루면서 클래스 사이의 상관된 동작을 고려할 *수도 있습니다*.

예를 들어 텍스트 문서나 동영상과 관련된 주제를 예측하는 경우입니다. 문서나 동영상은 ‘religion’, ‘politics’, ‘finance’, ‘education’ 가운데 하나에 관한 것일 수도 있고, 여러 주제 클래스나 모든 주제 클래스에 관한 것일 수도 있습니다.

### 1.12.2.1. 타깃 형식

[다중 레이블](../glossary.md#term-multilabel) `y`의 유효한 표현은 형상이 `(n_samples, n_classes)`인 밀집 또는 희소 [이진](../glossary.md#term-binary) 행렬입니다. 각 열은 클래스 하나를 나타냅니다. 각 행의 `1`은 샘플에 레이블로 붙은 양성 클래스를 나타냅니다. 샘플 3개에 대한 밀집 행렬 `y`의 예는 다음과 같습니다.

```python
>>> y = np.array([[1, 0, 0, 1], [0, 0, 1, 1], [0, 0, 0, 0]])
>>> print(y)
[[1 0 0 1]
 [0 0 1 1]
 [0 0 0 0]]
```

밀집 이진 행렬은 [`MultiLabelBinarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MultiLabelBinarizer.html#sklearn.preprocessing.MultiLabelBinarizer "(sklref에서)")를 사용해 만들 수도 있습니다. 자세한 내용은 [예측 타깃(y) 변환하기](preprocessing_targets.md#preprocessing-targets)를 참고하세요.

같은 `y`를 희소 행렬 형태로 나타낸 예는 다음과 같습니다.

```python
>>> y_sparse = sparse.csr_array(y)
>>> print(y_sparse)
<Compressed Sparse Row sparse array of dtype 'int64'
  with 4 stored elements and shape (3, 4)>
  Coords Values
  (0, 0) 1
  (0, 3) 1
  (1, 2) 1
  (1, 3) 1
```

### 1.12.2.2. MultiOutputClassifier

[`MultiOutputClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.MultiOutputClassifier.html#sklearn.multioutput.MultiOutputClassifier "(sklref에서)")를 사용하면 어떤 분류기에든 다중 레이블 분류 지원을 추가할 수 있습니다. 이 전략은 타깃마다 분류기 하나를 학습시킵니다. 이렇게 하면 여러 타깃 변수를 분류할 수 있습니다. 이 클래스의 목적은, 단일 X 예측 변수 행렬로 훈련해 일련의 응답(y1,y2,y3…,yn)을 예측하는 일련의 타깃 함수(f1,f2,f3…,fn)를 추정할 수 있도록 추정기를 확장하는 것입니다.

[`MultiOutputClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.MultiOutputClassifier.html#sklearn.multioutput.MultiOutputClassifier "(sklref에서)")의 사용 예는 [다중 클래스-다중 출력 분류](#multiclass-multioutput-classification) 절에서 찾을 수 있습니다. 이는 다중 레이블 분류를 이진 출력 대신 다중 클래스 출력으로 일반화한 것이기 때문입니다.

### 1.12.2.3. ClassifierChain

분류기 체인([`ClassifierChain`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.ClassifierChain.html#sklearn.multioutput.ClassifierChain "(sklref에서)") 참고)은 여러 이진 분류기를 타깃 사이의 상관관계를 활용할 수 있는 단일 다중 레이블 모델로 결합하는 방법입니다.

클래스가 N개인 다중 레이블 분류 문제에서 N개의 이진 분류기에 0부터 N-1까지의 정수를 할당합니다. 이 정수는 체인 안에서 모델의 순서를 정의합니다. 그런 다음 각 분류기를 사용 가능한 훈련 데이터와, 더 낮은 번호가 할당된 모델의 클래스에 대한 참 레이블을 더한 것에 학습시킵니다.

예측할 때는 참 레이블을 사용할 수 없습니다. 대신 각 모델의 예측을 체인의 다음 모델들에 전달해 특성으로 사용하게 합니다.

체인의 순서는 분명히 중요합니다. 체인의 첫 번째 모델에는 다른 레이블에 관한 정보가 없는 반면, 체인의 마지막 모델에는 다른 모든 레이블의 존재 여부를 나타내는 특성이 있습니다. 일반적으로 체인에서 모델의 최적 순서를 알 수 없으므로, 보통 순서를 무작위로 정한 체인을 많이 학습시키고 그 예측을 함께 평균합니다.

참고 문헌

- Jesse Read, Bernhard Pfahringer, Geoff Holmes, Eibe Frank,
  “Classifier Chains for Multi-label Classification”, 2009.

## 1.12.3. 다중 클래스-다중 출력 분류

**다중 클래스-다중 출력 분류**(**다중 작업 분류**라고도 함)는 각 샘플에 **이진이 아닌** 속성의 집합을 레이블로 붙이는 분류 작업입니다. 속성의 수와 속성별 클래스의 수가 모두 2보다 큽니다. 따라서 추정기 하나가 여러 결합 분류 작업을 처리합니다. 이는 이진 속성만 고려하는 다중 *레이블* 분류 작업을 일반화한 것이며, 속성 하나만 고려하는 다중 *클래스* 분류 작업을 일반화한 것이기도 합니다.

예를 들어 과일 이미지 집합에서 “과일 종류”와 “색” 속성을 분류하는 경우입니다. “과일 종류” 속성의 가능한 클래스는 “apple”, “pear”, “orange”입니다. “색” 속성의 가능한 클래스는 “green”, “red”, “yellow”, “orange”입니다. 각 샘플은 과일 이미지 하나이고, 두 속성 모두에 대해 레이블이 출력되며, 각 레이블은 해당 속성의 가능한 클래스 중 하나입니다.

다중 클래스-다중 출력(다중 작업 분류라고도 함) 작업을 처리하는 모든 분류기는 특수한 경우로서 다중 레이블 분류 작업도 지원합니다. 다중 작업 분류는 모델 정식화가 다른 다중 출력 분류 작업과 비슷합니다. 자세한 내용은 관련 추정기의 문서를 참고하세요.

다음은 다중 클래스-다중 출력 분류의 예입니다.

```python
>>> from sklearn.datasets import make_classification
>>> from sklearn.multioutput import MultiOutputClassifier
>>> from sklearn.ensemble import RandomForestClassifier
>>> from sklearn.utils import shuffle
>>> import numpy as np
>>> X, y1 = make_classification(n_samples=10, n_features=100,
...                             n_informative=30, n_classes=3,
...                             random_state=1)
>>> y2 = shuffle(y1, random_state=1)
>>> y3 = shuffle(y1, random_state=2)
>>> Y = np.vstack((y1, y2, y3)).T
>>> n_samples, n_features = X.shape # 10,100
>>> n_outputs = Y.shape[1] # 3
>>> n_classes = 3
>>> forest = RandomForestClassifier(random_state=1)
>>> multi_target_forest = MultiOutputClassifier(forest, n_jobs=2)
>>> multi_target_forest.fit(X, Y).predict(X)
array([[2, 2, 0],
       [1, 2, 1],
       [2, 1, 0],
       [0, 0, 2],
       [0, 2, 1],
       [0, 0, 2],
       [1, 1, 0],
       [1, 1, 1],
       [0, 0, 2],
       [2, 0, 0]])
```

경고

현재 [`sklearn.metrics`](https://scikit-learn.org/stable/api/sklearn.metrics.html#module-sklearn.metrics "(sklref에서)")에는 다중 클래스-다중 출력 분류 작업을 지원하는 지표가 없습니다.

### 1.12.3.1. 타깃 형식

[다중 출력](../glossary.md#term-multioutput) `y`의 유효한 표현은 클래스 레이블을 담은 형상 `(n_samples, n_classes)`의 밀집 행렬입니다. 1차원 [다중 클래스](../glossary.md#term-multiclass) 변수를 열 방향으로 이어 붙인 것입니다. 샘플 3개에 대한 `y`의 예는 다음과 같습니다.

```python
>>> y = np.array([['apple', 'green'], ['orange', 'orange'], ['pear', 'green']])
>>> print(y)
[['apple' 'green']
 ['orange' 'orange']
 ['pear' 'green']]
```

## 1.12.4. 다중 출력 회귀

**다중 출력 회귀**는 각 샘플에 대해 여러 수치 속성을 예측합니다. 각 속성은 수치 변수이며 샘플마다 예측할 속성의 수는 2 이상입니다. 다중 출력 회귀를 지원하는 일부 추정기는 단순히 추정기 `n_output`개를 실행하는 것보다 빠릅니다.

예를 들어 특정 장소에서 얻은 데이터를 사용해 풍속과 풍향(도 단위)을 모두 예측하는 경우입니다. 각 샘플은 한 장소에서 얻은 데이터이고, 샘플마다 풍속과 풍향이 모두 출력됩니다.

다음 회귀기는 기본적으로 다중 출력 회귀를 지원합니다.

- [`cross_decomposition.CCA`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.CCA.html#sklearn.cross_decomposition.CCA "(sklref에서)")
- [`tree.DecisionTreeRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeRegressor.html#sklearn.tree.DecisionTreeRegressor "(sklref에서)")
- [`dummy.DummyRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.dummy.DummyRegressor.html#sklearn.dummy.DummyRegressor "(sklref에서)")
- [`linear_model.ElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNet.html#sklearn.linear_model.ElasticNet "(sklref에서)")
- [`tree.ExtraTreeRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.tree.ExtraTreeRegressor.html#sklearn.tree.ExtraTreeRegressor "(sklref에서)")
- [`ensemble.ExtraTreesRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.ExtraTreesRegressor.html#sklearn.ensemble.ExtraTreesRegressor "(sklref에서)")
- [`gaussian_process.GaussianProcessRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessRegressor.html#sklearn.gaussian_process.GaussianProcessRegressor "(sklref에서)")
- [`neighbors.KNeighborsRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsRegressor.html#sklearn.neighbors.KNeighborsRegressor "(sklref에서)")
- [`kernel_ridge.KernelRidge`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_ridge.KernelRidge.html#sklearn.kernel_ridge.KernelRidge "(sklref에서)")
- [`linear_model.Lars`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lars.html#sklearn.linear_model.Lars "(sklref에서)")
- [`linear_model.Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)")
- [`linear_model.LassoLars`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLars.html#sklearn.linear_model.LassoLars "(sklref에서)")
- [`linear_model.LinearRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html#sklearn.linear_model.LinearRegression "(sklref에서)")
- [`multioutput.MultiOutputRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.MultiOutputRegressor.html#sklearn.multioutput.MultiOutputRegressor "(sklref에서)")
- [`linear_model.MultiTaskElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskElasticNet.html#sklearn.linear_model.MultiTaskElasticNet "(sklref에서)")
- [`linear_model.MultiTaskElasticNetCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskElasticNetCV.html#sklearn.linear_model.MultiTaskElasticNetCV "(sklref에서)")
- [`linear_model.MultiTaskLasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskLasso.html#sklearn.linear_model.MultiTaskLasso "(sklref에서)")
- [`linear_model.MultiTaskLassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskLassoCV.html#sklearn.linear_model.MultiTaskLassoCV "(sklref에서)")
- [`linear_model.OrthogonalMatchingPursuit`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.OrthogonalMatchingPursuit.html#sklearn.linear_model.OrthogonalMatchingPursuit "(sklref에서)")
- [`cross_decomposition.PLSCanonical`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSCanonical.html#sklearn.cross_decomposition.PLSCanonical "(sklref에서)")
- [`cross_decomposition.PLSRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.cross_decomposition.PLSRegression.html#sklearn.cross_decomposition.PLSRegression "(sklref에서)")
- [`linear_model.RANSACRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RANSACRegressor.html#sklearn.linear_model.RANSACRegressor "(sklref에서)")
- [`neighbors.RadiusNeighborsRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.RadiusNeighborsRegressor.html#sklearn.neighbors.RadiusNeighborsRegressor "(sklref에서)")
- [`ensemble.RandomForestRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.RandomForestRegressor.html#sklearn.ensemble.RandomForestRegressor "(sklref에서)")
- [`multioutput.RegressorChain`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.RegressorChain.html#sklearn.multioutput.RegressorChain "(sklref에서)")
- [`linear_model.Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")
- [`linear_model.RidgeCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeCV.html#sklearn.linear_model.RidgeCV "(sklref에서)")
- [`compose.TransformedTargetRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.TransformedTargetRegressor.html#sklearn.compose.TransformedTargetRegressor "(sklref에서)")

### 1.12.4.1. 타깃 형식

[다중 출력](../glossary.md#term-multioutput) `y`의 유효한 표현은 부동 소수점 수를 담은 형상 `(n_samples, n_output)`의 밀집 행렬입니다. [연속](../glossary.md#term-continuous) 변수를 열 방향으로 이어 붙인 것입니다. 샘플 3개에 대한 `y`의 예는 다음과 같습니다.

```python
>>> y = np.array([[31.4, 94], [40.5, 109], [25.0, 30]])
>>> print(y)
[[ 31.4  94. ]
 [ 40.5 109. ]
 [ 25.   30. ]]
```

### 1.12.4.2. MultiOutputRegressor

[`MultiOutputRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.MultiOutputRegressor.html#sklearn.multioutput.MultiOutputRegressor "(sklref에서)")를 사용하면 어떤 회귀기에든 다중 출력 회귀 지원을 추가할 수 있습니다. 이 전략은 타깃마다 회귀기 하나를 학습시킵니다. 각 타깃이 정확히 하나의 회귀기로 표현되므로 해당 회귀기를 살펴보면 그 타깃에 관한 지식을 얻을 수 있습니다. [`MultiOutputRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.MultiOutputRegressor.html#sklearn.multioutput.MultiOutputRegressor "(sklref에서)")는 타깃마다 회귀기 하나를 학습시키므로 타깃 사이의 상관관계를 활용할 수 없습니다.

다음은 다중 출력 회귀의 예입니다.

```python
>>> from sklearn.datasets import make_regression
>>> from sklearn.multioutput import MultiOutputRegressor
>>> from sklearn.ensemble import GradientBoostingRegressor
>>> X, y = make_regression(n_samples=10, n_targets=3, random_state=1)
>>> MultiOutputRegressor(GradientBoostingRegressor(random_state=0)).fit(X, y).predict(X)
array([[-154.75474165, -147.03498585,  -50.03812219],
       [   7.12165031,    5.12914884,  -81.46081961],
       [-187.8948621 , -100.44373091,   13.88978285],
       [-141.62745778,   95.02891072, -191.48204257],
       [  97.03260883,  165.34867495,  139.52003279],
       [ 123.92529176,   21.25719016,   -7.84253   ],
       [-122.25193977,  -85.16443186, -107.12274212],
       [ -30.170388  ,  -94.80956739,   12.16979946],
       [ 140.72667194,  176.50941682,  -17.50447799],
       [ 149.37967282,  -81.15699552,   -5.72850319]])
```

### 1.12.4.3. RegressorChain

회귀기 체인([`RegressorChain`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.RegressorChain.html#sklearn.multioutput.RegressorChain "(sklref에서)") 참고)은 [`ClassifierChain`](https://scikit-learn.org/stable/modules/generated/sklearn.multioutput.ClassifierChain.html#sklearn.multioutput.ClassifierChain "(sklref에서)")과 유사하게, 여러 회귀를 타깃 사이의 상관관계를 활용할 수 있는 단일 다중 타깃 모델로 결합하는 방법입니다.
