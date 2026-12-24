<!-- 원문: https://scikit-learn.org/stable/modules/svm.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.4. 서포트 벡터 머신

**서포트 벡터 머신(SVM)**은 [분류](#svm-classification), [회귀](#svm-regression), [이상치 탐지](#svm-outlier-detection)에 사용되는 지도 학습 방법의 집합입니다.

서포트 벡터 머신의 장점은 다음과 같습니다.

- 고차원 공간에서 효과적입니다.
- 차원 수가 샘플 수보다 많은 경우에도 여전히 효과적입니다.
- 결정 함수에서 훈련 포인트의 부분 집합(서포트 벡터라고 함)을 사용하므로 메모리 효율도 좋습니다.
- 다재다능합니다. 결정 함수에 여러 [커널 함수](#svm-kernels)를 지정할 수 있습니다. 일반적인 커널이 제공되지만 사용자 정의 커널을 지정할 수도 있습니다.

서포트 벡터 머신의 단점은 다음과 같습니다.

- 특성 수가 샘플 수보다 훨씬 많으면 [커널 함수](#svm-kernels)를 선택할 때 과대적합을 피해야 하며, 규제 항이 매우 중요합니다.
- SVM은 확률 추정값을 직접 제공하지 않으며, 비용이 큰 5겹 교차 검증을 사용해 계산합니다(아래 [점수와 확률](#scores-probabilities) 참고).

scikit-learn의 서포트 벡터 머신은 밀집(`numpy.ndarray`와 `numpy.asarray`로 변환할 수 있는 것) 샘플 벡터와 희소(모든 `scipy.sparse`) 샘플 벡터를 모두 입력으로 지원합니다. 하지만 희소 데이터에 대해 SVM으로 예측하려면 그런 데이터로 학습시켰어야 합니다. 성능을 최적으로 하려면 `dtype=float64`인 C 순서의 `numpy.ndarray`(밀집) 또는 `scipy.sparse.csr_matrix`(희소)를 사용하세요.

## 1.4.1. 분류

[`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)"), [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)"), [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")는 데이터셋에서 이진 분류와 다중 클래스 분류를 수행할 수 있는 클래스입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_iris_svc_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_iris_svc_001.png.webp)](https://scikit-learn.org/stable/auto_examples/svm/plot_iris_svc.html)

[`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")와 [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")는 비슷한 방법이지만 받아들이는 매개변수 집합이 약간 다르고 수학적 정식화도 다릅니다([수학적 정식화](#svm-mathematical-formulation) 절 참고). 반면 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")는 선형 커널의 경우에 대한 서포트 벡터 분류의 또 다른 (더 빠른) 구현입니다. `support_`처럼 [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")와 [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")에 있는 일부 어트리뷰트도 없습니다. [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")는 `squared_hinge` 손실을 사용하며, `liblinear`에서의 구현 때문에 절편을 고려하는 경우 절편도 규제합니다. 하지만 절편 항이 다른 특성과 다른 규제 동작을 갖게 해 주는 `intercept_scaling` 매개변수를 신중하게 미세 조정하면 이 효과를 줄일 수 있습니다. 따라서 분류 결과와 점수가 다른 두 분류기와 다를 수 있습니다.

다른 분류기와 마찬가지로 [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)"), [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)"), [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")는 두 배열을 입력으로 받습니다. 훈련 샘플을 담은 형상 `(n_samples, n_features)`의 배열 `X`와 형상 `(n_samples)`의 클래스 레이블(문자열 또는 정수) 배열 `y`입니다:

```python
>>> from sklearn import svm
>>> X = [[0, 0], [1, 1]]
>>> y = [0, 1]
>>> clf = svm.SVC()
>>> clf.fit(X, y)
SVC()
```

학습이 끝나면 모델을 사용해 새로운 값을 예측할 수 있습니다:

```python
>>> clf.predict([[2., 2.]])
array([1])
```

SVM의 결정 함수([수학적 정식화](#svm-mathematical-formulation)에 자세히 설명)는 서포트 벡터라고 하는 훈련 데이터의 일부 부분 집합에 의존합니다. 이 서포트 벡터의 일부 성질은 `support_vectors_`, `support_`, `n_support_` 어트리뷰트에서 찾을 수 있습니다:

```python
>>> # get support vectors
>>> clf.support_vectors_
array([[0., 0.],
       [1., 1.]])
>>> # get indices of support vectors
>>> clf.support_
array([0, 1]...)
>>> # get number of support vectors for each class
>>> clf.n_support_
array([1, 1]...)
```

예제

- [SVM: Maximum margin separating hyperplane](https://scikit-learn.org/stable/auto_examples/svm/plot_separating_hyperplane.html#sphx-glr-auto-examples-svm-plot-separating-hyperplane-py "(sklref에서)")
- [SVM-Anova: SVM with univariate feature selection](https://scikit-learn.org/stable/auto_examples/svm/plot_svm_anova.html#sphx-glr-auto-examples-svm-plot-svm-anova-py "(sklref에서)")
- [Plot classification probability](https://scikit-learn.org/stable/auto_examples/classification/plot_classification_probability.html#sphx-glr-auto-examples-classification-plot-classification-probability-py "(sklref에서)")

### 1.4.1.1. 다중 클래스 분류

[`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")와 [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")는 다중 클래스 분류에 “일대일(one-versus-one, ovo)” 접근법을 구현하며, 각각 두 클래스의 데이터로 훈련한 `n_classes * (n_classes - 1) / 2`개의 분류기를 만듭니다. 내부적으로 솔버는 모델을 훈련할 때 항상 이 “ovo” 전략을 사용합니다. 하지만 기본적으로 `decision_function_shape` 매개변수는 `"ovr"`(“일대다”)로 설정되어 있어, “ovo” 결정 함수를 형상이 `(n_samples, n_classes)`인 “ovr” 결정 함수로 단조 변환해 다른 분류기와 일관된 인터페이스를 제공합니다.

```python
>>> X = [[0], [1], [2], [3]]
>>> Y = [0, 1, 2, 3]
>>> clf = svm.SVC(decision_function_shape='ovo')
>>> clf.fit(X, Y)
SVC(decision_function_shape='ovo')
>>> dec = clf.decision_function([[1]])
>>> dec.shape[1] # 6 classes: 4*3/2 = 6
6
>>> clf.decision_function_shape = "ovr"
>>> dec = clf.decision_function([[1]])
>>> dec.shape[1] # 4 classes
4
```

반면 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")는 “일대다(one-vs-rest, ovr)” 다중 클래스 전략을 구현하므로 `n_classes`개의 모델을 훈련합니다.

```python
>>> lin_clf = svm.LinearSVC()
>>> lin_clf.fit(X, Y)
LinearSVC()
>>> dec = lin_clf.decision_function([[1]])
>>> dec.shape[1]
4
```

결정 함수에 대한 완전한 설명은 [수학적 정식화](#svm-mathematical-formulation)를 참고하세요.

다중 클래스 전략에 관한 세부 사항

[`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")는 `multi_class='crammer_singer'` 옵션을 사용하면 다른 다중 클래스 전략, 즉 Crammer와 Singer가 정식화한 이른바 다중 클래스 SVM [[16]](#id18)도 구현합니다. 실제로는 일대다 분류를 보통 선호하는데, 결과는 대체로 비슷하지만 실행 시간이 훨씬 짧기 때문입니다.

“일대다” [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")의 경우 `coef_` 어트리뷰트와 `intercept_` 어트리뷰트의 형상은 각각 `(n_classes, n_features)`와 `(n_classes,)`입니다. 계수의 각 행은 `n_classes`개의 “일대다” 분류기 가운데 하나에 해당하며, 절편도 비슷하게 “일” 클래스의 순서를 따릅니다.

“일대일” [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")와 [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")의 경우 어트리뷰트의 배치가 조금 더 복잡합니다. 선형 커널의 경우 `coef_` 어트리뷰트와 `intercept_` 어트리뷰트의 형상은 각각 `(n_classes * (n_classes - 1) / 2, n_features)`와 `(n_classes * (n_classes - 1) / 2)`입니다. 이는 위에서 설명한 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")의 배치와 비슷하며, 이제 각 행이 이진 분류기 하나에 해당합니다. 클래스 0부터 n까지의 순서는 “0 대 1”, “0 대 2”, … “0 대 n”, “1 대 2”, “1 대 3”, “1 대 n”, … “n-1 대 n”입니다.

`dual_coef_`의 형상은 `(n_classes-1, n_SV)`이며 배치를 이해하기가 다소 어렵습니다. 열은 `n_classes * (n_classes - 1) / 2`개의 “일대일” 분류기 중 하나라도 관여하는 서포트 벡터에 해당합니다. 각 서포트 벡터 `v`는 `v`의 클래스를 다른 클래스와 비교하는 `n_classes - 1`개의 분류기 각각에서 쌍대 계수를 가집니다. 이 쌍대 계수 가운데 일부는 0일 수 있지만 전부 0일 수는 없습니다. 각 열의 `n_classes - 1`개 항목이 이 쌍대 계수이며, 상대 클래스 순으로 정렬됩니다.

예를 들면 더 분명해질 것입니다. 클래스가 세 개인 문제에서 클래스 0에는 서포트 벡터 세 개 \(v^{0}_0, v^{1}_0, v^{2}_0\)이 있고, 클래스 1과 2에는 각각 서포트 벡터 두 개 \(v^{0}_1, v^{1}_1\)과 \(v^{0}_2, v^{1}_2\)가 있다고 합시다. 각 서포트 벡터 \(v^{j}_i\)에는 쌍대 계수가 두 개 있습니다. 클래스 \(i\)와 \(k\) 사이의 분류기에서 서포트 벡터 \(v^{j}_i\)의 계수를 \(\alpha^{j}_{i,k}\)라고 합시다. 그러면 `dual_coef_`는 다음과 같습니다.

|  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
| \(\alpha^{0}_{0,1}\) | \(\alpha^{1}_{0,1}\) | \(\alpha^{2}_{0,1}\) | \(\alpha^{0}_{1,0}\) | \(\alpha^{1}_{1,0}\) | \(\alpha^{0}_{2,0}\) | \(\alpha^{1}_{2,0}\) |
| \(\alpha^{0}_{0,2}\) | \(\alpha^{1}_{0,2}\) | \(\alpha^{2}_{0,2}\) | \(\alpha^{0}_{1,2}\) | \(\alpha^{1}_{1,2}\) | \(\alpha^{0}_{2,1}\) | \(\alpha^{1}_{2,1}\) |
| 클래스 0의 SV 계수 | | | 클래스 1의 SV 계수 | | 클래스 2의 SV 계수 | |

예제

- [Plot different SVM classifiers in the iris dataset](https://scikit-learn.org/stable/auto_examples/svm/plot_iris_svc.html#sphx-glr-auto-examples-svm-plot-iris-svc-py "(sklref에서)")

### 1.4.1.2. 점수와 확률

[`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")와 [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")의 `decision_function` 메서드는 각 샘플에 대한 클래스별 점수(이진 분류의 경우 샘플당 단일 점수)를 제공합니다. 생성자 옵션 `probability`를 `True`로 설정하면 (`predict_proba` 메서드와 `predict_log_proba` 메서드에서) 클래스 소속 확률 추정이 활성화됩니다. 이진 분류의 경우 확률은 플랫 스케일링 [[9]](#id11), 즉 훈련 데이터에 대한 추가 교차 검증으로 적합한 SVM 점수에 대한 로지스틱 회귀를 사용해 보정됩니다. 다중 클래스의 경우 이를 [[10]](#id12)에 따라 확장합니다.

참고

같은 확률 보정 절차를 [`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)")를 통해 모든 추정기에 사용할 수 있습니다([확률 보정](calibration.md#calibration) 참고). [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")와 [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")의 경우 이 절차가 내부에서 사용하는 [libsvm](https://www.csie.ntu.edu.tw/~cjlin/libsvm/)에 내장되어 있으므로 scikit-learn의 [`CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)")에 의존하지 않습니다.

플랫 스케일링에 포함된 교차 검증은 큰 데이터셋에서 비용이 큰 연산입니다. 게다가 확률 추정값이 점수와 일치하지 않을 수 있습니다.

- 점수의 “argmax”가 확률의 argmax가 아닐 수 있습니다
- 이진 분류에서는 `predict_proba`의 출력이 0.5보다 작더라도 `predict`가 샘플에 양성 클래스 레이블을 붙일 수 있고, 마찬가지로 `predict_proba`의 출력이 0.5보다 크더라도 음성 레이블을 붙일 수 있습니다.

플랫의 방법에는 이론적인 문제가 있는 것으로도 알려져 있습니다. 신뢰도 점수가 필요하지만 확률일 필요는 없다면 `probability=False`로 설정하고 `predict_proba` 대신 `decision_function`을 사용하는 것이 좋습니다.

`decision_function_shape='ovr'`이고 `n_classes > 2`일 때 `decision_function`과 달리 `predict` 메서드는 기본적으로 동점을 해소하려고 하지 않습니다. `break_ties=True`로 설정하면 `predict`의 출력이 `np.argmax(clf.decision_function(...), axis=1)`과 같아지고, 그렇지 않으면 동점인 클래스 가운데 항상 첫 번째 클래스가 반환됩니다. 다만 계산 비용이 든다는 점을 염두에 두세요. 동점 해소의 예는 [SVM Tie Breaking Example](https://scikit-learn.org/stable/auto_examples/svm/plot_svm_tie_breaking.html#sphx-glr-auto-examples-svm-plot-svm-tie-breaking-py "(sklref에서)")를 참고하세요.

### 1.4.1.3. 불균형 문제

특정 클래스나 특정 개별 샘플에 더 큰 중요도를 주고 싶은 문제에서는 `class_weight` 매개변수와 `sample_weight` 매개변수를 사용할 수 있습니다.

[`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")([`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")는 아님)는 `fit` 메서드에서 `class_weight` 매개변수를 구현합니다. 이는 `{class_label : value}` 형태의 딕셔너리이며, value는 클래스 `class_label`의 매개변수 `C`를 `C * value`로 설정하는 0보다 큰 부동 소수점 수입니다. 아래 그림은 가중치 보정이 있을 때와 없을 때 불균형 문제의 결정 경계를 보여 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_separating_hyperplane_unbalanced_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_separating_hyperplane_unbalanced_001.png.webp)](https://scikit-learn.org/stable/auto_examples/svm/plot_separating_hyperplane_unbalanced.html)

[`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)"), [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)"), [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)"), [`NuSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVR.html#sklearn.svm.NuSVR "(sklref에서)"), [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)"), [`LinearSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVR.html#sklearn.svm.LinearSVR "(sklref에서)"), [`OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)")은 `fit` 메서드에서 `sample_weight` 매개변수를 통해 개별 샘플의 가중치도 구현합니다. `class_weight`와 비슷하게 i번째 예제의 매개변수 `C`를 `C * sample_weight[i]`로 설정하며, 이는 분류기가 이 샘플들을 맞히도록 유도합니다. 아래 그림은 샘플 가중치가 결정 경계에 미치는 효과를 보여 줍니다. 원의 크기는 샘플 가중치에 비례합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_weighted_samples_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_weighted_samples_001.png.webp)](https://scikit-learn.org/stable/auto_examples/svm/plot_weighted_samples.html)

예제

- [SVM: Separating hyperplane for unbalanced classes](https://scikit-learn.org/stable/auto_examples/svm/plot_separating_hyperplane_unbalanced.html#sphx-glr-auto-examples-svm-plot-separating-hyperplane-unbalanced-py "(sklref에서)")
- [SVM: Weighted samples](https://scikit-learn.org/stable/auto_examples/svm/plot_weighted_samples.html#sphx-glr-auto-examples-svm-plot-weighted-samples-py "(sklref에서)")

## 1.4.2. 회귀

서포트 벡터 분류 방법은 회귀 문제를 풀도록 확장할 수 있습니다. 이 방법을 서포트 벡터 회귀라고 합니다.

(위에서 설명한) 서포트 벡터 분류가 만드는 모델은 훈련 데이터의 부분 집합에만 의존합니다. 모델을 만드는 비용 함수가 마진 너머에 있는 훈련 포인트를 고려하지 않기 때문입니다. 마찬가지로 서포트 벡터 회귀가 만드는 모델도 훈련 데이터의 부분 집합에만 의존합니다. 비용 함수가 예측이 타깃에 가까운 샘플을 무시하기 때문입니다.

서포트 벡터 회귀에는 서로 다른 세 가지 구현 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)"), [`NuSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVR.html#sklearn.svm.NuSVR "(sklref에서)"), [`LinearSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVR.html#sklearn.svm.LinearSVR "(sklref에서)")이 있습니다. [`LinearSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVR.html#sklearn.svm.LinearSVR "(sklref에서)")은 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")보다 빠른 구현을 제공하지만 선형 커널만 고려하고, [`NuSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVR.html#sklearn.svm.NuSVR "(sklref에서)")은 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")이나 [`LinearSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVR.html#sklearn.svm.LinearSVR "(sklref에서)")과 약간 다른 정식화를 구현합니다. `liblinear`에서의 구현 때문에 [`LinearSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVR.html#sklearn.svm.LinearSVR "(sklref에서)")은 절편을 고려하는 경우 절편도 규제합니다. 하지만 절편 항이 다른 특성과 다른 규제 동작을 갖게 해 주는 `intercept_scaling` 매개변수를 신중하게 미세 조정하면 이 효과를 줄일 수 있습니다. 따라서 분류 결과와 점수가 다른 두 분류기와 다를 수 있습니다. 자세한 내용은 [구현 세부 사항](#svm-implementation-details)을 참고하세요.

분류 클래스와 마찬가지로 fit 메서드는 벡터 X, y를 인수로 받습니다. 다만 이 경우 y는 정숫값이 아니라 부동 소수점 값이어야 합니다:

```python
>>> from sklearn import svm
>>> X = [[0, 0], [2, 2]]
>>> y = [0.5, 2.5]
>>> regr = svm.SVR()
>>> regr.fit(X, y)
SVR()
>>> regr.predict([[1, 1]])
array([1.5])
```

예제

- [Support Vector Regression (SVR) using linear and non-linear kernels](https://scikit-learn.org/stable/auto_examples/svm/plot_svm_regression.html#sphx-glr-auto-examples-svm-plot-svm-regression-py "(sklref에서)")

## 1.4.3. 밀도 추정, 새로운 것(novelty) 탐지

[`OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)") 클래스는 이상치 탐지에 사용되는 One-Class SVM을 구현합니다.

OneClassSVM의 설명과 사용법은 [새로운 것(novelty) 탐지와 이상치 탐지](outlier_detection.md#outlier-detection)를 참고하세요.

## 1.4.4. 복잡도

서포트 벡터 머신은 강력한 도구이지만 훈련 벡터 수가 늘어나면 계산과 저장 요구 사항이 빠르게 증가합니다. SVM의 핵심은 서포트 벡터를 나머지 훈련 데이터와 분리하는 이차 계획법 문제(QP)입니다. [libsvm](https://www.csie.ntu.edu.tw/~cjlin/libsvm/) 기반 구현이 사용하는 QP 솔버는 실제로 [libsvm](https://www.csie.ntu.edu.tw/~cjlin/libsvm/) 캐시를 얼마나 효율적으로 사용하는지(데이터셋에 따라 다름)에 따라 \(O(n_{features} \times n_{samples}^2)\)에서 \(O(n_{features} \times n_{samples}^3)\) 사이로 증가합니다. 데이터가 매우 희소하면 \(n_{features}\)를 샘플 벡터에서 0이 아닌 특성의 평균 개수로 바꿔야 합니다.

선형인 경우 [liblinear](https://www.csie.ntu.edu.tw/~cjlin/liblinear/) 구현이 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")에서 사용하는 알고리즘은 대응하는 [libsvm](https://www.csie.ntu.edu.tw/~cjlin/libsvm/) 기반 [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")보다 훨씬 효율적이며, 수백만 개의 샘플이나 특성에 대해 거의 선형으로 확장할 수 있습니다.

## 1.4.5. 실용적인 사용 팁

- **데이터 복사 피하기**: [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)"), [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)"), [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)"), [`NuSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVR.html#sklearn.svm.NuSVR "(sklref에서)")의 경우 특정 메서드에 전달된 데이터가 C 순서로 연속적이고 배정밀도가 아니면, 기반이 되는 C 구현을 호출하기 전에 복사됩니다. 주어진 numpy 배열이 C 연속인지는 `flags` 어트리뷰트를 살펴보면 확인할 수 있습니다.

  [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")(와 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)"))의 경우 numpy 배열로 전달된 모든 입력은 복사되어 [liblinear](https://www.csie.ntu.edu.tw/~cjlin/liblinear/) 내부의 희소 데이터 표현(배정밀도 부동 소수점과 0이 아닌 성분의 int32 인덱스)으로 변환됩니다. 밀집 numpy C 연속 배정밀도 배열 입력을 복사하지 않고 대규모 선형 분류기를 학습시키려면 대신 [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)") 클래스를 사용하는 것을 권장합니다. 목적 함수는 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)") 모델과 거의 같도록 구성할 수 있습니다.
- **커널 캐시 크기**: [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)"), [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)"), [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)"), [`NuSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVR.html#sklearn.svm.NuSVR "(sklref에서)")의 경우 커널 캐시의 크기는 큰 문제의 실행 시간에 강한 영향을 줍니다. RAM이 충분하다면 `cache_size`를 기본값인 200(MB)보다 큰 500(MB)이나 1000(MB) 같은 값으로 설정하는 것이 좋습니다.
- **C 설정하기**: `C`의 기본값은 `1`이며 합리적인 기본 선택입니다. 잡음이 있는 관측값이 많으면 값을 줄여야 합니다. C를 줄이는 것은 규제를 늘리는 것에 해당합니다.

  [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")와 [`LinearSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVR.html#sklearn.svm.LinearSVR "(sklref에서)")은 `C`가 커지면 `C`에 덜 민감해지고, 특정 임곗값을 넘으면 예측 결과가 더 이상 개선되지 않습니다. 한편 `C` 값이 클수록 훈련 시간이 길어지며, [[11]](#id13)에서 보듯이 때로는 최대 10배까지 걸립니다.
- 서포트 벡터 머신 알고리즘은 스케일에 불변이 아니므로 **데이터를 스케일링하는 것을 강력히 권장합니다**. 예를 들어 입력 벡터 X의 각 속성을 [0,1]이나 [-1,+1]로 스케일링하거나, 평균이 0이고 분산이 1이 되도록 표준화합니다. 의미 있는 결과를 얻으려면 테스트 벡터에도 *같은* 스케일링을 적용해야 합니다. 이는 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")을 사용해 쉽게 할 수 있습니다:

  ```python
  >>> from sklearn.pipeline import make_pipeline
  >>> from sklearn.preprocessing import StandardScaler
  >>> from sklearn.svm import SVC

  >>> clf = make_pipeline(StandardScaler(), SVC())
  ```

  스케일링과 정규화에 관한 자세한 내용은 [데이터 전처리](preprocessing.md#preprocessing) 절을 참고하세요.

- `shrinking` 매개변수에 관해서는 [[12]](#id14)를 인용합니다. *반복 횟수가 많으면 shrinking이 훈련 시간을 단축할 수 있음을 발견했다. 하지만 최적화 문제를 느슨하게 풀면(예: 큰 중지 허용 오차를 사용하면) shrinking을 사용하지 않는 코드가 훨씬 빠를 수 있다*
- [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")/[`OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)")/[`NuSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVR.html#sklearn.svm.NuSVR "(sklref에서)")의 `nu` 매개변수는 훈련 오차의 비율과 서포트 벡터의 비율을 근사합니다.
- [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")에서 데이터가 불균형하면(예: 양성이 많고 음성이 적음) `class_weight='balanced'`로 설정하거나 여러 페널티 매개변수 `C`를 시도해 보세요(또는 둘 다 하세요).
- **기반 구현의 무작위성**: [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")와 [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")의 기반 구현은 (`probability`가 `True`로 설정되었을 때) 확률 추정을 위해 데이터를 섞는 데만 난수 생성기를 사용합니다. 이 무작위성은 `random_state` 매개변수로 제어할 수 있습니다. `probability`가 `False`로 설정되면 이 추정기들은 무작위가 아니며 `random_state`는 결과에 영향을 주지 않습니다. 기반이 되는 [`OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)") 구현은 [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")와 [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")의 구현과 비슷합니다. [`OneClassSVM`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.OneClassSVM.html#sklearn.svm.OneClassSVM "(sklref에서)")에는 확률 추정이 제공되지 않으므로 무작위가 아닙니다.

  [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")의 기반 구현은 쌍대 좌표 하강법으로 모델을 학습시킬 때(즉 `dual`이 `True`로 설정되었을 때) 특성을 선택하기 위해 난수 생성기를 사용합니다. 따라서 같은 입력 데이터에 대해 약간 다른 결과가 나오는 일이 드물지 않습니다. 그런 경우 더 작은 `tol` 매개변수를 시도해 보세요. 이 무작위성도 `random_state` 매개변수로 제어할 수 있습니다. `dual`이 `False`로 설정되면 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")의 기반 구현은 무작위가 아니며 `random_state`는 결과에 영향을 주지 않습니다.
- `LinearSVC(penalty='l1', dual=False)`가 제공하는 L1 페널티를 사용하면 희소한 해를 얻습니다. 즉 특성 가중치의 부분 집합만 0이 아니며 결정 함수에 기여합니다. `C`를 늘리면 더 복잡한 모델이 됩니다(더 많은 특성이 선택됩니다). “널” 모델(모든 가중치가 0)이 되는 `C` 값은 [`l1_min_c`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.l1_min_c.html#sklearn.svm.l1_min_c "(sklref에서)")로 계산할 수 있습니다.

## 1.4.6. 커널 함수

*커널 함수*는 다음 중 어느 것이든 될 수 있습니다.

- 선형: \(\langle x, x'\rangle\).
- 다항: \((\gamma \langle x, x'\rangle + r)^d\). 여기서 \(d\)는 `degree` 매개변수로, \(r\)은 `coef0`으로 지정합니다.
- rbf: \(\exp(-\gamma \|x-x'\|^2)\). 여기서 \(\gamma\)는 `gamma` 매개변수로 지정하며 0보다 커야 합니다.
- 시그모이드: \(\tanh(\gamma \langle x,x'\rangle + r)\). 여기서 \(r\)은 `coef0`으로 지정합니다.

서로 다른 커널은 `kernel` 매개변수로 지정합니다:

```python
>>> linear_svc = svm.SVC(kernel='linear')
>>> linear_svc.kernel
'linear'
>>> rbf_svc = svm.SVC(kernel='rbf')
>>> rbf_svc.kernel
'rbf'
```

훨씬 더 빠르고 확장성이 좋은 RBF 커널 사용 방법은 [커널 근사](kernel_approximation.md#kernel-approximation)도 참고하세요.

### 1.4.6.1. RBF 커널의 매개변수

*방사 기저 함수*(RBF) 커널로 SVM을 훈련할 때는 `C`와 `gamma`라는 두 매개변수를 고려해야 합니다. 모든 SVM 커널에 공통인 `C` 매개변수는 훈련 예제의 오분류와 결정 경계면의 단순성 사이에서 균형을 잡습니다. `C`가 작으면 결정 경계면이 매끄러워지고, `C`가 크면 모든 훈련 예제를 올바르게 분류하는 것을 목표로 합니다. `gamma`는 단일 훈련 예제가 갖는 영향력을 정의합니다. `gamma`가 클수록 다른 예제가 더 가까이 있어야 영향을 받습니다.

`C`와 `gamma`를 적절히 선택하는 것은 SVM의 성능에 결정적입니다. 지수적으로 간격을 둔 `C`와 `gamma`로 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")를 사용해 좋은 값을 선택하는 것이 좋습니다.

예제

- [RBF SVM parameters](https://scikit-learn.org/stable/auto_examples/svm/plot_rbf_parameters.html#sphx-glr-auto-examples-svm-plot-rbf-parameters-py "(sklref에서)")
- [Scaling the regularization parameter for SVCs](https://scikit-learn.org/stable/auto_examples/svm/plot_svm_scale_c.html#sphx-glr-auto-examples-svm-plot-svm-scale-c-py "(sklref에서)")

### 1.4.6.2. 사용자 정의 커널

커널을 Python 함수로 제공하거나 그람 행렬을 미리 계산해 자신만의 커널을 정의할 수 있습니다.

사용자 정의 커널을 사용하는 분류기는 다음을 제외하면 다른 분류기와 같은 방식으로 동작합니다.

- 이제 `support_vectors_` 필드는 비어 있고, 서포트 벡터의 인덱스만 `support_`에 저장됩니다
- 나중에 참조할 수 있도록 `fit()` 메서드의 첫 번째 인수에 대한 참조(사본이 아님)가 저장됩니다. `fit()`을 사용한 뒤 `predict()`를 사용하기 전에 그 배열이 바뀌면 예상하지 못한 결과가 나옵니다.

Python 함수를 커널로 사용하기

`kernel` 매개변수에 함수를 전달해 직접 정의한 커널을 사용할 수 있습니다.

커널은 형상이 `(n_samples_1, n_features)`, `(n_samples_2, n_features)`인 두 행렬을 인수로 받아 형상이 `(n_samples_1, n_samples_2)`인 커널 행렬을 반환해야 합니다.

다음 코드는 선형 커널을 정의하고 그 커널을 사용하는 분류기 인스턴스를 만듭니다:

```python
>>> import numpy as np
>>> from sklearn import svm
>>> def my_kernel(X, Y):
...     return np.dot(X, Y.T)
...
>>> clf = svm.SVC(kernel=my_kernel)
```

그람 행렬 사용하기

`kernel='precomputed'` 옵션을 사용해 미리 계산한 커널을 전달할 수 있습니다. 그런 다음 `fit` 메서드와 `predict` 메서드에 X 대신 그람 행렬을 전달해야 합니다. *모든* 훈련 벡터와 테스트 벡터 사이의 커널 값을 제공해야 합니다.

```python
>>> import numpy as np
>>> from sklearn.datasets import make_classification
>>> from sklearn.model_selection import train_test_split
>>> from sklearn import svm
>>> X, y = make_classification(n_samples=10, random_state=0)
>>> X_train , X_test , y_train, y_test = train_test_split(X, y, random_state=0)
>>> clf = svm.SVC(kernel='precomputed')
>>> # linear kernel computation
>>> gram_train = np.dot(X_train, X_train.T)
>>> clf.fit(gram_train, y_train)
SVC(kernel='precomputed')
>>> # predict on training examples
>>> gram_test = np.dot(X_test, X_train.T)
>>> clf.predict(gram_test)
array([0, 1, 0])
```

예제

- [SVM with custom kernel](https://scikit-learn.org/stable/auto_examples/svm/plot_custom_kernel.html#sphx-glr-auto-examples-svm-plot-custom-kernel-py "(sklref에서)")

## 1.4.7. 수학적 정식화

서포트 벡터 머신은 고차원 또는 무한 차원 공간에 분류, 회귀, 기타 작업에 사용할 수 있는 초평면 또는 초평면의 집합을 만듭니다. 직관적으로, 좋은 분리는 어느 클래스든 가장 가까운 훈련 데이터 포인트까지의 거리(이른바 함수적 마진)가 가장 큰 초평면으로 달성됩니다. 일반적으로 마진이 클수록 분류기의 일반화 오차가 작아지기 때문입니다. 아래 그림은 선형으로 분리할 수 있는 문제의 결정 함수를 보여 주며, 마진 경계 위에 “서포트 벡터”라고 하는 샘플이 세 개 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_separating_hyperplane_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_separating_hyperplane_001.png.webp)](../../../scikit-learn/_images/sphx_glr_plot_separating_hyperplane_001.png.webp)

일반적으로 문제를 선형으로 분리할 수 없을 때 서포트 벡터는 마진 경계 *안*에 있는 샘플입니다.

SVM의 이론과 실무에 관한 좋은 참고 문헌으로 [[13]](#id15)와 [[14]](#id16)을 권장합니다.

### 1.4.7.1. SVC

두 클래스에 속한 훈련 벡터 \(x_i \in \mathbb{R}^p\), i=1,…, n과 벡터 \(y \in \{1, -1\}^n\)이 주어졌을 때, 목표는 \(\text{sign} (w^T\phi(x) + b)\)로 주어지는 예측이 대부분의 샘플에서 맞도록 하는 \(w \in \mathbb{R}^p\)와 \(b \in \mathbb{R}\)을 찾는 것입니다.

SVC는 다음 원문제를 풉니다.

\[ \begin{align}\begin{aligned}\min_ {w, b, \zeta} \frac{1}{2} w^T w + C \sum_{i=1}^{n} \zeta_i\\\begin{split}\textrm {subject to } & y_i (w^T \phi (x_i) + b) \geq 1 - \zeta_i,\\
& \zeta_i \geq 0, i=1, ..., n\end{split}\end{aligned}\end{align} \]

직관적으로, 샘플이 잘못 분류되거나 마진 경계 안에 있을 때 페널티를 부과하면서 (\(||w||^2 = w^Tw\)를 최소화하여) 마진을 최대화하려고 합니다. 이상적으로는 모든 샘플에서 \(y_i (w^T \phi (x_i) + b)\) 값이 \(\geq 1\)이 되며, 이는 완벽한 예측을 나타냅니다. 하지만 문제는 보통 초평면으로 항상 완벽하게 분리되지는 않으므로, 일부 샘플이 올바른 마진 경계에서 \(\zeta_i\)만큼 떨어져 있는 것을 허용합니다. 페널티 항 `C`는 이 페널티의 강도를 제어하며, 그 결과 역 규제 매개변수로 작용합니다(아래 참고 상자를 보세요).

원문제에 대한 쌍대 문제는 다음과 같습니다.

\[ \begin{align}\begin{aligned}\min_{\alpha} \frac{1}{2} \alpha^T Q \alpha - e^T \alpha\\\begin{split}
\textrm {subject to } & y^T \alpha = 0\\
& 0 \leq \alpha_i \leq C, i=1, ..., n\end{split}\end{aligned}\end{align} \]

여기서 \(e\)는 모든 성분이 1인 벡터이고, \(Q\)는 \(n\) x \(n\) 양의 준정부호 행렬이며, \(Q_{ij} \equiv y_i y_j K(x_i, x_j)\)이고, \(K(x_i, x_j) = \phi (x_i)^T \phi (x_j)\)는 커널입니다. \(\alpha_i\) 항은 쌍대 계수라고 하며 \(C\)가 상한입니다. 이 쌍대 표현은 훈련 벡터가 함수 \(\phi\)에 의해 더 높은 (어쩌면 무한한) 차원의 공간으로 암묵적으로 사상된다는 사실을 잘 보여 줍니다. [커널 트릭](https://en.wikipedia.org/wiki/Kernel_method)을 참고하세요.

최적화 문제를 풀고 나면 주어진 샘플 \(x\)에 대한 [decision_function](../glossary.md#term-decision_function)의 출력은 다음과 같습니다.

\[\sum_{i\in SV} y_i \alpha_i K(x_i, x) + b,\]

그리고 예측 클래스는 그 부호에 해당합니다. 다른 샘플의 쌍대 계수 \(\alpha_i\)는 0이므로 서포트 벡터(즉 마진 안에 있는 샘플)에 대해서만 합하면 됩니다.

이 매개변수들은 곱 \(y_i \alpha_i\)를 담는 `dual_coef_`, 서포트 벡터를 담는 `support_vectors_`, 독립항 \(b\)를 담는 `intercept_` 어트리뷰트를 통해 접근할 수 있습니다.

참고

[libsvm](https://www.csie.ntu.edu.tw/~cjlin/libsvm/)과 [liblinear](https://www.csie.ntu.edu.tw/~cjlin/liblinear/)에서 파생된 SVM 모델은 `C`를 규제 매개변수로 사용하지만, 대부분의 다른 추정기는 `alpha`를 사용합니다. 두 모델의 규제 정도 사이의 정확한 동등 관계는 모델이 최적화하는 정확한 목적 함수에 따라 달라집니다. 예를 들어 사용하는 추정기가 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)") 회귀이면 둘 사이의 관계는 \(C = \frac{1}{\alpha}\)로 주어집니다.

LinearSVC

원문제는 다음과 같이 동등하게 정식화할 수 있습니다.

\[\min_ {w, b} \frac{1}{2} w^T w + C \sum_{i=1}^{n}\max(0, 1 - y_i (w^T \phi(x_i) + b)),\]

여기서는 [힌지 손실](https://en.wikipedia.org/wiki/Hinge_loss)을 사용합니다. 이는 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")가 직접 최적화하는 형식이지만, 쌍대 형식과 달리 샘플 사이의 내적이 포함되지 않으므로 유명한 커널 트릭을 적용할 수 없습니다. 이 때문에 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")는 선형 커널만 지원합니다(\(\phi\)는 항등 함수입니다).

NuSVC

\(\nu\)-SVC 정식화 [[15]](#id17)는 \(C\)-SVC를 다시 매개변수화한 것이므로 수학적으로 동등합니다.

서포트 벡터의 수와 *마진 오차*를 제어하는 새로운 매개변수 \(\nu\)를 (\(C\) 대신) 도입합니다. \(\nu \in (0, 1]\)은 마진 오차 비율의 상한이자 서포트 벡터 비율의 하한입니다. 마진 오차는 마진 경계의 잘못된 쪽에 있는 샘플에 해당합니다. 즉 잘못 분류되었거나, 올바르게 분류되었지만 마진 너머에 있지 않은 샘플입니다.

### 1.4.7.2. SVR

훈련 벡터 \(x_i \in \mathbb{R}^p\), i=1,…, n과 벡터 \(y \in \mathbb{R}^n\)이 주어졌을 때 \(\varepsilon\)-SVR은 다음 원문제를 풉니다.

\[ \begin{align}\begin{aligned}\min_ {w, b, \zeta, \zeta^*} \frac{1}{2} w^T w + C \sum_{i=1}^{n} (\zeta_i + \zeta_i^*)\\\begin{split}\textrm {subject to } & y_i - w^T \phi (x_i) - b \leq \varepsilon + \zeta_i,\\
& w^T \phi (x_i) + b - y_i \leq \varepsilon + \zeta_i^*,\\
& \zeta_i, \zeta_i^* \geq 0, i=1, ..., n\end{split}\end{aligned}\end{align} \]

여기서는 예측이 참 타깃에서 적어도 \(\varepsilon\)만큼 떨어진 샘플에 페널티를 줍니다. 이 샘플들은 예측이 \(\varepsilon\) 튜브의 위에 있는지 아래에 있는지에 따라 \(\zeta_i\)나 \(\zeta_i^*\)만큼 목적 함수에 페널티를 줍니다.

쌍대 문제는 다음과 같습니다.

\[ \begin{align}\begin{aligned}\min_{\alpha, \alpha^*} \frac{1}{2} (\alpha - \alpha^*)^T Q (\alpha - \alpha^*) + \varepsilon e^T (\alpha + \alpha^*) - y^T (\alpha - \alpha^*)\\\begin{split}
\textrm {subject to } & e^T (\alpha - \alpha^*) = 0\\
& 0 \leq \alpha_i, \alpha_i^* \leq C, i=1, ..., n\end{split}\end{aligned}\end{align} \]

여기서 \(e\)는 모든 성분이 1인 벡터이고, \(Q\)는 \(n\) x \(n\) 양의 준정부호 행렬이며, \(Q_{ij} \equiv K(x_i, x_j) = \phi (x_i)^T \phi (x_j)\)는 커널입니다. 여기서 훈련 벡터는 함수 \(\phi\)에 의해 더 높은 (어쩌면 무한한) 차원의 공간으로 암묵적으로 사상됩니다.

예측은 다음과 같습니다.

\[\sum_{i \in SV}(\alpha_i - \alpha_i^*) K(x_i, x) + b\]

이 매개변수들은 차이 \(\alpha_i - \alpha_i^*\)를 담는 `dual_coef_`, 서포트 벡터를 담는 `support_vectors_`, 독립항 \(b\)를 담는 `intercept_` 어트리뷰트를 통해 접근할 수 있습니다

LinearSVR

원문제는 다음과 같이 동등하게 정식화할 수 있습니다.

\[\min_ {w, b} \frac{1}{2} w^T w + C \sum_{i=1}^{n}\max(0, |y_i - (w^T \phi(x_i) + b)| - \varepsilon),\]

여기서는 엡실론 둔감 손실을 사용합니다. 즉 \(\varepsilon\)보다 작은 오차는 무시합니다. 이는 [`LinearSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVR.html#sklearn.svm.LinearSVR "(sklref에서)")이 직접 최적화하는 형식입니다.

## 1.4.8. 구현 세부 사항

내부적으로는 [libsvm](https://www.csie.ntu.edu.tw/~cjlin/libsvm/) [[12]](#id14)과 [liblinear](https://www.csie.ntu.edu.tw/~cjlin/liblinear/) [[11]](#id13)를 사용해 모든 계산을 처리합니다. 이 라이브러리들은 C와 Cython으로 감싸져 있습니다. 구현에 대한 설명과 사용된 알고리즘의 세부 사항은 각 논문을 참고하세요.

참고 문헌

[[9](#id2)]

Platt [“Probabilistic outputs for SVMs and comparisons to
regularized likelihood methods”](https://www.cs.colorado.edu/~mozer/Teaching/syllabi/6622/papers/Platt1999.pdf).

[[10](#id3)]

Wu, Lin and Weng, [“Probability estimates for multi-class
classification by pairwise coupling”](https://www.csie.ntu.edu.tw/~cjlin/papers/svmprob/svmprob.pdf),
JMLR 5:975-1005, 2004.

[11]
([1](#id4),[2](#id10))

Fan, Rong-En, et al.,
[“LIBLINEAR: A library for large linear classification.”](https://www.csie.ntu.edu.tw/~cjlin/papers/liblinear.pdf),
Journal of machine learning research 9.Aug (2008): 1871-1874.

[12]
([1](#id5),[2](#id9))

Chang and Lin, [LIBSVM: A Library for Support Vector Machines](https://www.csie.ntu.edu.tw/~cjlin/papers/libsvm.pdf).

[[13](#id6)]

Bishop, [Pattern recognition and machine learning](https://www.microsoft.com/en-us/research/uploads/prod/2006/01/Bishop-Pattern-Recognition-and-Machine-Learning-2006.pdf),
chapter 7 Sparse Kernel Machines.

[[14](#id7)]

[“A Tutorial on Support Vector Regression”](https://doi.org/10.1023/B:STCO.0000035301.49549.88)
Alex J. Smola, Bernhard Schölkopf - Statistics and Computing archive
Volume 14 Issue 3, August 2004, p. 199-222.

[[15](#id8)]

Schölkopf et. al [New Support Vector Algorithms](https://www.stat.purdue.edu/~yuzhu/stat598m3/Papers/NewSVM.pdf),
Neural Computation 12, 1207-1245 (2000).

[[16](#id1)]

Crammer and Singer [On the Algorithmic Implementation of Multiclass
Kernel-based Vector Machines](https://jmlr.csail.mit.edu/papers/volume2/crammer01a/crammer01a.pdf), JMLR 2001.
