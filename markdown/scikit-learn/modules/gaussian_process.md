<!-- 원문: https://scikit-learn.org/stable/modules/gaussian_process.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.7. 가우스 과정

**가우스 과정(GP)**은 *회귀* 문제와 *확률적 분류* 문제를 푸는 데 사용되는 비모수적 지도 학습 방법입니다.

가우스 과정의 장점은 다음과 같습니다.

- 예측이 관측값을 보간합니다(적어도 정칙 커널의 경우).
- 예측이 확률적(가우스)이므로 경험적 신뢰 구간을 계산하고, 이를 바탕으로 관심 영역에서 예측을 다시 적합할지(온라인 적합, 적응적 적합) 결정할 수 있습니다.
- 다재다능합니다. 여러 [커널](#gp-kernels)을 지정할 수 있습니다. 일반적인 커널이 제공되지만 사용자 정의 커널을 지정할 수도 있습니다.

가우스 과정의 단점은 다음과 같습니다.

- scikit-learn의 구현은 희소하지 않습니다. 즉 예측을 수행하는 데 전체 샘플/특성 정보를 사용합니다.
- 고차원 공간, 즉 특성 수가 수십 개를 넘을 때 효율이 떨어집니다.

## 1.7.1. 가우스 과정 회귀(GPR)

[`GaussianProcessRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessRegressor.html#sklearn.gaussian_process.GaussianProcessRegressor "(sklref에서)")는 회귀용 가우스 과정(GP)을 구현합니다. 이를 위해 GP의 사전 분포를 지정해야 합니다. GP는 이 사전 분포와 훈련 샘플에 기반한 가능도 함수를 결합합니다. 예측할 때 평균과 표준 편차를 출력으로 제공하므로 예측에 확률적으로 접근할 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gpr_noisy_targets_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpr_noisy_targets_002.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_noisy_targets.html)

사전 평균은 상수 0(`normalize_y=False`인 경우) 또는 훈련 데이터의 평균(`normalize_y=True`인 경우)으로 가정합니다. 사전 분포의 공분산은 [커널](#gp-kernels) 객체를 전달해 지정합니다. 커널의 하이퍼파라미터는 [`GaussianProcessRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessRegressor.html#sklearn.gaussian_process.GaussianProcessRegressor "(sklref에서)")를 학습시킬 때 전달된 `optimizer`에 기반해 로그 주변 가능도(LML)를 최대화함으로써 최적화됩니다. LML에는 국소 최적점이 여러 개 있을 수 있으므로 `n_restarts_optimizer`를 지정해 옵티마이저를 반복해서 시작할 수 있습니다. 첫 번째 실행은 항상 커널의 초기 하이퍼파라미터 값에서 시작하고, 이후 실행은 허용된 값의 범위에서 무작위로 선택된 하이퍼파라미터 값에서 시작합니다. 초기 하이퍼파라미터를 고정하려면 옵티마이저로 `None`을 전달하면 됩니다.

타깃의 잡음 수준은 `alpha` 매개변수를 통해 전역 스칼라 또는 데이터 포인트별로 지정할 수 있습니다. 적당한 잡음 수준은 커널 행렬의 대각에 더해져 사실상 티호노프 규제로 구현되므로, 학습 중 수치적 불안정성을 다루는 데도 도움이 될 수 있습니다. 잡음 수준을 명시적으로 지정하는 대신 커널에 [`WhiteKernel`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.WhiteKernel.html#sklearn.gaussian_process.kernels.WhiteKernel "(sklref에서)") 성분을 포함하면 데이터에서 전역 잡음 수준을 추정할 수 있습니다(아래 예제 참고). 아래 그림은 `alpha` 매개변수를 설정해 잡음이 있는 타깃을 처리한 효과를 보여 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gpr_noisy_targets_003.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpr_noisy_targets_003.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_noisy_targets.html)

구현은 [[RW2006]](#rw2006)의 알고리즘 2.1에 기반합니다. [`GaussianProcessRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessRegressor.html#sklearn.gaussian_process.GaussianProcessRegressor "(sklref에서)")는 표준 scikit-learn 추정기의 API에 더해 다음을 제공합니다.

- 사전 학습 없이 예측할 수 있습니다(GP 사전 분포에 기반)
- 주어진 입력에서 GPR(사전 또는 사후)로부터 추출한 샘플을 평가하는 추가 메서드 `sample_y(X)`를 제공합니다
- 마르코프 연쇄 몬테카를로 등 하이퍼파라미터를 선택하는 다른 방법에 외부에서 사용할 수 있는 `log_marginal_likelihood(theta)` 메서드를 제공합니다.

예제

- [Gaussian Processes regression: basic introductory example](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_noisy_targets.html#sphx-glr-auto-examples-gaussian-process-plot-gpr-noisy-targets-py "(sklref에서)")
- [Ability of Gaussian process regression (GPR) to estimate data noise-level](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_noisy.html#sphx-glr-auto-examples-gaussian-process-plot-gpr-noisy-py "(sklref에서)")
- [Comparison of kernel ridge and Gaussian process regression](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_compare_gpr_krr.html#sphx-glr-auto-examples-gaussian-process-plot-compare-gpr-krr-py "(sklref에서)")
- [Forecasting of CO2 level on Mona Loa dataset using Gaussian process regression (GPR)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_co2.html#sphx-glr-auto-examples-gaussian-process-plot-gpr-co2-py "(sklref에서)")

## 1.7.2. 가우스 과정 분류(GPC)

[`GaussianProcessClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessClassifier.html#sklearn.gaussian_process.GaussianProcessClassifier "(sklref에서)")는 분류용, 더 구체적으로는 테스트 예측이 클래스 확률의 형태를 띠는 확률적 분류용 가우스 과정(GP)을 구현합니다. GaussianProcessClassifier는 잠재 함수 \(f\)에 GP 사전 분포를 두고, 이를 연결 함수 \(\pi\)로 압축해 확률적 분류를 얻습니다. 잠재 함수 \(f\)는 이른바 장애(nuisance) 함수로, 그 값은 관측되지 않으며 그 자체로는 중요하지 않습니다. 그 목적은 모델을 편리하게 정식화하는 것이며, \(f\)는 예측하는 동안 제거됩니다(적분으로 소거). [`GaussianProcessClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessClassifier.html#sklearn.gaussian_process.GaussianProcessClassifier "(sklref에서)")는 로지스틱 연결 함수를 구현하는데, 이 함수의 적분은 해석적으로 계산할 수 없지만 이진 분류의 경우 쉽게 근사할 수 있습니다.

회귀 설정과 달리, 이산적인 클래스 레이블에는 가우스 가능도가 적합하지 않으므로 GP 사전 분포를 사용하더라도 잠재 함수 \(f\)의 사후 분포는 가우스 분포가 아닙니다. 대신 로지스틱 연결 함수(로짓)에 해당하는 비가우스 가능도를 사용합니다. GaussianProcessClassifier는 라플라스 근사에 기반해 비가우스 사후 분포를 가우스 분포로 근사합니다. 자세한 내용은 [[RW2006]](#rw2006)의 3장에서 찾을 수 있습니다.

GP 사전 평균은 0으로 가정합니다. 사전 분포의 공분산은 [커널](#gp-kernels) 객체를 전달해 지정합니다. 커널의 하이퍼파라미터는 GaussianProcessRegressor를 학습시키는 동안 전달된 `optimizer`에 기반해 로그 주변 가능도(LML)를 최대화함으로써 최적화됩니다. LML에는 국소 최적점이 여러 개 있을 수 있으므로 `n_restarts_optimizer`를 지정해 옵티마이저를 반복해서 시작할 수 있습니다. 첫 번째 실행은 항상 커널의 초기 하이퍼파라미터 값에서 시작하고, 이후 실행은 허용된 값의 범위에서 무작위로 선택된 하이퍼파라미터 값에서 시작합니다. 초기 하이퍼파라미터를 고정하려면 옵티마이저로 `None`을 전달하면 됩니다.

어떤 시나리오에서는 잠재 함수 \(f\)에 관한 정보(즉 [[RW2006]](#rw2006)의 식 (3.21)과 (3.24)에 설명된 평균 \(\bar{f_*}\)와 분산 \(\text{Var}[f_*]\))가 필요합니다. [`GaussianProcessClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessClassifier.html#sklearn.gaussian_process.GaussianProcessClassifier "(sklref에서)")는 `latent_mean_and_variance` 메서드를 통해 이 값들에 접근할 수 있게 해 줍니다.

[`GaussianProcessClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessClassifier.html#sklearn.gaussian_process.GaussianProcessClassifier "(sklref에서)")는 일대다 또는 일대일 기반의 훈련과 예측을 수행해 다중 클래스 분류를 지원합니다. 일대다에서는 각 클래스에 대해 이진 가우스 과정 분류기 하나를 학습시키며, 이 분류기는 해당 클래스를 나머지와 분리하도록 훈련됩니다. “one_vs_one”에서는 각 클래스 쌍에 대해 이진 가우스 과정 분류기 하나를 학습시키며, 이 분류기는 그 두 클래스를 분리하도록 훈련됩니다. 이 이진 예측기들의 예측을 결합해 다중 클래스 예측을 만듭니다. 자세한 내용은 [다중 클래스 분류](multiclass.md#multiclass) 절을 참고하세요.

가우스 과정 분류의 경우 “one_vs_one”은 전체 데이터셋에 대한 더 적은 문제를 푸는 대신 전체 훈련 세트의 부분 집합만 관련된 많은 문제를 풀면 되므로 계산 비용이 더 적을 수 있습니다. 가우스 과정 분류는 데이터셋 크기의 세제곱에 비례해 증가하므로 상당히 더 빠를 수 있습니다. 하지만 “one_vs_one”은 확률 추정의 예측을 지원하지 않고 일반 예측만 지원합니다. 또한 [`GaussianProcessClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.GaussianProcessClassifier.html#sklearn.gaussian_process.GaussianProcessClassifier "(sklref에서)")는 내부적으로 진정한 다중 클래스 라플라스 근사를 (아직) 구현하지 않으며, 위에서 설명했듯이 내부적으로 여러 이진 분류 작업을 풀고 일대다 또는 일대일로 결합하는 방식에 기반합니다.

## 1.7.3. GPC 예제

### 1.7.3.1. GPC를 사용한 확률적 예측

이 예제는 하이퍼파라미터를 다르게 선택했을 때 RBF 커널에 대한 GPC의 예측 확률을 보여 줍니다. 첫 번째 그림은 임의로 선택한 하이퍼파라미터를 사용한 GPC와, 최대 로그 주변 가능도(LML)에 해당하는 하이퍼파라미터를 사용한 GPC의 예측 확률을 보여 줍니다.

LML을 최적화해 선택한 하이퍼파라미터는 LML이 훨씬 더 크지만, 테스트 데이터의 로그 손실로 보면 성능이 약간 더 나쁩니다. 그림은 그 이유가 클래스 경계에서 클래스 확률이 가파르게 변하지만(이는 좋은 점입니다) 클래스 경계에서 멀리 떨어진 곳에서는 예측 확률이 0.5에 가깝기(이는 나쁜 점입니다) 때문임을 보여 줍니다. 이 바람직하지 않은 효과는 GPC가 내부적으로 사용하는 라플라스 근사 때문에 생깁니다.

두 번째 그림은 커널 하이퍼파라미터의 여러 선택에 대한 로그 주변 가능도를 보여 주며, 첫 번째 그림에서 사용한 하이퍼파라미터의 두 가지 선택을 검은 점으로 강조합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gpc_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpc_001.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpc.html)

[![../../../../scikit-learn/_images/sphx_glr_plot_gpc_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpc_002.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpc.html)

### 1.7.3.2. XOR 데이터셋에서의 GPC 예시

이 예제는 XOR 데이터에서의 GPC를 보여 줍니다. 정상적이고 등방적인 커널([`RBF`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.RBF.html#sklearn.gaussian_process.kernels.RBF "(sklref에서)"))과 비정상 커널([`DotProduct`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.DotProduct.html#sklearn.gaussian_process.kernels.DotProduct "(sklref에서)"))을 비교합니다. 이 특정 데이터셋에서는 클래스 경계가 선형이고 좌표축과 일치하므로 [`DotProduct`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.DotProduct.html#sklearn.gaussian_process.kernels.DotProduct "(sklref에서)") 커널이 훨씬 더 좋은 결과를 얻습니다. 하지만 실제로는 [`RBF`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.RBF.html#sklearn.gaussian_process.kernels.RBF "(sklref에서)") 같은 정상 커널이 더 좋은 결과를 얻는 경우가 많습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gpc_xor_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpc_xor_001.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpc_xor.html)

### 1.7.3.3. iris 데이터셋에서의 가우스 과정 분류(GPC)

이 예제는 iris 데이터셋의 2차원 버전에서 등방 RBF 커널과 비등방 RBF 커널에 대한 GPC의 예측 확률을 보여 줍니다. 이는 GPC를 이진이 아닌 분류에 적용할 수 있음을 보여 줍니다. 비등방 RBF 커널은 두 특성 차원에 서로 다른 길이 척도를 할당해 약간 더 큰 로그 주변 가능도를 얻습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gpc_iris_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpc_iris_001.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpc_iris.html)

## 1.7.4. 가우스 과정의 커널

커널(GP의 맥락에서는 “공분산 함수”라고도 함)은 GP의 사전 분포와 사후 분포의 모양을 결정하는 GP의 핵심 요소입니다. 커널은 두 데이터 포인트의 “유사도”를 정의하고, 비슷한 데이터 포인트의 타깃값도 비슷해야 한다는 가정과 결합함으로써 학습할 함수에 대한 가정을 인코딩합니다. 커널은 두 범주로 구분할 수 있습니다. 정상 커널은 두 데이터 포인트의 절댓값이 아니라 거리에만 의존하므로(\(k(x_i, x_j)= k(d(x_i, x_j))\)) 입력 공간의 평행 이동에 불변인 반면, 비정상 커널은 데이터 포인트의 구체적인 값에도 의존합니다. 정상 커널은 다시 등방 커널과 비등방 커널로 나눌 수 있으며, 등방 커널은 입력 공간의 회전에도 불변입니다. 자세한 내용은 [[RW2006]](#rw2006)의 4장을 참고하세요. [이 예제](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_on_structured_data.html#sphx-glr-auto-examples-gaussian-process-plot-gpr-on-structured-data-py "(sklref에서)")는 이산 데이터에 사용자 정의 커널을 정의하는 방법을 보여 줍니다. 여러 커널을 가장 잘 결합하는 방법에 관한 지침은 [[Duv2014]](#duv2014)를 참고하세요.

가우스 과정 커널 API

[`Kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Kernel.html#sklearn.gaussian_process.kernels.Kernel "(sklref에서)")의 주된 용도는 데이터 포인트 사이의 GP 공분산을 계산하는 것입니다. 이를 위해 커널의 `__call__` 메서드를 호출할 수 있습니다. 이 메서드는 2차원 배열 X에 있는 모든 데이터 포인트 쌍의 “자기 공분산”이나, 2차원 배열 X의 데이터 포인트와 2차원 배열 Y의 데이터 포인트의 모든 조합에 대한 “교차 공분산”을 계산하는 데 사용할 수 있습니다. ([`WhiteKernel`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.WhiteKernel.html#sklearn.gaussian_process.kernels.WhiteKernel "(sklref에서)")을 제외한) 모든 커널 k에 대해 다음 항등식이 성립합니다. `k(X) == K(X, Y=X)`

자기 공분산의 대각만 사용하는 경우 커널의 `diag()` 메서드를 호출할 수 있으며, 이는 `__call__`의 동등한 호출보다 계산 효율이 더 좋습니다. `np.diag(k(X, X)) == k.diag(X)`

커널은 하이퍼파라미터의 벡터 \(\theta\)로 매개변수화됩니다. 이 하이퍼파라미터는 예를 들어 커널의 길이 척도나 주기성을 제어할 수 있습니다(아래 참고). 모든 커널은 `__call__` 메서드에서 `eval_gradient=True`로 설정해 \(log(\theta)\)에 대한 커널 자기 공분산의 해석적 그레이디언트를 계산할 수 있습니다. 즉 `(len(X), len(X), len(theta))` 배열이 반환되며, 항목 `[i, j, l]`은 \(\frac{\partial k_\theta(x_i, x_j)}{\partial log(\theta_l)}\)을 담습니다. 이 그레이디언트는 가우스 과정(회귀기와 분류기 모두)이 로그 주변 가능도의 그레이디언트를 계산하는 데 사용하고, 이는 다시 경사 상승법으로 로그 주변 가능도를 최대화하는 \(\theta\) 값을 결정하는 데 사용됩니다. 커널 인스턴스를 만들 때 각 하이퍼파라미터의 초깃값과 경계를 지정해야 합니다. \(\theta\)의 현재 값은 커널 객체의 `theta` 프로퍼티로 읽고 설정할 수 있습니다. 또한 하이퍼파라미터의 경계는 커널의 `bounds` 프로퍼티로 접근할 수 있습니다. 두 프로퍼티(theta와 bounds)는 모두 내부에서 사용하는 값을 로그 변환한 값을 반환합니다. 보통 그런 값이 그레이디언트 기반 최적화에 더 적합하기 때문입니다. 각 하이퍼파라미터의 명세는 해당 커널에 [`Hyperparameter`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Hyperparameter.html#sklearn.gaussian_process.kernels.Hyperparameter "(sklref에서)") 인스턴스 형태로 저장됩니다. 이름이 “x”인 하이퍼파라미터를 사용하는 커널에는 self.x 어트리뷰트와 self.x_bounds 어트리뷰트가 있어야 합니다.

모든 커널의 추상 베이스 클래스는 [`Kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Kernel.html#sklearn.gaussian_process.kernels.Kernel "(sklref에서)")입니다. Kernel은 [`BaseEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.base.BaseEstimator.html#sklearn.base.BaseEstimator "(sklref에서)")와 비슷한 인터페이스를 구현하며 `get_params()`, `set_params()`, `clone()` 메서드를 제공합니다. 따라서 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")이나 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)") 같은 메타 추정기를 통해서도 커널 값을 설정할 수 있습니다. (커널 연산자를 적용해 생기는, 아래 참고) 커널의 중첩 구조 때문에 커널 매개변수의 이름이 비교적 복잡해질 수 있습니다. 일반적으로 이항 커널 연산자에서 왼쪽 피연산자의 매개변수에는 `k1__` 접두사가, 오른쪽 피연산자의 매개변수에는 `k2__` 접두사가 붙습니다. 추가 편의 메서드인 `clone_with_theta(theta)`는 하이퍼파라미터를 `theta`로 설정한 커널의 복제본을 반환합니다. 예를 들면 다음과 같습니다.

```python
>>> from sklearn.gaussian_process.kernels import ConstantKernel, RBF
>>> kernel = ConstantKernel(constant_value=1.0, constant_value_bounds=(0.0, 10.0)) * RBF(length_scale=0.5, length_scale_bounds=(0.0, 10.0)) + RBF(length_scale=2.0, length_scale_bounds=(0.0, 10.0))
>>> for hyperparameter in kernel.hyperparameters: print(hyperparameter)
Hyperparameter(name='k1__k1__constant_value', value_type='numeric', bounds=array([[ 0., 10.]]), n_elements=1, fixed=False)
Hyperparameter(name='k1__k2__length_scale', value_type='numeric', bounds=array([[ 0., 10.]]), n_elements=1, fixed=False)
Hyperparameter(name='k2__length_scale', value_type='numeric', bounds=array([[ 0., 10.]]), n_elements=1, fixed=False)
>>> params = kernel.get_params()
>>> for key in sorted(params): print("%s : %s" % (key, params[key]))
k1 : 1**2 * RBF(length_scale=0.5)
k1__k1 : 1**2
k1__k1__constant_value : 1.0
k1__k1__constant_value_bounds : (0.0, 10.0)
k1__k2 : RBF(length_scale=0.5)
k1__k2__length_scale : 0.5
k1__k2__length_scale_bounds : (0.0, 10.0)
k2 : RBF(length_scale=2)
k2__length_scale : 2.0
k2__length_scale_bounds : (0.0, 10.0)
>>> print(kernel.theta)  # Note: log-transformed
[ 0.         -0.69314718  0.69314718]
>>> print(kernel.bounds)  # Note: log-transformed
[[      -inf 2.30258509]
[      -inf 2.30258509]
[      -inf 2.30258509]]
```

모든 가우스 과정 커널은 [`sklearn.metrics.pairwise`](https://scikit-learn.org/stable/api/sklearn.metrics.html "(sklref에서)")와 상호 운용할 수 있습니다. [`Kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Kernel.html#sklearn.gaussian_process.kernels.Kernel "(sklref에서)") 서브클래스의 인스턴스를 [`sklearn.metrics.pairwise`](https://scikit-learn.org/stable/api/sklearn.metrics.html "(sklref에서)")의 `pairwise_kernels`에 `metric`으로 전달할 수 있습니다. 반대로 래퍼 클래스 [`PairwiseKernel`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.PairwiseKernel.html#sklearn.gaussian_process.kernels.PairwiseKernel "(sklref에서)")을 사용하면 pairwise의 커널 함수를 GP 커널로 사용할 수 있습니다. 유일한 주의 사항은 하이퍼파라미터의 그레이디언트가 해석적이 아니라 수치적이며, 그 커널들은 모두 등방 거리만 지원한다는 것입니다. `gamma` 매개변수는 하이퍼파라미터로 간주되며 최적화될 수 있습니다. 다른 커널 매개변수는 초기화할 때 직접 설정되고 고정됩니다.

### 1.7.4.1. 기본 커널

[`ConstantKernel`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.ConstantKernel.html#sklearn.gaussian_process.kernels.ConstantKernel "(sklref에서)") 커널은 [`Product`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Product.html#sklearn.gaussian_process.kernels.Product "(sklref에서)") 커널의 일부로 사용해 다른 인자(커널)의 크기를 스케일링하거나, [`Sum`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Sum.html#sklearn.gaussian_process.kernels.Sum "(sklref에서)") 커널의 일부로 사용해 가우스 과정의 평균을 수정할 수 있습니다. 매개변수 \(constant\_value\)에 의존합니다. 다음과 같이 정의됩니다.

\[k(x_i, x_j) = constant\_value \;\forall\; x_i, x_j\]

[`WhiteKernel`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.WhiteKernel.html#sklearn.gaussian_process.kernels.WhiteKernel "(sklref에서)") 커널의 주된 사용 사례는 합 커널의 일부로서 신호의 잡음 성분을 설명하는 것입니다. 그 매개변수 \(noise\_level\)을 조정하는 것은 잡음 수준을 추정하는 것에 해당합니다. 다음과 같이 정의됩니다.

\[k(x_i, x_j) = noise\_level \text{ if } x_i == x_j \text{ else } 0\]

### 1.7.4.2. 커널 연산자

커널 연산자는 기본 커널 한 개나 두 개를 받아 새로운 커널로 결합합니다. [`Sum`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Sum.html#sklearn.gaussian_process.kernels.Sum "(sklref에서)") 커널은 두 커널 \(k_1\)과 \(k_2\)를 받아 \(k_{sum}(X, Y) = k_1(X, Y) + k_2(X, Y)\)로 결합합니다. [`Product`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Product.html#sklearn.gaussian_process.kernels.Product "(sklref에서)") 커널은 두 커널 \(k_1\)과 \(k_2\)를 받아 \(k_{product}(X, Y) = k_1(X, Y) * k_2(X, Y)\)로 결합합니다. [`Exponentiation`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Exponentiation.html#sklearn.gaussian_process.kernels.Exponentiation "(sklref에서)") 커널은 기본 커널 하나와 스칼라 매개변수 \(p\)를 받아 \(k_{exp}(X, Y) = k(X, Y)^p\)로 결합합니다. Kernel 객체에는 매직 메서드 `__add__`, `__mul___`, `__pow__`가 재정의되어 있으므로, 예를 들어 `Sum(RBF(), RBF())`의 단축 표기로 `RBF() + RBF()`를 사용할 수 있습니다.

### 1.7.4.3. 방사 기저 함수(RBF) 커널

[`RBF`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.RBF.html#sklearn.gaussian_process.kernels.RBF "(sklref에서)") 커널은 정상 커널입니다. “제곱 지수” 커널로도 알려져 있습니다. 길이 척도 매개변수 \(l>0\)으로 매개변수화되며, 이 매개변수는 스칼라(커널의 등방 변형)이거나 입력 \(x\)와 차원 수가 같은 벡터(커널의 비등방 변형)일 수 있습니다. 커널은 다음과 같습니다.

\[k(x_i, x_j) = \text{exp}\left(- \frac{d(x_i, x_j)^2}{2l^2} \right)\]

여기서 \(d(\cdot, \cdot)\)는 유클리드 거리입니다. 이 커널은 무한히 미분 가능하므로, 이 커널을 공분산 함수로 사용하는 GP는 모든 차수의 평균 제곱 도함수를 가지며 따라서 매우 매끄럽습니다. RBF 커널에서 얻은 GP의 사전 분포와 사후 분포는 다음 그림에 나와 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gpr_prior_posterior_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpr_prior_posterior_001.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_prior_posterior.html)

### 1.7.4.4. Matérn 커널

[`Matern`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.Matern.html#sklearn.gaussian_process.kernels.Matern "(sklref에서)") 커널은 정상 커널이며 [`RBF`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.RBF.html#sklearn.gaussian_process.kernels.RBF "(sklref에서)") 커널을 일반화한 것입니다. 결과 함수의 매끄러움을 제어하는 추가 매개변수 \(\nu\)가 있습니다. 길이 척도 매개변수 \(l>0\)으로 매개변수화되며, 이 매개변수는 스칼라(커널의 등방 변형)이거나 입력 \(x\)와 차원 수가 같은 벡터(커널의 비등방 변형)일 수 있습니다.

Matérn 커널의 수학적 구현

커널은 다음과 같습니다.

\[k(x_i, x_j) = \frac{1}{\Gamma(\nu)2^{\nu-1}}\Bigg(\frac{\sqrt{2\nu}}{l} d(x_i , x_j )\Bigg)^\nu K_\nu\Bigg(\frac{\sqrt{2\nu}}{l} d(x_i , x_j )\Bigg),\]

여기서 \(d(\cdot,\cdot)\)는 유클리드 거리이고, \(K_\nu(\cdot)\)는 수정 베셀 함수이며, \(\Gamma(\cdot)\)는 감마 함수입니다. \(\nu\rightarrow\infty\)이면 Matérn 커널은 RBF 커널로 수렴합니다. \(\nu = 1/2\)이면 Matérn 커널은 절대 지수 커널과 같아집니다. 즉 다음과 같습니다.

\[k(x_i, x_j) = \exp \Bigg(- \frac{1}{l} d(x_i , x_j ) \Bigg) \quad \quad \nu= \tfrac{1}{2}\]

특히 \(\nu = 3/2\)인 경우

\[k(x_i, x_j) = \Bigg(1 + \frac{\sqrt{3}}{l} d(x_i , x_j )\Bigg) \exp \Bigg(-\frac{\sqrt{3}}{l} d(x_i , x_j ) \Bigg) \quad \quad \nu= \tfrac{3}{2}\]

그리고 \(\nu = 5/2\)인 경우는

\[k(x_i, x_j) = \Bigg(1 + \frac{\sqrt{5}}{l} d(x_i , x_j ) +\frac{5}{3l^2} d(x_i , x_j )^2 \Bigg) \exp \Bigg(-\frac{\sqrt{5}}{l} d(x_i , x_j ) \Bigg) \quad \quad \nu= \tfrac{5}{2}\]

(RBF 커널이 가정하는 것처럼) 무한히 미분 가능하지는 않지만 적어도 한 번(\(\nu = 3/2\)) 또는 두 번(\(\nu = 5/2\)) 미분 가능한 함수를 학습할 때 널리 쓰이는 선택입니다.

\(\nu\)로 학습된 함수의 매끄러움을 제어할 수 있는 유연성 덕분에 실제 기저 함수 관계의 성질에 맞출 수 있습니다.

Matérn 커널에서 얻은 GP의 사전 분포와 사후 분포는 다음 그림에 나와 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gpr_prior_posterior_005.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpr_prior_posterior_005.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_prior_posterior.html)

Matérn 커널의 여러 변형에 관한 자세한 내용은 [[RW2006]](#rw2006), 84쪽을 참고하세요.

### 1.7.4.5. 유리 이차 커널

[`RationalQuadratic`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.RationalQuadratic.html#sklearn.gaussian_process.kernels.RationalQuadratic "(sklref에서)") 커널은 특성 길이 척도가 서로 다른 [`RBF`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.RBF.html#sklearn.gaussian_process.kernels.RBF "(sklref에서)") 커널들의 스케일 혼합(무한 합)으로 볼 수 있습니다. 길이 척도 매개변수 \(l>0\)과 스케일 혼합 매개변수 \(\alpha>0\)으로 매개변수화됩니다. 현재는 \(l\)이 스칼라인 등방 변형만 지원됩니다. 커널은 다음과 같습니다.

\[k(x_i, x_j) = \left(1 + \frac{d(x_i, x_j)^2}{2\alpha l^2}\right)^{-\alpha}\]

[`RationalQuadratic`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.RationalQuadratic.html#sklearn.gaussian_process.kernels.RationalQuadratic "(sklref에서)") 커널에서 얻은 GP의 사전 분포와 사후 분포는 다음 그림에 나와 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gpr_prior_posterior_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpr_prior_posterior_002.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_prior_posterior.html)

### 1.7.4.6. Exp-Sine-Squared 커널

[`ExpSineSquared`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.ExpSineSquared.html#sklearn.gaussian_process.kernels.ExpSineSquared "(sklref에서)") 커널을 사용하면 주기 함수를 모델링할 수 있습니다. 길이 척도 매개변수 \(l>0\)과 주기성 매개변수 \(p>0\)으로 매개변수화됩니다. 현재는 \(l\)이 스칼라인 등방 변형만 지원됩니다. 커널은 다음과 같습니다.

\[k(x_i, x_j) = \text{exp}\left(- \frac{ 2\sin^2(\pi d(x_i, x_j) / p) }{ l^ 2} \right)\]

ExpSineSquared 커널에서 얻은 GP의 사전 분포와 사후 분포는 다음 그림에 나와 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gpr_prior_posterior_003.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpr_prior_posterior_003.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_prior_posterior.html)

### 1.7.4.7. 내적(Dot-Product) 커널

[`DotProduct`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.DotProduct.html#sklearn.gaussian_process.kernels.DotProduct "(sklref에서)") 커널은 비정상 커널이며, 선형 회귀에서 \(x_d (d = 1, . . . , D)\)의 계수에 \(N(0, 1)\) 사전 분포를, 편향에 \(N(0, \sigma_0^2)\) 사전 분포를 두어 얻을 수 있습니다. [`DotProduct`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.DotProduct.html#sklearn.gaussian_process.kernels.DotProduct "(sklref에서)") 커널은 원점을 중심으로 한 좌표의 회전에는 불변이지만 평행 이동에는 불변이 아닙니다. 매개변수 \(\sigma_0^2\)으로 매개변수화됩니다. \(\sigma_0^2 = 0\)이면 이 커널을 동차 선형 커널이라고 하고, 그렇지 않으면 비동차입니다. 커널은 다음과 같습니다.

\[k(x_i, x_j) = \sigma_0 ^ 2 + x_i \cdot x_j\]

[`DotProduct`](https://scikit-learn.org/stable/modules/generated/sklearn.gaussian_process.kernels.DotProduct.html#sklearn.gaussian_process.kernels.DotProduct "(sklref에서)") 커널은 흔히 거듭제곱과 결합해 사용합니다. 지수가 2인 예는 다음 그림에 나와 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_gpr_prior_posterior_004.png.webp](../../../scikit-learn/_images/sphx_glr_plot_gpr_prior_posterior_004.png.webp)](https://scikit-learn.org/stable/auto_examples/gaussian_process/plot_gpr_prior_posterior.html)

### 1.7.4.8. 참고 문헌

[RW2006]
([1](#id1),[2](#id2),[3](#id3),[4](#id4),[5](#id6))

[Carl E. Rasmussen and Christopher K.I. Williams,
“Gaussian Processes for Machine Learning”,
MIT Press 2006](https://www.gaussianprocess.org/gpml/chapters/RW.pdf)

[[Duv2014](#id5)]

[David Duvenaud, “The Kernel Cookbook: Advice on Covariance functions”, 2014](https://www.cs.toronto.edu/~duvenaud/cookbook/)
