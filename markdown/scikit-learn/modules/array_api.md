<!-- 원문: https://scikit-learn.org/stable/modules/array_api.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 13.2. 배열 API 지원(실험적)

[배열 API](https://data-apis.org/array-api/latest/) 명세는 NumPy와 비슷한 API를 가진 모든 배열 조작 라이브러리를 위한 표준 API를 정의합니다.

`fit`, `predict`, `transform` 메서드의 알고리즘 로직을 구현하는 데 (Cython을 사용하는 대신) 주로 NumPy에 의존하는 일부 scikit-learn 추정기는, 모든 배열 API 호환 입력 데이터 구조를 받고 NumPy에 의존하는 대신 내부 네임스페이스로 연산을 자동으로 디스패치하도록 설정할 수 있습니다.

이 단계에서 이 지원은 **실험적인 것으로 간주되며**, `array_api_dispatch` 설정으로 명시적으로 활성화해야 하고, 최신 버전의 라이브러리가 설치되어 있다고 가정합니다. 자세한 내용은 아래를 참고하세요.

다음 비디오는 표준의 설계 원칙과 배열 라이브러리 사이의 상호운용성을 어떻게 촉진하는지에 대한 개요를 제공합니다.

- PyData NYC 2023에서 [Thomas Fan](https://github.com/thomasjpfan)이 발표한 [Scikit-learn on GPUs with Array API](https://www.youtube.com/watch?v=c_s8tr1AizA).

## 13.2.1. 지원하는 배열 라이브러리

다음 표는 자동화된 준수 테스트를 정기적으로 실행하는 라이브러리와 하드웨어를 나열합니다. 배열 API를 준수하는 다른 라이브러리와 장치도 별도 설정 없이 작동할 수 있습니다.

| 라이브러리 | 설치 | 지원하는 장치 | 참고 |
| --- | --- | --- | --- |
| [PyTorch](https://pytorch.org/) | [설치](https://pytorch.org/get-started/locally/) | CPU, NVIDIA GPU (CUDA), Apple GPU (MPS), Intel GPU (XPU) | [MPS 장치 지원에 관한 참고 사항](#mps-support) 참고, [XPU 장치 지원에 관한 참고 사항](#xpu-support) 참고, [float64 장치 지원에 관한 참고 사항](#device-support-for-float64) 참고 |
| [CuPy](https://cupy.dev/) | [설치](https://docs.cupy.dev/en/stable/install.html) | NVIDIA GPU (CUDA) |  |
| [dpnp](https://intelpython.github.io/dpnp/) | [설치](https://intelpython.github.io/dpnp/quick_start_guide.html) | CPU, Intel GPU (SYCL) | [float64 장치 지원에 관한 참고 사항](#device-support-for-float64) |

지원 범위는 시간이 지남에 따라 늘어날 것으로 예상됩니다.

## 13.2.2. 배열 API 지원 활성화하기

배열 API 지원을 활성화하려면 설정 매개변수 `array_api_dispatch`를 `True`로 설정해야 합니다. 일관된 동작을 보장하고 배열 네임스페이스가 실수로 섞이는 것을 방지하기 위해 이 설정을 전역으로 지정하는 것을 권장합니다. 아래 예에서는 문서의 나머지 부분에 영향을 주지 않도록, 모든 코드 조각의 끝에서 `False`로 재설정하지 않아도 되는 컨텍스트 관리자([`config_context`](https://scikit-learn.org/stable/modules/generated/sklearn.config_context.html#sklearn.config_context "(sklref에서)"))를 사용한다는 점에 유의하세요.

Scikit-learn의 배열 API 표준 지원을 사용하려면 `scipy`와 `scikit-learn`을 임포트하기 전에 환경 변수 `SCIPY_ARRAY_API`를 `1`로 설정해야 합니다.

```console
$ export SCIPY_ARRAY_API=1
```

이 환경 변수는 일시적으로 사용하기 위한 것이라는 점에 유의하세요. 자세한 내용은 SciPy의 [배열 API 문서](https://docs.scipy.org/doc/scipy/dev/api-dev/array_api.html#using-array-api-standard-support)를 참고하세요.

배열 API 기능은 scikit-learn 의존성의 최신 버전이 설치되어 있다고 가정합니다. 이전 버전도 작동할 수 있지만 약속하지는 않습니다. 배열 API 지원이 실험적으로 표시되어 있는 동안에는 하위 호환성을 보장하지 않습니다. 특히 의존성의 새 버전에서 버그가 수정된 경우, 그 수정을 백포트하거나 이전 버전과의 호환성을 유지하기 위한 추가 코드를 도입하지 않습니다.

Scikit-learn은 모든 [`metrics`](https://scikit-learn.org/stable/api/sklearn.metrics.html#module-sklearn.metrics "(sklref에서)")와 일부 추정기에서 [유사 배열](../glossary.md#term-array-like) 입력을 받습니다. `array_api_dispatch=False`이면 이 입력은 [`numpy.asarray`](https://numpy.org/doc/stable/reference/generated/numpy.asarray.html#numpy.asarray "(numpyref에서)")(또는 [`numpy.array`](https://numpy.org/doc/stable/reference/generated/numpy.array.html#numpy.array "(numpyref에서)"))를 사용해 NumPy 배열로 변환됩니다. 이렇게 하면 일부 배열 API 입력(예: JAX 배열)은 성공적으로 변환되지만, 배열 API 입력을 사용할 때는 일반적으로 `array_api_dispatch=True`로 설정하는 것을 권장합니다. 예를 들어 GPU에 할당된 torch 텐서처럼 NumPy 변환이 실패하는 경우가 많기 때문입니다. 또한 `array_api_dispatch=False`일 때 출력 배열은 NumPy이지만, `array_api_dispatch=True`일 때 출력 배열은 입력 배열에 따라 달라진다는 점에 유의하세요(자세한 내용은 [입력 및 출력 배열 타입 처리](#input-output-array-api) 참고).

## 13.2.3. 사용 예

아래 예제 코드 조각은 [PyTorch](https://pytorch.org/)를 사용해 CUDA GPU에서 [`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)")를 실행하는 방법을 보여 줍니다:

```python
>>> from sklearn.datasets import make_classification
>>> from sklearn import config_context
>>> from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
>>> import torch

>>> X_np, y_np = make_classification(random_state=0)
>>> X_torch = torch.asarray(X_np, device="cuda", dtype=torch.float32)
>>> y_torch = torch.asarray(y_np, device="cuda", dtype=torch.float32)

>>> with config_context(array_api_dispatch=True):
...     lda = LinearDiscriminantAnalysis()
...     X_trans = lda.fit_transform(X_torch, y_torch)
>>> type(X_trans)
<class 'torch.Tensor'>
>>> X_trans.device.type
'cuda'
```

이 패턴은 지원하는 모든 배열 라이브러리에서 똑같이 작동합니다. 예를 들어 `torch.asarray(..., device="cuda")`를 CuPy에서는 `cupy.asarray(...)`로, dpnp에서는 `dpnp.asarray(...)`로 바꾸세요. `device=` 인수를 바꿔(예: `"cpu"`, `"xpu"`, `"mps"`) PyTorch 안에서 다른 장치를 대상으로 할 수도 있습니다.

모델을 훈련한 다음 배열인 학습된 어트리뷰트도 훈련 데이터와 같은 배열 API 네임스페이스에 속합니다. 예를 들어 훈련에 PyTorch의 CUDA 네임스페이스를 사용했다면 학습된 어트리뷰트는 GPU에 있습니다. 다른 네임스페이스의 데이터나 같은 네임스페이스 안의 다른 장치에 있는 데이터를 `transform`이나 `predict`에 전달하면 오류입니다:

```python
>>> with config_context(array_api_dispatch=True):
...     lda.transform(X_np)
Traceback (most recent call last):
    ...
ValueError: Inputs passed to LinearDiscriminantAnalysis.transform() must use the same namespace and the same device as those passed to fit()...
```

### 13.2.3.1. 장치 사이에서 추정기 옮기기

추정기의 배열 어트리뷰트를 다른 네임스페이스와 장치로 옮기는 `move_estimator_to`를 제공합니다:

```python
>>> from sklearn.utils._array_api import move_estimator_to
>>> import numpy as np
>>> lda_np = move_estimator_to(lda, np, device="cpu")
>>> with config_context(array_api_dispatch=True):
...     X_trans = lda_np.transform(X_np)
>>> type(X_trans)
<class 'numpy.ndarray'>
```

## 13.2.4. 배열 API 호환 입력 지원

배열 API 호환 입력을 지원하는 scikit-learn의 추정기와 그 밖의 도구입니다.

### 13.2.4.1. 추정기

- [`covariance.LedoitWolf`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.LedoitWolf.html#sklearn.covariance.LedoitWolf "(sklref에서)")([float64 장치 지원에 관한 참고 사항](#device-support-for-float64) 참고)
- [`covariance.OAS`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.OAS.html#sklearn.covariance.OAS "(sklref에서)")([float64 장치 지원에 관한 참고 사항](#device-support-for-float64) 참고)
- [`decomposition.PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")(`svd_solver="full"`, `svd_solver="covariance_eigh"` 또는 `svd_solver="randomized"` 사용(`svd_solver="randomized"`는 `power_iteration_normalizer="QR"`인 경우에만))
- [`kernel_approximation.Nystroem`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.Nystroem.html#sklearn.kernel_approximation.Nystroem "(sklref에서)")
- [`linear_model.LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")(`solver="lbfgs"` 및 `solver="newton-cg"` 사용)
- [`linear_model.LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")(`solver="lbfgs"` 및 `solver="newton-cg"` 사용)
- [`linear_model.PoissonRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.PoissonRegressor.html#sklearn.linear_model.PoissonRegressor "(sklref에서)")(`solver="lbfgs"` 및 `solver="newton-cg"` 사용)
- [`linear_model.Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")(`solver="cholesky"` 및 `solver="svd"` 사용)
- [`linear_model.RidgeCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeCV.html#sklearn.linear_model.RidgeCV "(sklref에서)")([float64 장치 지원에 관한 참고 사항](#device-support-for-float64) 참고)
- [`linear_model.RidgeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifier.html#sklearn.linear_model.RidgeClassifier "(sklref에서)")(`solver="cholesky"` 및 `solver="svd"` 사용)
- [`linear_model.RidgeClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifierCV.html#sklearn.linear_model.RidgeClassifierCV "(sklref에서)")([float64 장치 지원에 관한 참고 사항](#device-support-for-float64) 참고)
- [`discriminant_analysis.LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)")(`solver="svd"` 사용)
- [`naive_bayes.GaussianNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.GaussianNB.html#sklearn.naive_bayes.GaussianNB "(sklref에서)")
- [`preprocessing.Binarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Binarizer.html#sklearn.preprocessing.Binarizer "(sklref에서)")
- [`preprocessing.KernelCenterer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.KernelCenterer.html#sklearn.preprocessing.KernelCenterer "(sklref에서)")
- [`preprocessing.LabelBinarizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.LabelBinarizer.html#sklearn.preprocessing.LabelBinarizer "(sklref에서)")(`sparse_output=False` 사용)
- [`preprocessing.LabelEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.LabelEncoder.html#sklearn.preprocessing.LabelEncoder "(sklref에서)")
- [`preprocessing.MaxAbsScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MaxAbsScaler.html#sklearn.preprocessing.MaxAbsScaler "(sklref에서)")
- [`preprocessing.MinMaxScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MinMaxScaler.html#sklearn.preprocessing.MinMaxScaler "(sklref에서)")
- [`preprocessing.Normalizer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.Normalizer.html#sklearn.preprocessing.Normalizer "(sklref에서)")
- [`preprocessing.PolynomialFeatures`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.PolynomialFeatures.html#sklearn.preprocessing.PolynomialFeatures "(sklref에서)")
- [`preprocessing.StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")([float64 장치 지원에 관한 참고 사항](#device-support-for-float64) 참고)
- [`mixture.GaussianMixture`](https://scikit-learn.org/stable/modules/generated/sklearn.mixture.GaussianMixture.html#sklearn.mixture.GaussianMixture "(sklref에서)")(`init_params="random"` 또는 `init_params="random_from_data"`와 `warm_start=False` 사용)

### 13.2.4.2. 메타 추정기

기반 추정기도 배열 API 입력을 받는다는 조건에서 배열 API 입력을 받는 메타 추정기:

- [`calibration.CalibratedClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.CalibratedClassifierCV.html#sklearn.calibration.CalibratedClassifierCV "(sklref에서)")(`method="temperature"` 사용)
- [`pipeline.FeatureUnion`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.FeatureUnion.html#sklearn.pipeline.FeatureUnion "(sklref에서)")
- [`model_selection.GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")
- [`model_selection.RandomizedSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.RandomizedSearchCV.html#sklearn.model_selection.RandomizedSearchCV "(sklref에서)")
- [`model_selection.HalvingGridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingGridSearchCV.html#sklearn.model_selection.HalvingGridSearchCV "(sklref에서)")
- [`model_selection.HalvingRandomSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.HalvingRandomSearchCV.html#sklearn.model_selection.HalvingRandomSearchCV "(sklref에서)")

### 13.2.4.3. 지표

- [`sklearn.metrics.accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.accuracy_score.html#sklearn.metrics.accuracy_score "(sklref에서)")
- [`sklearn.metrics.auc`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.auc.html#sklearn.metrics.auc "(sklref에서)")
- [`sklearn.metrics.average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html#sklearn.metrics.average_precision_score "(sklref에서)")
- [`sklearn.metrics.balanced_accuracy_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.balanced_accuracy_score.html#sklearn.metrics.balanced_accuracy_score "(sklref에서)")
- [`sklearn.metrics.brier_score_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html#sklearn.metrics.brier_score_loss "(sklref에서)")
- [`sklearn.metrics.calinski_harabasz_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.calinski_harabasz_score.html#sklearn.metrics.calinski_harabasz_score "(sklref에서)")
- [`sklearn.metrics.cluster.contingency_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cluster.contingency_matrix.html#sklearn.metrics.cluster.contingency_matrix "(sklref에서)")
- [`sklearn.metrics.cohen_kappa_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html#sklearn.metrics.cohen_kappa_score "(sklref에서)")
- [`sklearn.metrics.confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html#sklearn.metrics.confusion_matrix "(sklref에서)")
- [`sklearn.metrics.coverage_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.coverage_error.html#sklearn.metrics.coverage_error "(sklref에서)")
- [`sklearn.metrics.d2_absolute_error_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_absolute_error_score.html#sklearn.metrics.d2_absolute_error_score "(sklref에서)")
- [`sklearn.metrics.d2_brier_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_brier_score.html#sklearn.metrics.d2_brier_score "(sklref에서)")
- [`sklearn.metrics.d2_log_loss_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_log_loss_score.html#sklearn.metrics.d2_log_loss_score "(sklref에서)")
- [`sklearn.metrics.d2_pinball_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_pinball_score.html#sklearn.metrics.d2_pinball_score "(sklref에서)")
- [`sklearn.metrics.d2_tweedie_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.d2_tweedie_score.html#sklearn.metrics.d2_tweedie_score "(sklref에서)")
- [`sklearn.metrics.det_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.det_curve.html#sklearn.metrics.det_curve "(sklref에서)")
- [`sklearn.metrics.explained_variance_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.explained_variance_score.html#sklearn.metrics.explained_variance_score "(sklref에서)")
- [`sklearn.metrics.f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)")
- [`sklearn.metrics.fbeta_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.fbeta_score.html#sklearn.metrics.fbeta_score "(sklref에서)")
- [`sklearn.metrics.hamming_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.hamming_loss.html#sklearn.metrics.hamming_loss "(sklref에서)")
- [`sklearn.metrics.jaccard_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.jaccard_score.html#sklearn.metrics.jaccard_score "(sklref에서)")
- [`sklearn.metrics.log_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.log_loss.html#sklearn.metrics.log_loss "(sklref에서)")
- [`sklearn.metrics.matthews_corrcoef`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.matthews_corrcoef.html#sklearn.metrics.matthews_corrcoef "(sklref에서)")([float64 장치 지원에 관한 참고 사항](#device-support-for-float64) 참고)
- [`sklearn.metrics.max_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.max_error.html#sklearn.metrics.max_error "(sklref에서)")
- [`sklearn.metrics.mean_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_error.html#sklearn.metrics.mean_absolute_error "(sklref에서)")
- [`sklearn.metrics.mean_absolute_percentage_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_percentage_error.html#sklearn.metrics.mean_absolute_percentage_error "(sklref에서)")
- [`sklearn.metrics.mean_gamma_deviance`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_gamma_deviance.html#sklearn.metrics.mean_gamma_deviance "(sklref에서)")
- [`sklearn.metrics.mean_pinball_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_pinball_loss.html#sklearn.metrics.mean_pinball_loss "(sklref에서)")
- [`sklearn.metrics.mean_poisson_deviance`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_poisson_deviance.html#sklearn.metrics.mean_poisson_deviance "(sklref에서)")
- [`sklearn.metrics.mean_squared_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_error.html#sklearn.metrics.mean_squared_error "(sklref에서)")
- [`sklearn.metrics.mean_squared_log_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_squared_log_error.html#sklearn.metrics.mean_squared_log_error "(sklref에서)")
- [`sklearn.metrics.mean_tweedie_deviance`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_tweedie_deviance.html#sklearn.metrics.mean_tweedie_deviance "(sklref에서)")
- [`sklearn.metrics.median_absolute_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.median_absolute_error.html#sklearn.metrics.median_absolute_error "(sklref에서)")
- [`sklearn.metrics.multilabel_confusion_matrix`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.multilabel_confusion_matrix.html#sklearn.metrics.multilabel_confusion_matrix "(sklref에서)")
- [`sklearn.metrics.pairwise.additive_chi2_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.additive_chi2_kernel.html#sklearn.metrics.pairwise.additive_chi2_kernel "(sklref에서)")
- [`sklearn.metrics.pairwise.chi2_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.chi2_kernel.html#sklearn.metrics.pairwise.chi2_kernel "(sklref에서)")
- [`sklearn.metrics.pairwise.cosine_similarity`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html#sklearn.metrics.pairwise.cosine_similarity "(sklref에서)")
- [`sklearn.metrics.pairwise.cosine_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_distances.html#sklearn.metrics.pairwise.cosine_distances "(sklref에서)")
- [`sklearn.metrics.pairwise_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise_distances.html#sklearn.metrics.pairwise_distances "(sklref에서)")(“cosine”, “euclidean”, “manhattan”, “l2” 거리 척도만 지원)
- [`sklearn.metrics.pairwise_distances_argmin`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise_distances_argmin.html#sklearn.metrics.pairwise_distances_argmin "(sklref에서)")
- [`sklearn.metrics.pairwise.euclidean_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.euclidean_distances.html#sklearn.metrics.pairwise.euclidean_distances "(sklref에서)")([float64 장치 지원에 관한 참고 사항](#device-support-for-float64) 참고)
- [`sklearn.metrics.pairwise.laplacian_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.laplacian_kernel.html#sklearn.metrics.pairwise.laplacian_kernel "(sklref에서)")
- [`sklearn.metrics.pairwise.linear_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.linear_kernel.html#sklearn.metrics.pairwise.linear_kernel "(sklref에서)")
- [`sklearn.metrics.pairwise.manhattan_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.manhattan_distances.html#sklearn.metrics.pairwise.manhattan_distances "(sklref에서)")
- [`sklearn.metrics.pairwise.paired_cosine_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.paired_cosine_distances.html#sklearn.metrics.pairwise.paired_cosine_distances "(sklref에서)")
- [`sklearn.metrics.pairwise.paired_euclidean_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.paired_euclidean_distances.html#sklearn.metrics.pairwise.paired_euclidean_distances "(sklref에서)")
- [`sklearn.metrics.pairwise.paired_manhattan_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.paired_manhattan_distances.html#sklearn.metrics.pairwise.paired_manhattan_distances "(sklref에서)")
- [`sklearn.metrics.pairwise.pairwise_kernels`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.pairwise_kernels.html#sklearn.metrics.pairwise.pairwise_kernels "(sklref에서)")
- [`sklearn.metrics.pairwise.polynomial_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.polynomial_kernel.html#sklearn.metrics.pairwise.polynomial_kernel "(sklref에서)")
- [`sklearn.metrics.pairwise.rbf_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.rbf_kernel.html#sklearn.metrics.pairwise.rbf_kernel "(sklref에서)")([float64 장치 지원에 관한 참고 사항](#device-support-for-float64) 참고)
- [`sklearn.metrics.pairwise.sigmoid_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.sigmoid_kernel.html#sklearn.metrics.pairwise.sigmoid_kernel "(sklref에서)")
- [`sklearn.metrics.precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_score.html#sklearn.metrics.precision_score "(sklref에서)")
- [`sklearn.metrics.precision_recall_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html#sklearn.metrics.precision_recall_curve "(sklref에서)")
- [`sklearn.metrics.precision_recall_fscore_support`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_fscore_support.html#sklearn.metrics.precision_recall_fscore_support "(sklref에서)")
- [`sklearn.metrics.r2_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html#sklearn.metrics.r2_score "(sklref에서)")
- [`sklearn.metrics.recall_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.recall_score.html#sklearn.metrics.recall_score "(sklref에서)")
- [`sklearn.metrics.roc_auc_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_auc_score.html#sklearn.metrics.roc_auc_score "(sklref에서)")([float64 장치 지원에 관한 참고 사항](#device-support-for-float64) 참고)
- [`sklearn.metrics.roc_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_curve.html#sklearn.metrics.roc_curve "(sklref에서)")
- [`sklearn.metrics.root_mean_squared_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.root_mean_squared_error.html#sklearn.metrics.root_mean_squared_error "(sklref에서)")
- [`sklearn.metrics.root_mean_squared_log_error`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.root_mean_squared_log_error.html#sklearn.metrics.root_mean_squared_log_error "(sklref에서)")
- [`sklearn.metrics.zero_one_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.zero_one_loss.html#sklearn.metrics.zero_one_loss "(sklref에서)")

### 13.2.4.4. 도구

- [`preprocessing.label_binarize`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.label_binarize.html#sklearn.preprocessing.label_binarize "(sklref에서)")(`sparse_output=False` 사용)
- [`model_selection.cross_val_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_predict.html#sklearn.model_selection.cross_val_predict "(sklref에서)")
- [`model_selection.train_test_split`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html#sklearn.model_selection.train_test_split "(sklref에서)")
- [`utils.check_consistent_length`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.check_consistent_length.html#sklearn.utils.check_consistent_length "(sklref에서)")

## 13.2.5. 입력 및 출력 배열 타입 처리

추정기와 채점 함수는 서로 다른 배열 라이브러리나 장치의 입력 배열을 받을 수 있습니다. 혼합된 입력 배열 집합을 전달하면 scikit-learn은 모두 일관되도록 필요에 따라 배열을 변환합니다. 다음 절에서는 `array_api_dispatch=True`일 때 입력 배열 타입과 출력 배열 타입을 처리하는 방법을 설명합니다.

추정기의 규칙은 **“모든 것은** `X`**를 따른다”**입니다. 혼합된 배열 입력은 모두 `X`의 배열 라이브러리와 장치에 맞도록 변환됩니다. 채점 함수의 규칙은 **“모든 것은** `y_pred`**를 따른다”**입니다. 혼합된 배열 입력은 모두 `y_pred`의 배열 라이브러리와 장치에 맞도록 변환됩니다.

혼합 배열 입력 지원은 `y`가 문자열 값의 NumPy 배열이고 다른 입력은 임의의 컨테이너 타입의 숫자 배열인 특정한 경우도 다룹니다. 모든 모델에는 숫자 입력이 필요하므로 scikit-learn은 `y`를 내부적으로 숫자 표현으로 변환하는 경우가 많습니다(예: 원-핫 인코딩 또는 순서형 인코딩). 문자열 값 배열은 배열 API 명세에서 다루지 않으므로, 이 변환의 결과를 다른 입력의 네임스페이스와 장치로 옮길 수 있습니다.

문자열 클래스 레이블을 지원하기 위해 `classes_` 추정기 어트리뷰트는 항상 원래 `y`와 같은 배열 라이브러리에 남아 있다는 점에 유의하세요.

배열 API 호환 입력으로 함수나 메서드를 호출하면, 관례상 입력 데이터와 같은 배열 라이브러리이면서 같은 장치에 있는 배열을 반환합니다.

### 13.2.5.1. 추정기

배열 API 호환 `X`로 추정기를 학습시키면 생성자 인수를 포함한 다른 모든 배열 입력(예: `y`, `sample_weight`)은 아직 일치하지 않는 경우 `X`의 배열 라이브러리와 장치에 맞도록 변환됩니다. 이 동작 덕분에 파이프라인 안의 어느 지점에서든 CPU 처리에서 GPU 처리로 전환할 수 있습니다.

이를 통해 추정기는 혼합된 입력 타입을 받을 수 있으며, `y`를 명시적으로 옮기지 않고도 파이프라인 안에서 `X`를 다른 장치로 옮길 수 있습니다. scikit-learn 파이프라인은 ([누출](../common_pitfalls.md#data-leakage)을 피하기 위해) `y`의 변환을 허용하지 않는다는 점에 유의하세요.

예를 들어 `X`와 `y`가 모두 CPU에서 시작해 다음 세 단계를 거치는 파이프라인을 생각해 보세요.

- [`TargetEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder "(sklref에서)"). 범주형 `X`를 변환하지만 `y`도 필요하므로 `X`와 `y`가 모두 CPU에 있어야 합니다.
- [`FunctionTransformer(func=partial(torch.asarray, device="cuda"))`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.FunctionTransformer.html#sklearn.preprocessing.FunctionTransformer "(sklref에서)"). 다음 단계의 성능을 개선하기 위해 `X`를 GPU로 옮깁니다.
- [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)"). GPU는 큰 행렬 연산을 매우 효율적으로 처리할 수 있으므로 GPU에 있는 배열을 전달하면 성능이 개선될 수 있습니다.

처음에 `X`에는 범주형 문자열 데이터가 들어 있으며(따라서 CPU에 있어야 함), [`TargetEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder "(sklref에서)")에서 숫자 값으로 타깃 인코딩됩니다. 그런 다음 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")의 성능을 개선하기 위해 `X`를 명시적으로 GPU로 옮깁니다. `y`는 파이프라인으로 변환할 수 없지만(scikit-learn 파이프라인은 `y`의 변환을 허용하지 않는다는 점을 기억하세요), [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")는 혼합된 입력 타입을 받을 수 있으므로 이는 문제가 되지 않으며 파이프라인을 실행할 수 있습니다.

배열 API 호환 `X`로 학습한 추정기의 학습된 어트리뷰트는 입력과 같은 라이브러리의 배열이며 같은 장치에 저장됩니다. 이후 `predict` 메서드와 `transform` 메서드는 `fit` 메서드에 전달한 데이터와 같은 배열 라이브러리 및 장치의 입력을 기대합니다.

### 13.2.5.2. 채점 함수

배열 API 호환 `y_pred`를 채점 함수에 전달하면 다른 모든 배열 입력(예: `y_true`, `sample_weight`)은 아직 일치하지 않는 경우 `y_pred`의 배열 라이브러리와 장치에 맞도록 변환됩니다. 이를 통해 채점 함수는 혼합된 입력 타입을 받을 수 있으므로, 장치 사이에서(예: CPU에서 GPU로) 입력 배열을 옮기는 파이프라인과 함께 [메타 추정기](../glossary.md#term-meta-estimator)(또는 추정기를 받는 함수) 안에서 사용할 수 있습니다.

예를 들어 위에서 설명한 파이프라인을 [`cross_validate`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_validate.html#sklearn.model_selection.cross_validate "(sklref에서)")나 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)") 등의 안에서 사용할 수 있으려면, 내부적으로 호출하는 채점 함수가 혼합된 입력 타입을 받을 수 있어야 합니다.

채점 함수의 출력 타입은 출력값의 수에 따라 달라집니다. 채점 함수가 스칼라값을 반환할 때는 배열 스칼라값 대신 Python 스칼라(보통 `float` 인스턴스)를 반환합니다. [다중 클래스](../glossary.md#term-multiclass)나 [다중 출력](../glossary.md#term-multioutput)을 지원하는 채점 함수의 경우, 값을 여러 개 출력해야 할 때 `y_pred`와 같은 배열 라이브러리 및 장치의 배열을 반환합니다.

## 13.2.6. 공통 추정기 검사(개발자용)

추정기가 배열 API를 지원함을 나타내려면 추정기의 태그 집합에 `array_api_support` 태그를 추가하세요. 그러면 공통 테스트의 일부로 전용 검사가 활성화되어, 일반 NumPy 입력과 배열 API 입력을 사용할 때 추정기의 결과가 같은지 확인합니다.

이 검사를 실행하려면 테스트 환경에 [array-api-strict](https://data-apis.org/array-api-strict/)를 설치해야 합니다. 이를 통해 GPU 없이 검사를 실행할 수 있습니다. 실제 GPU 장치에서 검사를 실행하려면 [PyTorch](https://pytorch.org/), [CuPy](https://cupy.dev/), [dpnp](https://intelpython.github.io/dpnp/) 중 하나 이상도 설치해야 하고 호환되는 GPU 하드웨어가 있어야 합니다. CUDA, MPS, Intel GPU 백엔드에는 서로 다른 하드웨어가 필요하므로 전체 GPU 검사는 여러 머신에 나누어질 것으로 예상됩니다. 실행할 수 없거나 의존성이 누락된 검사는 자동으로 건너뜁니다. 따라서 어떤 검사를 건너뛰는지 보려면 `-v` 플래그를 사용해 테스트를 실행하는 것이 중요합니다.

```console
$ pip install array-api-strict  # and other libraries as needed
$ pytest -k "array_api" -v
```

`array-api-strict`에 대해 scikit-learn 테스트를 실행하면, 시뮬레이션된 비 CPU 장치를 사용해 여러 장치 입력 처리와 관련된 대부분의 코드 문제를 드러내는 데 도움이 됩니다. 이를 통해 배열 API 관련 코드의 빠른 반복 개발과 디버깅이 가능합니다.

하지만 실제 GPU 장치에 할당된 PyTorch, CuPy, dpnp 입력을 완전히 처리하는지 확인하려면 해당 라이브러리와 하드웨어에 대해 테스트를 실행해야 합니다. CUDA의 경우 [Google Colab](https://gist.github.com/EdAbati/ff3bdc06bafeb92452b3740686cc8d7c)을 사용하거나 풀 리퀘스트에서 CI 인프라를 활용해 달성할 수 있습니다. CUDA와 Intel GPU 테스트는 메인테이너가 수동으로 시작합니다. PyTorch XPU와 dpnp를 위한 Intel GPU 테스트는 전용 자체 호스팅 러너에서 실행됩니다: [probabl-ai/scikit-learn-intel-workflow](https://github.com/probabl-ai/scikit-learn-intel-workflow).

## 13.2.7. 참고

### 13.2.7.1. MPS 장치 지원에 관한 참고 사항

macOS에서 PyTorch는 Metal Performance Shaders(MPS)를 사용해 하드웨어 가속기(예: M1 또는 M2 칩의 내장 GPU 구성 요소)에 접근할 수 있습니다. 하지만 작성 시점 기준으로 PyTorch의 MPS 장치 지원은 불완전합니다. 자세한 내용은 다음 github 이슈를 참고하세요.

- <https://github.com/pytorch/pytorch/issues/77764>

PyTorch에서 MPS 지원을 활성화하려면 테스트를 실행하기 전에 환경 변수 `PYTORCH_ENABLE_MPS_FALLBACK=1`을 설정하세요.

```console
$ PYTORCH_ENABLE_MPS_FALLBACK=1 pytest -k "array_api" -v
```

작성 시점 기준으로 모든 scikit-learn 테스트가 통과할 것이지만, 계산 속도가 반드시 CPU 장치보다 더 좋은 것은 아닙니다.

### 13.2.7.2. `float64` 장치 지원에 관한 참고 사항

scikit-learn 안의 특정 연산은 오버플로를 방지하고 정확성을 보장하기 위해 부동소수점 값에 대한 연산을 자동으로 `float64` 정밀도로 수행합니다(예: [`metrics.pairwise.euclidean_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.euclidean_distances.html#sklearn.metrics.pairwise.euclidean_distances "(sklref에서)"), [`preprocessing.StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")). 하지만 MPS의 PyTorch([MPS 장치 지원에 관한 참고 사항](#mps-support) 참고)와 PyTorch XPU나 dpnp를 사용하는 일부 Intel GPU 장치처럼 배열 네임스페이스와 장치의 특정 조합은 `float64` 데이터 타입을 지원하지 않습니다. 이런 경우 scikit-learn은 대신 `float32` 데이터 타입을 사용합니다. 이로 인해 배열 API 디스패치를 사용하지 않거나 `float64`를 지원하는 장치를 사용하는 것과 비교해 동작이 달라질 수 있습니다(보통 수치적으로 불안정한 결과).

### 13.2.7.3. XPU 장치 지원에 관한 참고 사항

XPU는 Intel GPU를 가리키는 PyTorch의 장치 이름입니다. PyTorch XPU 지원은 PyTorch >= 2.12에서만 사용할 수 있습니다. 자세한 호환성 정보와 설정 지침은 [PyTorch XPU 문서](https://docs.pytorch.org/docs/stable/notes/get_start_xpu.html)를 참고하세요.

이전 버전에는 scikit-learn 관련 워크로드에서 XPU 장치를 사용할 때 심각한 정확성 또는 성능 버그가 있는 것으로 알려져 있으므로 PyTorch 2.15 이상을 강력히 권장합니다.

[dpnp](https://intelpython.github.io/dpnp/)도 PyTorch와 독립적으로 SYCL을 통해 Intel GPU에서 실행됩니다. 드라이버 설정은 위 표의 dpnp 설치 링크를 참고하세요.
