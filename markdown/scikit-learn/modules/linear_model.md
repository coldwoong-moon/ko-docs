<!-- 원문: https://scikit-learn.org/stable/modules/linear_model.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.1. 선형 모델

선형 모델은 매우 다양한 모델을 포괄하며, 대부분은 회귀기이지만 중요한 분류기도 있습니다. 이들의 공통점은 예측이 \(p=n_{\text{features}}\)개 특성의 선형 결합이거나 그 함수라는 것입니다. 이 선형 결합은 데이터에서 학습되며 계수 \(w\)로 매개변수화됩니다. 수학 표기로 예측값 \(\hat{y}\)는 다음과 같이 쓸 수 있습니다.

\[\hat{y}(w, x) = w_0 + w_1 x_1 + ... + w_p x_p\]

또는 더 일반적으로 어떤 역연결 함수 또는 응답 함수 \(h\)를 사용해 \(\hat{y}(w, x) = h(w_0 + w_1 x_1 + ...)\)로 쓸 수 있습니다. 이 모듈 전체에서 벡터 \(w = (w_1, ..., w_p)\)를 `coef_`로, \(w_0\)을 `intercept_`로 나타냅니다. 간결하게 하기 위해 선형 예측자를 다음과 같이 표기합니다.

\[Xw = w_0 + X \cdot w \,,\]

이 표기에는 절편 \(w_0\)이 포함됩니다. \(X\)를 1로 채운 열을 추가해 확장한 데이터 행렬로 생각해도 됩니다. scikit-learn의 구현에서는 메모리 사용량이 두 배가 되는 이 확장 행렬을 명시적으로 만드는 일을 가능한 한 피하려고 합니다. 페널티에 사용되는 계수의 노름에서는 절편이 항상 제외됩니다. 예를 들면 다음과 같습니다.

\[||w||_2^2 = w_1^2 + ... + w_p^2 \,.\]

모든 선형 모델이 공통된 선형 예측자를 사용하므로, `fit`에 전달된 `X`의 각 특성은 별도의 가법적 선형 항으로 기여합니다. 비선형 항과 특성의 상호작용은 아래 [다항 회귀](#polynomial-regression)에서 보여 주는 것처럼 전처리에서 추가해야 합니다. 또한 선형 모델을 학습시키기 전에 `X`를 표준화하는 것이 좋은 관행으로 여겨집니다.

일반화 선형 모델로 분류를 수행하려면 [로지스틱 회귀](#logistic-regression)를 참고하세요.

## 1.1.1. 보통 최소제곱

[`LinearRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html#sklearn.linear_model.LinearRegression "(sklref에서)")은 선형 예측자 \(Xw\)로 조건부 기댓값 \(E(y|X)\)를 예측합니다. 계수와 절편은 데이터셋에서 관측된 타깃과 선형 근사로 예측한 타깃 사이의 잔차 제곱합을 최소화하도록 적합됩니다. 수학적으로는 다음 최소제곱 문제를 풉니다.

\[\min_{w} || X w - y||_2^2\]

[![../../../../scikit-learn/_images/sphx_glr_plot_ols_ridge_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_ols_ridge_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_ols_ridge.html)

[`LinearRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html#sklearn.linear_model.LinearRegression "(sklref에서)")은 `fit` 메서드에서 인수 `X`, `y`, `sample_weight`를 받아 선형 모델의 계수 \(w\)를 `coef_` 어트리뷰트와 `intercept_` 어트리뷰트에 저장합니다:

```python
>>> from sklearn.linear_model import LinearRegression
>>> reg = LinearRegression()
>>> reg.fit([[0, 0], [1, 1], [2, 2]], [0, 1, 2])
LinearRegression()
>>> reg.coef_
array([0.5, 0.5])
>>> reg.intercept_
0.0
```

특성들이 상관되어 있으면, 예를 들어 설계 행렬 \(X\)의 일부 열이 근사적으로 선형 종속이면, 설계 행렬이 나쁜 조건(특이 행렬에 가까운 상태)이 되고, 그 결과 최소제곱 추정값이 관측된 타깃 \(y\)의 무작위 오차나 작은 변화에 매우 민감해져 추정된 계수의 분산이 크게 부풀게 됩니다. 이런 *다중공선성*(multicollinearity) 상황은 예를 들어 관찰 연구처럼 실험 설계 없이 데이터를 수집했을 때 발생할 수 있습니다.

가능한 해결책 하나는 [릿지 회귀](#ridge-regression)처럼 계수의 크기에 페널티를 추가하는 것입니다.

가중 최소제곱

샘플 가중치 \(s=\text{sample\_weight}\)가 있으면 [`LinearRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html#sklearn.linear_model.LinearRegression "(sklref에서)")은 가중 제곱 오차를 최소화합니다.

\[\min_{w} \sum_i s_i (X_i w - y_i)^2\]

OLS의 복잡도

밀집 `X`의 경우 최소제곱 해는 `SciPy lstsq`를 통해 \(X\)의 특잇값 분해를 사용하여 계산됩니다. 형상이 `(n, p)=(n_samples, n_features)`인 행렬 \(X\)에 대해 이 방법의 비용은 \(O(\max(n, p)\min(n, p)^2)\)입니다.

희소 `X`의 경우 최소제곱 문제는 반복 솔버 `SciPy lsqr`로 풉니다.

예제

- [Ordinary Least Squares and Ridge Regression](https://scikit-learn.org/stable/auto_examples/linear_model/plot_ols_ridge.html#sphx-glr-auto-examples-linear-model-plot-ols-ridge-py "(sklref에서)")

### 1.1.1.1. 비음수 최소제곱

모든 계수가 음수가 되지 않도록 제약할 수 있습니다. 계수가 물리적인 양이나 본래 음수가 아닌 양(예: 빈도수나 상품 가격)을 나타낼 때 유용할 수 있습니다. [`LinearRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html#sklearn.linear_model.LinearRegression "(sklref에서)")은 불리언 매개변수 `positive`를 받습니다. 이를 `True`로 설정하면 `SciPy nnls`를 통해 [비음수 최소제곱](https://en.wikipedia.org/wiki/Non-negative_least_squares)이 적용됩니다.

예제

- [Non-negative least squares](https://scikit-learn.org/stable/auto_examples/linear_model/plot_nnls.html#sphx-glr-auto-examples-linear-model-plot-nnls-py "(sklref에서)")

## 1.1.2. 릿지 회귀와 분류

### 1.1.2.1. 회귀

[`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)") 회귀는 \(\ell_2\)-노름 형태로 계수의 크기에 페널티를 부과해 [보통 최소제곱](#ordinary-least-squares)의 몇 가지 문제를 해결합니다. 릿지 계수는 페널티가 붙은 잔차 제곱합을 최소화합니다.

\[\min_{w} || X w - y||_2^2 + \alpha ||w||_2^2\]

페널티 강도 \(\alpha \geq 0\)은 추정된 계수의 축소 정도를 제어합니다. \(\alpha\) 값이 클수록 0 쪽으로 더 많이 축소됩니다. 이 축소는 추정된 계수에 편향을 일으키지만, 보통 최소제곱과 비교해 적어도 두 가지 장점이 있습니다. [[HK1970]](#hk1970)을 참고하세요.

- 추정된 계수가 공선성과 나쁜 조건에 더 강건해집니다.
- `alpha`를 적절히 선택하면 기대되는 표본 외 제곱 오차(*위험*)가 더 낮아집니다. 즉 기대되는 예측 정확도가 더 좋아집니다.

참고

**페널티와 특성 표준화**

Ridge는 계수의 크기에 페널티를 주므로 특성의 스케일이 중요합니다. 타깃에 비슷한 영향을 주더라도 값이 더 큰 특성은 계수가 더 작을 수 있고 페널티도 더 적게 받습니다. 특성을 [표준화](preprocessing.md#preprocessing-scaler)하면 특성 사이에 페널티를 더 비교하기 쉽게 만들 수 있습니다.

예제

한 나라의 도시 사이 거리(미터 단위, 보통 수천 단위)와 도시 사이 이동 시간(시간 단위, 보통 24보다 작음)이 타깃에 비슷한 영향을 준다면, 특성이 표준화되지 않았을 때 Ridge는 이동 시간의 계수를 더 많이 축소하는 경향이 있습니다.

가중 릿지 회귀

샘플 가중치 \(s=\text{sample\_weight}\)가 있으면 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")는 다음을 최소화합니다.

\[\min_{w} \sum_i s_i (X_i w - y_i)^2 + \alpha ||w||_2^2\]

[![../../../../scikit-learn/_images/sphx_glr_plot_ridge_path_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_ridge_path_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_ridge_path.html)

다른 선형 모델과 마찬가지로 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")는 `fit` 메서드에서 배열 `X`와 `y`를 받아 계수 \(w\)를 `coef_` 어트리뷰트에, \(w_0\)을 `intercept_`에 저장합니다:

```python
>>> from sklearn.linear_model import Ridge
>>> reg = Ridge(alpha=.5)
>>> reg.fit([[0, 0], [0, 0], [1, 1]], [0, .1, 1])
Ridge(alpha=0.5)
>>> reg.coef_
array([0.34545455, 0.34545455])
>>> reg.intercept_
np.float64(0.13636)
```

[`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)") 클래스는 최소화 문제를 풀기 위해 각기 장단점이 다른 여러 알고리즘을 구현합니다. 이들은 `solver` 매개변수로 제공됩니다. 선택을 쉽게 하기 위해 `solver="auto"` 옵션은 주어진 데이터와 설정에 적합한 솔버를 자동으로 선택합니다. `"lbfgs"`, `"cholesky"`, `"sparse_cg"` 솔버 중에서 선택합니다. [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")는 다음 표의 조건을 위에서 아래로 확인합니다. 조건이 참이면 해당 솔버를 선택합니다.

|  |  |
| --- | --- |
| **솔버** | **조건** |
| ‘lbfgs’ | `positive=True` 옵션이 지정되었습니다. |
| ‘cholesky’ | 입력 배열 X가 희소하지 않습니다. |
| ‘sparse_cg’ | 위의 조건이 하나도 충족되지 않습니다. |

릿지 솔버에 관한 세부 사항

`"cholesky"` 솔버와 `"sparse_cg"` 솔버는 `n_samples >= n_features`일 때 위에 제시된 원문제(primal) 형식을 사용합니다. 이는 미지수가 `n_features`개인 연립방정식을 푸는 것을 뜻합니다.

\[(X^T X + \alpha I) w = X^T y.\]

`n_samples < n_features`일 때는 쌍대(dual) 형식을 사용해 미지수가 `n_samples`개인 연립방정식을 풀고 다음과 같이 계수를 복원합니다.

\[(X X^T + \alpha I) c = y, \qquad w = X^T c.\]

여기서 \(I\)는 적절한 크기의 단위 행렬이고, \(c\)는 쌍대 계수를 나타내며, \(X\)와 \(y\)는 해당하는 경우 평균 중심화와 샘플 가중치 재조정을 거친 데이터를 나타냅니다.

`"cholesky"` 솔버는 해당하는 그람 행렬 `X.T @ X`를 명시적으로 만듭니다. 그람 행렬을 저장하려면 원문제 형식에서는 \(n_{\text{features}}^2\)에, 쌍대 형식에서는 \(n_{\text{samples}}^2\)에 비례하는 메모리가 필요합니다. 반면 `"sparse_cg"`는 그람 행렬을 만들지 않고 행렬-벡터 곱을 사용합니다.

릿지의 복잡도

릿지 솔버의 복잡도 차수는 [보통 최소제곱](#ordinary-least-squares)과 같습니다. 형상이 `(n, p)=(n_samples, n_features)`인 행렬 \(X\)에 대해 비용은 \(O(\max(n, p)\min(n, p)^2)\)입니다. 하지만 선택한 솔버에 따라 상수 인자, 즉 실제 플롭스(flops) 수는 OLS보다 (상당히) 작을 수 있습니다.

예제

- [Ordinary Least Squares and Ridge Regression](https://scikit-learn.org/stable/auto_examples/linear_model/plot_ols_ridge.html#sphx-glr-auto-examples-linear-model-plot-ols-ridge-py "(sklref에서)")
- [Plot Ridge coefficients as a function of the regularization](https://scikit-learn.org/stable/auto_examples/linear_model/plot_ridge_path.html#sphx-glr-auto-examples-linear-model-plot-ridge-path-py "(sklref에서)")
- [Common pitfalls in the interpretation of coefficients of linear models](https://scikit-learn.org/stable/auto_examples/inspection/plot_linear_model_coefficient_interpretation.html#sphx-glr-auto-examples-inspection-plot-linear-model-coefficient-interpretation-py "(sklref에서)")
- [Ridge coefficients as a function of the L2 Regularization](https://scikit-learn.org/stable/auto_examples/linear_model/plot_ridge_coeffs.html#sphx-glr-auto-examples-linear-model-plot-ridge-coeffs-py "(sklref에서)")

### 1.1.2.2. 분류

[`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)") 회귀기에는 분류기 변형인 [`RidgeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifier.html#sklearn.linear_model.RidgeClassifier "(sklref에서)")가 있습니다. 이 분류기는 먼저 이진 타깃을 `{-1, 1}`로 변환한 다음, 위와 같은 목적 함수를 최적화하면서 문제를 회귀 작업으로 다룹니다. 예측 클래스는 회귀기 예측의 부호에 해당합니다. 다중 클래스 분류의 경우 문제를 다중 출력 회귀로 다루며, 예측 클래스는 값이 가장 큰 출력에 해당합니다.

분류 모델을 학습시키는 데 더 전통적인 로지스틱 손실이나 힌지 손실 대신 (페널티가 붙은) 최소제곱 손실을 사용하는 것이 의심스러워 보일 수 있습니다. 하지만 실제로는 클래스가 잘 (그리고 선형으로) 분리되는 데이터에서 이 모든 모델이 정확도나 정밀도/재현율 측면에서 비슷한 교차 검증 점수를 낼 수 있습니다. [`RidgeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifier.html#sklearn.linear_model.RidgeClassifier "(sklref에서)")가 사용하는 페널티 최소제곱 손실의 장점은, 계산 성능 특성이 뚜렷이 다른 수치 솔버를 매우 다양하게 선택할 수 있다는 것입니다.

[`RidgeClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifier.html#sklearn.linear_model.RidgeClassifier "(sklref에서)")는 투영 행렬 \((X^T X)^{-1} X^T\)를 한 번만 계산하면 되므로, 클래스 수가 많을 때는 예를 들어 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")보다 훨씬 빠를 수 있습니다.

이 분류기는 선형 커널을 사용하는 [최소제곱 서포트 벡터 머신](https://en.wikipedia.org/wiki/Least-squares_support-vector_machine)이라고도 불립니다.

예제

- [Classification of text documents using sparse features](https://scikit-learn.org/stable/auto_examples/text/plot_document_classification_20newsgroups.html#sphx-glr-auto-examples-text-plot-document-classification-20newsgroups-py "(sklref에서)")

### 1.1.2.3. 규제 매개변수 설정하기: LOO(Leave-One-Out) 교차 검증

[`RidgeCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeCV.html#sklearn.linear_model.RidgeCV "(sklref에서)")와 [`RidgeClassifierCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeClassifierCV.html#sklearn.linear_model.RidgeClassifierCV "(sklref에서)")는 `alpha` 매개변수의 교차 검증이 내장된 릿지 회귀/분류를 구현합니다. 기본적으로 효율적인 LOO [교차 검증](../glossary.md#term-cross-validation)을 사용한다는 점을 빼면 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")와 같은 방식으로 작동합니다. 기본 [교차 검증](../glossary.md#term-cross-validation)을 사용할 때는 LOO 오차를 계산하는 정식화 때문에 `alpha`가 0일 수 없습니다. 자세한 내용은 [[RL2007]](#rl2007)을 참고하세요.

사용 예:

```python
>>> import numpy as np
>>> from sklearn.linear_model import RidgeCV
>>> reg = RidgeCV(alphas=np.logspace(-6, 6, 13))
>>> reg.fit([[0, 0], [0, 0.1], [1, 1]], [0, -0.1, 1])
RidgeCV(alphas=array([1.e-06, 1.e-05, 1.e-04, 1.e-03, 1.e-02, 1.e-01, 1.e+00, 1.e+01,
      1.e+02, 1.e+03, 1.e+04, 1.e+05, 1.e+06]))
>>> reg.alpha_
np.float64(0.1)
```

[cv](../glossary.md#term-cv) 어트리뷰트의 값을 지정하면 LOO 교차 검증 대신 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")를 사용한 교차 검증이 사용됩니다. 예를 들어 `cv=10`은 10겹 교차 검증입니다.

참고 문헌

[[HK1970](#id3)]

[Hoerl, A. E., & Kennard, R. W. (1970). Ridge Regression: Biased
Estimation for Nonorthogonal Problems. Technometrics, 12(1), 55-67.](https://doi.org/10.2307/1267351)

[[RL2007](#id4)]

“Notes on Regularized Least Squares”, Rifkin & Lippert ([technical report](http://hdl.handle.net/1721.1/37318),
[course slides](https://www.mit.edu/~9.520/spring07/Classes/rlsslides.pdf)).

## 1.1.3. 라쏘

[`Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)")는 희소한 계수를 추정하는 선형 모델입니다. 즉 계수를 정확히 0으로 만들 수 있습니다. 계수가 0인 특성은 모델에서 제외할 수 있습니다. 라쏘는 0이 아닌 계수가 더 적은 해를 선호하는 경향이 있어 주어진 해가 의존하는 특성의 수를 효과적으로 줄이므로 일부 맥락에서 유용합니다. 이런 이유로 라쏘와 그 변형은 압축 센싱 분야의 기초를 이룹니다. 특정 조건에서는 0이 아닌 계수의 정확한 집합을 복원할 수 있습니다([Compressive sensing: tomography reconstruction with L1 prior (Lasso)](https://scikit-learn.org/stable/auto_examples/applications/plot_tomography_l1_reconstruction.html#sphx-glr-auto-examples-applications-plot-tomography-l1-reconstruction-py "(sklref에서)") 참고).

수학적으로는 계수의 \(\ell_1\)-노름 형태인 규제 항이 추가된 선형 모델입니다. 최소화할 목적 함수는 다음과 같습니다.

\[\min_{w} P(w) = {\frac{1}{2n_{\text{samples}}} ||X w - y||_2^2 + \alpha ||w||_1}\]

따라서 라쏘 추정은 페널티 \(\alpha ||w||_1\)을 추가한 최소제곱 문제를 풉니다. 여기서 \(\alpha\)는 상수이고 \(||w||_1\)은 계수 벡터의 \(\ell_1\)-노름입니다.

참고

**페널티** `alpha`**의 서로 다른 스케일링**

라쏘의 목적 함수는 제곱 오차 앞에 `1/n_samples`가 있는 다른 정규화를 사용합니다. 릿지의 목적 함수도 같은 방식으로 표현할 수 있으며 그러면 다음과 같습니다.

\[\min_{w} P(w) = {\frac{1}{2n_{\text{samples}}} ||X w - y||_2^2
+ \frac{\alpha}{2n_{\text{samples}}} ||w||_2^2}\]

이는 추정기마다 샘플 크기 `n_samples`에 따른 페널티 매개변수 `alpha`의 스케일링 방식이 다르다는 것을 보여 줍니다. 따라서 `n_samples`가 증가하면 `alpha`의 영향이 릿지에서는 약해지지만 라쏘에서는 그렇지 않습니다.

가중 라쏘

샘플 가중치 \(s=\text{sample\_weight}\)가 있으면 [`Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)")는 다음을 최소화합니다.

\[\min_{w} \frac{1}{\sum_i s_i}\sum_i s_i (X_i w - y_i)^2 + \alpha ||w||_1^2\]

[`Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)") 클래스의 구현은 계수를 적합하는 알고리즘으로 [좌표 하강법](#coordinate-descent)을 사용합니다. 다른 구현은 [최소각 회귀](#least-angle-regression)를 참고하세요:

```python
>>> from sklearn.linear_model import Lasso
>>> reg = Lasso(alpha=0.1)
>>> reg.fit([[0, 0], [1, 1]], [0, 1])
Lasso(alpha=0.1)
>>> reg.predict([[1, 1]])
array([0.8])
```

[`lasso_path`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.lasso_path.html#sklearn.linear_model.lasso_path "(sklref에서)") 함수는 가능한 값의 전체 경로를 따라 계수를 계산하므로 더 저수준의 작업에 유용합니다.

예제

- [L1-based models for Sparse Signals](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_and_elasticnet.html#sphx-glr-auto-examples-linear-model-plot-lasso-and-elasticnet-py "(sklref에서)")
- [Compressive sensing: tomography reconstruction with L1 prior (Lasso)](https://scikit-learn.org/stable/auto_examples/applications/plot_tomography_l1_reconstruction.html#sphx-glr-auto-examples-applications-plot-tomography-l1-reconstruction-py "(sklref에서)")
- [Common pitfalls in the interpretation of coefficients of linear models](https://scikit-learn.org/stable/auto_examples/inspection/plot_linear_model_coefficient_interpretation.html#sphx-glr-auto-examples-inspection-plot-linear-model-coefficient-interpretation-py "(sklref에서)")
- [Lasso model selection: AIC-BIC / cross-validation](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_model_selection.html#sphx-glr-auto-examples-linear-model-plot-lasso-model-selection-py "(sklref에서)")

참고

**라쏘를 사용한 특성 선택**

라쏘 회귀는 희소 모델을 만들어 내므로 [L1 기반 특성 선택](feature_selection.md#l1-feature-selection)에서 자세히 설명하는 것처럼 특성 선택을 수행하는 데 사용할 수 있습니다.

참고 문헌

다음 참고 문헌은 라쏘의 기원뿐 아니라 라쏘 문제의 성질과 수렴 제어에 사용되는 쌍대 간극 계산을 설명합니다.

- [Robert Tibshirani. (1996) Regression Shrinkage and Selection Via the Lasso.
  J. R. Stat. Soc. Ser. B Stat. Methodol., 58(1):267-288](https://doi.org/10.1111/j.2517-6161.1996.tb02080.x)
- “An Interior-Point Method for Large-Scale L1-Regularized Least Squares,”
  S. J. Kim, K. Koh, M. Lustig, S. Boyd and D. Gorinevsky,
  in IEEE Journal of Selected Topics in Signal Processing, 2007
  ([Paper](https://web.stanford.edu/~boyd/papers/pdf/l1_ls.pdf))

### 1.1.3.1. 간극 안전 선별 규칙을 사용한 좌표 하강법

좌표 하강법(CD)은 한 번에 하나의 특성 \(j\)만 고려하여 최소화 문제를 푸는 전략입니다. 이렇게 하면 최적화 문제가 풀기 더 쉬운 1차원 문제로 줄어듭니다.

\[\min_{w_j} {\frac{1}{2n_{\text{samples}}} ||x_j w_j + X_{-j}w_{-j} - y||_2^2 + \alpha |w_j|}\]

여기서 인덱스 \(-j\)는 \(j\)를 제외한 모든 특성을 뜻합니다. 해는 다음과 같으며

\[w_j = \frac{S(x_j^T (y - X_{-j}w_{-j}), n_{\text{samples}}\alpha)}{||x_j||_2^2}\]

연성 임곗값 함수는 \(S(z, \alpha) = \operatorname{sign}(z) \max(0, |z|-\alpha)\)입니다. 연성 임곗값 함수는 \(\alpha \geq |z|\)일 때마다 정확히 0입니다. 그런 다음 CD 솔버는 `X`에 주어진 순서대로 특성을 하나씩 고르며 순환하거나(`selection="cyclic"`), 특성을 무작위로 골라(`selection="random"`) 특성들을 반복합니다. 쌍대 간극이 제공된 허용 오차 `tol`보다 작으면 멈춥니다.

수학적 세부 사항

수식을 단순하게 하기 위해 여기서는 절편이 없고 `y`와 `X`가 평균 중심화되어 있다고 가정합니다.

쌍대 간극 \(G(w, v)\)는 라쏘의 현재 원문제 목적 함수 \(P(w)\)와 그 최솟값 \(P(w^\star)\)의 차이에 대한 상한입니다. 즉 \(G(w, v) \geq P(w) - P(w^\star)\)입니다. 쌍대 간극은 \(G(w, v) = P(w) - D(v)\)로 주어지며, 쌍대 목적 함수는 다음과 같습니다.

\[D(v) = \frac{1}{2n_{\text{samples}}}(2 y^Tv - ||v||_2^2)\]

제약 조건은 \(||X^Tv||_{\infty} \leq n_{\text{samples}}\alpha\)입니다. 최적점에서 쌍대 간극은 0, 즉 \(G(w^\star, v^\star) = 0\)입니다(강한 쌍대성이라고 하는 성질). (스케일링된) 쌍대 변수 \(v = c r\), 현재 잔차 \(r = y - Xw\), 쌍대 스케일링

\[\begin{split}c = \begin{cases}
1, & ||X^Tr||_{\infty} \leq n_{\text{samples}}\alpha, \\
\frac{n_{\text{samples}}\alpha}{||X^Tr||_{\infty}}, & \text{otherwise}
\end{cases}\end{split}\]

을 사용하면 중지 기준은 다음과 같습니다.

\[\text{tol} \frac{||y||_2^2}{n_{\text{samples}}} \leq G(w, cr)\,.\]

좌표 하강법 알고리즘의 속도를 높이는 영리한 방법은 특성을 선별하는 것입니다. 해가 \(w_j = 0\)인 특성을 가능한 한 일찍 식별해 제외한다는 발상입니다. 간극 안전 선별 규칙이 그런 도구입니다. 이 규칙은 최적화 중 어느 시점에서든 어떤 특성을 이후의 최적화에서 안전하게 제외하고 확실하게 0으로 설정할 수 있는지 알려 줍니다. 확실성의 대가로 이 규칙이 그런 특성을 모두 식별하지는 못하지만, 최적점에 가까울수록 더 많이 식별합니다.

참고 문헌

첫 번째 참고 문헌은 scikit-learn에서 사용하는 좌표 하강법 솔버를 설명하고, 나머지는 간극 안전 선별 규칙을 다룹니다.

- [Friedman, Hastie & Tibshirani. (2010).
  Regularization Path For Generalized linear Models by Coordinate Descent.
  J Stat Softw 33(1), 1-22](https://doi.org/10.18637/jss.v033.i01)
- [O. Fercoq, A. Gramfort, J. Salmon. (2015).
  Mind the duality gap: safer rules for the Lasso.
  Proceedings of Machine Learning Research 37:333-342, 2015.](https://arxiv.org/abs/1505.03410)
- [E. Ndiaye, O. Fercoq, A. Gramfort, J. Salmon. (2017).
  Gap Safe Screening Rules for Sparsity Enforcing Penalties.
  Journal of Machine Learning Research 18(128):1-33, 2017.](https://arxiv.org/abs/1611.05780)

### 1.1.3.2. 규제 매개변수 설정하기

`alpha` 매개변수는 추정된 계수의 희소성 정도를 제어합니다. [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")와 달리 LOO 교차 검증을 위한 계산상의 지름길은 없습니다. `alpha`를 선택하는 데는 적어도 두 가지 좋은 방법이 남아 있으며, 둘 다 일반 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")보다 빠릅니다. 여전히 빠른 `alpha` 경로 계산의 이점을 누리는 교차 검증을 계산하거나, 정보에 기반한 선택 기준을 사용하는 것입니다.

#### 1.1.3.2.1. 교차 검증 사용하기

Scikit-learn은 [교차 검증](../glossary.md#term-cross-validation)으로 라쏘의 `alpha` 매개변수를 선택하는 추정기인 [`LassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoCV.html#sklearn.linear_model.LassoCV "(sklref에서)")와 [`LassoLarsCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsCV.html#sklearn.linear_model.LassoLarsCV "(sklref에서)")를 제공합니다. 두 추정기 모두 단일 폴드에서 `alpha` 값의 전체 경로를 계산하는 비용이 비교적 작다는 사실을 활용합니다.

공선적인 특성이 많은 고차원 데이터셋에서는 좌표 하강법 솔버를 사용하는 [`LassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoCV.html#sklearn.linear_model.LassoCV "(sklref에서)")가 대체로 더 낫습니다. 하지만 [최소각 알고리즘](#least-angle-regression)을 사용하는 [`LassoLarsCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsCV.html#sklearn.linear_model.LassoLarsCV "(sklref에서)")는 더 관련성 높은 `alpha` 매개변수 값을 탐색한다는 장점이 있으며, 샘플 수가 특성 수에 비해 매우 적으면 [`LassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoCV.html#sklearn.linear_model.LassoCV "(sklref에서)")보다 빠른 경우가 많습니다.

**[![lasso_cv_1](../../../scikit-learn/_images/sphx_glr_plot_lasso_model_selection_002.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_model_selection.html) [![lasso_cv_2](../../../scikit-learn/_images/sphx_glr_plot_lasso_model_selection_003.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_model_selection.html)**

#### 1.1.3.2.2. 정보 기준에 기반한 모델 선택

또는 추정기 [`LassoLarsIC`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsIC.html#sklearn.linear_model.LassoLarsIC "(sklref에서)")를 통해 아카이케 정보 기준(AIC)이나 베이즈 정보 기준(BIC)을 사용할 수 있습니다. k겹 교차 검증을 사용할 때는 규제 경로를 k+1번 계산하지만 이 방법은 한 번만 계산하므로, `alpha`의 최적값을 찾는 계산 비용이 더 적은 대안입니다.

실제로 이 기준들은 표본 내 훈련 세트에서 계산됩니다. 간단히 말해, 여러 라쏘 모델의 지나치게 낙관적인 점수에 모델의 유연성만큼 페널티를 줍니다. [AIC와 BIC 기준](#aic-bic)의 *수학적 세부 사항*을 참고하세요.

하지만 이런 기준은 해의 자유도를 제대로 추정해야 하고, 큰 표본에 대해 유도되었으며(점근적 결과), 조사 중인 후보 가운데 올바른 모델이 있다고 가정합니다. 또한 문제의 조건이 나쁠 때(예: 샘플보다 특성이 많을 때) 무너지는 경향이 있습니다.

가정이 충족되면 AIC는 예측 성능이 최적인 모델을 선택하는 경향이 있고, BIC는 참 모델이 후보 목록에 있으면 참 희소 모델을 식별하는 경향이 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_lasso_lars_ic_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lasso_lars_ic_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_lars_ic.html)

예제

- [Lasso model selection: AIC-BIC / cross-validation](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_model_selection.html#sphx-glr-auto-examples-linear-model-plot-lasso-model-selection-py "(sklref에서)")
- [Lasso model selection via information criteria](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_lars_ic.html#sphx-glr-auto-examples-linear-model-plot-lasso-lars-ic-py "(sklref에서)")

#### 1.1.3.2.3. AIC와 BIC 기준

AIC의 정의, 따라서 BIC의 정의는 문헌에 따라 다를 수 있습니다. 이 절에서는 scikit-learn에서 계산하는 기준에 관해 더 자세한 정보를 제공합니다.

수학적 세부 사항

AIC 기준은 다음과 같이 정의됩니다.

\[AIC = -2 \log(\mathcal{L}) + 2 \mathrm{df}\]

여기서 \(\mathcal{L}\)은 모델의 최대 가능도이고 \(\mathrm{df}\)는 유효 자유도입니다. 라쏘의 경우 \(\mathrm{df}\)는 0이 아닌 계수의 수입니다(페널티가 없으면(`alpha=0`) 단순히 `df=n_features`이고, 절편이 포함되면 `n_features + 1`입니다).

BIC의 정의는 상수 \(2\)를 \(\log(n)\)으로 바꿉니다.

\[BIC = -2 \log(\mathcal{L}) + \log(n) \mathrm{df}\]

여기서 \(n\)은 샘플 수입니다.

선형 가우스 모델의 경우 최대 로그 가능도는 다음과 같이 정의됩니다.

\[\log(\mathcal{L}) = - \frac{n}{2} \log(2 \pi) - \frac{n}{2} \log(\sigma^2)
- \frac{\sum_{i=1}^{n} (y_i - \hat{y}_i)^2}{2\sigma^2}\]

여기서 \(\sigma^2\)은 잡음 분산이며 주어진 `y`에서 추정됩니다. \(y_i\)와 \(\hat{y}_i\)는 각각 참 타깃과 예측 타깃이고 \(n\)은 샘플 수입니다.

최대 로그 가능도를 AIC 공식에 대입하면 다음을 얻습니다.

\[AIC = n \log(2 \pi \sigma^2) + \frac{\sum_{i=1}^{n} (y_i - \hat{y}_i)^2}{\sigma^2}
+ 2 \mathrm{df}\]

위 식의 첫 번째 항은 \(\sigma^2\)이 주어지면 상수이므로 생략되기도 합니다. 또한 AIC가 \(C_p\) 통계량과 동등하다고 언급되기도 합니다 [[12]](#id7). 하지만 엄밀히 말하면 어떤 상수와 곱셈 인자를 제외하고만 동등합니다.

끝으로, 위에서 \(\sigma^2\)이 잡음 분산의 추정값이라고 언급했습니다. [`LassoLarsIC`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsIC.html#sklearn.linear_model.LassoLarsIC "(sklref에서)")에서 `noise_variance` 매개변수를 제공하지 않으면(기본값) 잡음 분산은 대응하는 보통 최소제곱(OLS) 모델의 분산에 대한 불편 추정량으로 추정되며, 다음과 같이 정의됩니다.

\[\sigma^2 = \frac{\sum_{i=1}^{n} (y_i - \tilde{y}_i)^2}{n - p}\]

여기서 \(\tilde{y}_i\)는 계수가 \(p\)개(절편도 포함)인 OLS 회귀의 예측입니다. 이 공식은 \(n > p\)일 때만 유효합니다.

참고 문헌

[[12](#id6)]

[Zou, Hui, Trevor Hastie, and Robert Tibshirani.
“On the degrees of freedom of the lasso.”
The Annals of Statistics 35.5 (2007): 2173-2192.](https://arxiv.org/abs/0712.0881.pdf)

#### 1.1.3.2.4. SVM의 규제 매개변수와의 비교

`alpha`와 [서포트 벡터 머신](svm.md#svm)의 규제 매개변수 `C` 사이의 동등 관계는 추정기와 모델이 최적화하는 정확한 목적 함수에 따라 `alpha = 1 / C` 또는 `alpha = 1 / (n_samples * C)`로 주어집니다.

## 1.1.4. 다중 작업 라쏘

[`MultiTaskLasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskLasso.html#sklearn.linear_model.MultiTaskLasso "(sklref에서)")는 여러 회귀 문제, 즉 작업에 대해 희소한 계수를 공동으로 추정하는 선형 모델입니다. `y`는 형상이 `(n_samples, n_targets)`인 2차원 배열이며, 수학에서는 흔히 대문자 \(Y\)로 표현합니다. 계수도 2차원입니다. \(W\)의 형상은 `(n_features, n_targets)`이며, 계수 어트리뷰트의 전치인 `coef_.T`로 접근할 수 있습니다. 제약 조건은 선택되는 특성이 모든 회귀 문제에서 같다는 것입니다. 이는 모든 작업에 걸쳐 각 특성의 계수를 결합하는 페널티로 강제됩니다.

다음 그림은 단순한 Lasso와 MultiTaskLasso로 얻은 계수 행렬 \(W\)에서 0이 아닌 항목의 위치를 비교합니다. Lasso 추정에서는 0이 아닌 항목이 흩어져 있지만, MultiTaskLasso에서는 0이 아닌 항목이 열 전체를 이룹니다.

**[![multi_task_lasso_1](../../../scikit-learn/_images/sphx_glr_plot_multi_task_lasso_support_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_multi_task_lasso_support.html) [![multi_task_lasso_2](../../../scikit-learn/_images/sphx_glr_plot_multi_task_lasso_support_002.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_multi_task_lasso_support.html)**

**활성화된 모든 특성이 항상 활성화되도록 하여 시계열 모델을 적합하는 모습입니다.**

예제

- [Joint feature selection with multi-task Lasso](https://scikit-learn.org/stable/auto_examples/linear_model/plot_multi_task_lasso_support.html#sphx-glr-auto-examples-linear-model-plot-multi-task-lasso-support-py "(sklref에서)")

수학적 세부 사항

수학적으로는 규제를 위해 혼합 \(\ell_1\) \(\ell_2\)-노름으로 훈련한 선형 모델입니다. 최소화할 목적 함수는 다음과 같습니다.

\[\min_{W} { \frac{1}{2n_{\text{samples}}} ||X W - Y||_{\text{Fro}}^2 + \alpha ||W||_{21}}\]

여기서 \(\text{Fro}\)는 프로베니우스 노름을 나타내고

\[||A||_{\text{Fro}} = \sqrt{\sum_{ij} a_{ij}^2}\]

\(\ell_1\) \(\ell_2\)는 다음과 같습니다.

\[||A||_{2 1} = \sum_i \sqrt{\sum_j a_{ij}^2}.\]

위의 두 노름에서 인덱스 \(j\)는 작업의 차원에 대한 것입니다. [`MultiTaskLasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskLasso.html#sklearn.linear_model.MultiTaskLasso "(sklref에서)") 클래스의 구현은 계수를 적합하는 알고리즘으로 좌표 하강법을 사용합니다.

## 1.1.5. 엘라스틱넷

[`ElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNet.html#sklearn.linear_model.ElasticNet "(sklref에서)")은 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")의 \(\ell_2\)-노름 페널티와 [`Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)")의 \(\ell_1\)-노름 페널티를 결합한 선형 회귀 모델입니다. 이는 두 가지의 장점을 결합합니다. \(\ell_1\)은 0이 아닌 계수가 몇 개뿐인 희소 모델을 만들 수 있고, \(\ell_2\)는 수치적 불안정성을 막아 주며 표본 외 제곱 오차 손실을 더 좋게 만들 가능성이 있습니다. \(\ell_1\)과 \(\ell_2\)의 볼록 결합을 엘라스틱넷 페널티라고 합니다. 이 혼합은 `l1_ratio` 매개변수로 제어합니다.

엘라스틱넷은 서로 상관된 특성이 여러 개 있을 때 유용합니다. 라쏘는 그중 하나를 무작위로 고를 가능성이 크지만, 엘라스틱넷은 둘 다 고를 가능성이 큽니다.

\(\rho=\text{l1\_ratio}\)일 때 최소화할 목적 함수는 다음과 같습니다.

\[\min_{w} { \frac{1}{2n_{\text{samples}}} ||X w - y||_2^2 + \alpha \rho ||w||_1 +
\frac{\alpha(1-\rho)}{2} ||w||_2^2}\]

[![../../../../scikit-learn/_images/sphx_glr_plot_lasso_lasso_lars_elasticnet_path_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lasso_lasso_lars_elasticnet_path_002.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_lasso_lars_elasticnet_path.html)

[`ElasticNetCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNetCV.html#sklearn.linear_model.ElasticNetCV "(sklref에서)") 클래스를 사용하면 교차 검증으로 매개변수 `alpha`(\(\alpha\))와 `l1_ratio`(\(\rho\))를 설정할 수 있습니다.

예제

- [L1-based models for Sparse Signals](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_and_elasticnet.html#sphx-glr-auto-examples-linear-model-plot-lasso-and-elasticnet-py "(sklref에서)")
- [Lasso, Lasso-LARS, and Elastic Net paths](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_lasso_lars_elasticnet_path.html#sphx-glr-auto-examples-linear-model-plot-lasso-lasso-lars-elasticnet-path-py "(sklref에서)")
- [Fitting an Elastic Net with a precomputed Gram Matrix and Weighted Samples](https://scikit-learn.org/stable/auto_examples/linear_model/plot_elastic_net_precomputed_gram_matrix_with_weighted_samples.html#sphx-glr-auto-examples-linear-model-plot-elastic-net-precomputed-gram-matrix-with-weighted-samples-py "(sklref에서)")

수학적 세부 사항

수식을 단순하게 하기 위해 여기서는 절편이 없고 `y`와 `X`가 평균 중심화되어 있다고 가정합니다.

흥미롭게도 엘라스틱넷에는 서로 다른 두 가지 쌍대 형식이 있습니다. 첫 번째는 라쏘에서 시작해 \(\ell_2\) 페널티를 포함하도록 `X`와 `y`에 `n_features`개의 인공 관측값을 추가하여 유도할 수 있습니다. 인공 관측값에는 `n_features`개의 추가 쌍대 변수 \(u\)가 따라오며, 쌍대 목적 함수는 다음과 같습니다.

\[D(v, u) = \frac{1}{2n_{\text{samples}}}(2 y^Tv - ||v||_2^2)
- \frac{\alpha(1-\rho)}{2} ||u||_2^2\]

쌍대 실행 가능 집합은 \(\{(v, u): ||X^Tv - n_{\text{samples}}\alpha (1-\rho)u||_{\infty} \leq n_{\text{samples}}\alpha \rho\}\)입니다. 최적점에서는 \(v^\star = y - Xw^\star\)이고 \(u^\star = w^\star\)입니다. 라쏘와 마찬가지로 쌍대 실행 가능점은 현재 잔차와 계수의 스케일을 조정하여 \((v, u) = c \cdot (y - Xw, w)\)로 얻습니다. 단점은 \(\rho = \text{l1\_ratio} = 0\)인 순수 릿지 회귀에서 이 제약 조건이 등식이 되어, 이 단순한 스케일 조정으로는 더 이상 쌍대 실행 가능점을 얻을 수 없다는 것입니다.

다른 형식은 쌍대를 직접 계산하여 유도하며 결과는 다음과 같습니다.

\[D(v) = \frac{1}{2n_{\text{samples}}}(2 y^Tv - ||v||_2^2)
- \frac{1}{2n_{\text{samples}}^2 \alpha(1-\rho)}
\sum_j (\left|x_j \cdot v \right| - n_{\text{samples}}\alpha\rho)_+^2\]

여기서 \((x)_+= \max(x, 0)\)은 양의 부분을 나타내고 \(x_j\)는 `X`의 \(j\)번째 열을 나타냅니다. 놀랍게도 쌍대 실행 가능 집합은 \(\mathbb{R}^{n_{\text{samples}}}\) 전체와 같습니다. 즉 \(v\)에 제한이 없습니다. 단점은 이 형식이 \(\alpha(1-\rho) > 0\)일 때만 성립한다는 것입니다(특히 `l1_ratio`가 1보다 작아야 합니다). 이 두 번째 형식은 첫 번째 쌍대 형식이 성립하지 않는 `l1_ratio=0`인 순수 릿지의 경우에 사용됩니다.

참고 문헌

첫 번째 참고 문헌은 엘라스틱넷을 도입한 논문이고, 두 번째는 다른 쌍대 목적 함수를 제공합니다. 이 추정기의 기반이 되는 좌표 하강법 알고리즘에 관한 참고 문헌은 위의 [좌표 하강법](#coordinate-descent)을 참고하세요.

- [Zou, H., & Hastie, T. (2005).
  Regularization and variable selection via the elastic net.
  Journal of the Royal Statistical Society Series B: Statistical Methodology, 67(2), 301-320.](https://doi.org/10.1111/j.1467-9868.2005.00503.x)
- [Dünner, C., Forte, S., Takáč, M., & Jaggi, M. (2016).
  Primal-Dual Rates and Certificates. International Conference on Machine Learning.](https://arxiv.org/abs/1602.05205)

## 1.1.6. 다중 작업 엘라스틱넷

[`MultiTaskElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskElasticNet.html#sklearn.linear_model.MultiTaskElasticNet "(sklref에서)")은 [`ElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNet.html#sklearn.linear_model.ElasticNet "(sklref에서)")의 다중 작업 버전입니다. 형상이 `(n_samples, n_tasks)`인 2차원 배열 `Y`를 사용해 여러 회귀 문제(작업)를 공동으로 적합합니다. [`ElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNet.html#sklearn.linear_model.ElasticNet "(sklref에서)")이 [`Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)")를 확장하는 것과 같은 방식으로, 즉 릿지와 유사한 페널티를 추가해 [`MultiTaskLasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskLasso.html#sklearn.linear_model.MultiTaskLasso "(sklref에서)")를 확장합니다. 혼합 \(\ell_1\) \(\ell_2\)-노름은 선택되는 특성이 모든 작업에서 같도록 모든 작업에 걸쳐 각 특성의 계수를 결합합니다. 추가된 제곱 프로베니우스 노름은 [`ElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNet.html#sklearn.linear_model.ElasticNet "(sklref에서)")의 \(\ell_2\) 페널티와 같은 유익한 성질을 가집니다. 이는 모든 계수에 대한 단순한 제곱합이므로 작업들을 결합하지 않습니다.

수학적으로 다중 작업 엘라스틱넷 페널티는 \(\ell_1\) \(\ell_2\)-노름과 제곱 프로베니우스 노름의 볼록 결합이며 \(\rho=\text{l1\_ratio}\)로 제어됩니다. 최소화할 목적 함수는 다음과 같습니다.

\[\min_{W} { \frac{1}{2n_{\text{samples}}} ||X W - Y||_{\text{Fro}}^2 + \alpha \rho ||W||_{21} +
\frac{\alpha(1-\rho)}{2} ||W||_{\text{Fro}}^2}\]

[`MultiTaskElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskElasticNet.html#sklearn.linear_model.MultiTaskElasticNet "(sklref에서)") 클래스의 구현은 계수를 적합하는 알고리즘으로 좌표 하강법을 사용합니다.

[`MultiTaskElasticNetCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.MultiTaskElasticNetCV.html#sklearn.linear_model.MultiTaskElasticNetCV "(sklref에서)") 클래스를 사용하면 교차 검증으로 매개변수 `alpha`(\(\alpha\))와 `l1_ratio`(\(\rho\))를 설정할 수 있습니다.

## 1.1.7. 최소각 회귀

최소각 회귀(LARS)는 Bradley Efron, Trevor Hastie, Iain Johnstone, Robert Tibshirani가 개발한 고차원 데이터용 회귀 알고리즘입니다. 아래 참고 문헌을 보세요. LARS는 전진 단계적 회귀와 비슷합니다. 각 단계에서 타깃과 가장 상관이 큰 특성을 찾습니다. 상관이 같은 특성이 여러 개 있으면 같은 특성을 따라 계속 나아가지 않고, 특성들과 같은 각도를 이루는 방향으로 나아갑니다.

LARS의 장점은 다음과 같습니다.

- 특성 수가 샘플 수보다 훨씬 많은 상황에서 수치적으로 효율적입니다.
- 계산 속도가 전진 선택법만큼 빠르며 복잡도 차수가 보통 최소제곱과 같습니다.
- 전체 구간별 선형 해 경로를 만들어 내며, 이는 교차 검증이나 모델을 조정하려는 비슷한 시도에 유용합니다.
- 두 특성이 타깃과 거의 똑같이 상관되어 있으면 그 계수들도 거의 같은 비율로 증가해야 합니다. 따라서 이 알고리즘은 직관이 기대하는 대로 동작하며 더 안정적이기도 합니다.
- 라쏘 같은 다른 추정기의 해를 내도록 쉽게 수정할 수 있습니다.

LARS 방법의 단점은 다음과 같습니다.

- 대부분의 다른 선형 모델과 달리 LARS 추정은 목적 함수를 최소화하는 값이 아니라 알고리즘 자체로 정의됩니다. 수정된 알고리즘(아래 [LARS 라쏘](#lars-lasso) 참고)만이 라쏘라는 잘 정의된 최적화 문제를 풉니다.
- LARS는 잔차를 반복해서 다시 적합하는 데 기반하므로 잡음의 영향에 특히 민감해 보입니다. 이 문제는 Efron et al. (2004) Annals of Statistics 논문의 토론 절에서 Weisberg가 자세히 논의합니다.

LARS 모델은 추정기 [`Lars`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lars.html#sklearn.linear_model.Lars "(sklref에서)")나 그 저수준 구현인 [`lars_path`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.lars_path.html#sklearn.linear_model.lars_path "(sklref에서)") 또는 [`lars_path_gram`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.lars_path_gram.html#sklearn.linear_model.lars_path_gram "(sklref에서)")을 통해 사용할 수 있습니다.

참고 문헌

첫 번째 참고 문헌은 LARS와 그 라쏘 변형을 소개한 원 논문입니다. 두 번째는 밀접하게 관련된 전진 스테이지와이즈(forward stagewise) 회귀가 라쏘의 단조 버전을 푼다는 것을 보여 줍니다.

- [Efron, B., Hastie, T.J., Johnstone, I.M., & Tibshirani, R. (2004).
  Least angle regression. The Annals of Statistics, 32(2), 407-499.](https://doi.org/10.1214/009053604000000067)
- [Hastie, T.J., Taylor, J., Tibshirani, R., & Walther, G. (2007).
  Forward stagewise regression and the monotone lasso. Electron. J. Statist. 1, 1-29.](https://doi.org/10.1214/07-EJS004)

## 1.1.8. LARS 라쏘

[`LassoLars`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLars.html#sklearn.linear_model.LassoLars "(sklref에서)")는 LARS 알고리즘으로 구현한 라쏘 모델입니다. 좌표 하강법에 기반한 구현과 달리 정확한 해를 내며, 그 해는 계수 노름의 함수로서 구간별 선형입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_lasso_lasso_lars_elasticnet_path_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_lasso_lasso_lars_elasticnet_path_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_lasso_lars_elasticnet_path.html)

LARS 알고리즘은 규제 매개변수를 따라가는 계수의 전체 경로를 거의 추가 비용 없이 제공합니다. 학습 후에는 주어진 `alpha`까지의 경로를 `coef_path_` 어트리뷰트로 사용할 수 있습니다. 또는 [`lars_path`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.lars_path.html#sklearn.linear_model.lars_path "(sklref에서)") 함수나 [`lars_path_gram`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.lars_path_gram.html#sklearn.linear_model.lars_path_gram "(sklref에서)") 함수로 직접 계산할 수도 있습니다:

```python
>>> from sklearn.linear_model import LassoLars
>>> reg = LassoLars(alpha=0.1)
>>> reg.fit([[0, 0], [1, 1]], [0, 1])
LassoLars(alpha=0.1)
>>> reg.coef_
array([0.6, 0. ])
>>> reg.coef_path_
array([[0. , 0.6],
       [0. , 0. ]])
```

예제

- [Lasso, Lasso-LARS, and Elastic Net paths](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_lasso_lars_elasticnet_path.html#sphx-glr-auto-examples-linear-model-plot-lasso-lasso-lars-elasticnet-path-py "(sklref에서)")

수학적 정식화

이 알고리즘은 전진 단계적 회귀와 비슷하지만, 각 단계에서 특성을 포함하는 대신, 추정된 계수를 각 특성과 잔차의 상관에 대해 같은 각도를 이루는 방향으로 증가시킵니다.

LARS 해는 벡터 결과를 제공하는 대신, 매개변수 벡터의 \(\ell_1\) 노름의 각 값에 대한 해를 나타내는 곡선으로 이루어집니다. 전체 계수 경로는 형상이 `(n_features, n_alphas + 1)`인 `coef_path_` 배열에 저장됩니다. 첫 번째 열은 항상 0입니다.

## 1.1.9. 직교 매칭 퍼슈트(OMP)

[`OrthogonalMatchingPursuit`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.OrthogonalMatchingPursuit.html#sklearn.linear_model.OrthogonalMatchingPursuit "(sklref에서)")와 [`orthogonal_mp`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.orthogonal_mp.html#sklearn.linear_model.orthogonal_mp "(sklref에서)")는 0이 아닌 계수의 수에 제약(즉 \(\ell_0\) 유사 노름)을 부과한 선형 모델의 적합을 근사하는 OMP 알고리즘을 구현합니다.

직교 매칭 퍼슈트는 [최소각 회귀](#least-angle-regression)와 같은 전진 특성 선택 방법이므로, 0이 아닌 요소의 수를 고정한 최적 해 벡터를 근사할 수 있습니다.

\[\underset{w}{\operatorname{arg\,min\,}} ||y - Xw||_2^2 \text{ subject to } ||w||_0 \leq n_{\text{nonzero\_coefs}}\]

또는 직교 매칭 퍼슈트는 0이 아닌 계수의 특정 개수 대신 특정 오차를 목표로 할 수 있습니다. 이는 다음과 같이 표현할 수 있습니다.

\[\underset{w}{\operatorname{arg\,min\,}} ||w||_0 \text{ subject to } ||y-Xw||_2^2 \leq \text{tol}\]

OMP는 각 단계에서 현재 잔차와 가장 상관이 큰 원자(atom)를 포함하는 탐욕 알고리즘에 기반합니다. 더 단순한 매칭 퍼슈트(MP) 방법과 비슷하지만, 각 반복에서 이전에 선택한 사전 요소들의 공간에 대한 직교 투영을 사용해 잔차를 다시 계산한다는 점에서 더 좋습니다.

예제

- [Orthogonal Matching Pursuit](https://scikit-learn.org/stable/auto_examples/linear_model/plot_omp.html#sphx-glr-auto-examples-linear-model-plot-omp-py "(sklref에서)")

참고 문헌

- <https://www.cs.technion.ac.il/~ronrubin/Publications/KSVD-OMP-v2.pdf>
- [Matching pursuits with time-frequency dictionaries](https://www.di.ens.fr/~mallat/papiers/MallatPursuit93.pdf),
  S. G. Mallat, Z. Zhang, 1993.

## 1.1.10. 베이지안 회귀

베이지안 회귀 기법은 추정 절차에 규제 매개변수를 포함하는 데 사용할 수 있습니다. 규제 매개변수를 고정된 의미로 설정하지 않고 주어진 데이터에 맞춰 조정합니다.

이는 모델의 하이퍼파라미터에 [무정보 사전 분포](https://en.wikipedia.org/wiki/Non-informative_prior#Uninformative_priors)를 도입하여 할 수 있습니다. [릿지 회귀와 분류](#ridge-regression)에서 사용하는 \(\ell_{2}\) 규제는 정밀도가 \(\lambda^{-1}\)인 계수 \(w\)의 가우스 사전 분포 아래에서 최대 사후 확률 추정을 구하는 것과 동등합니다. `lambda`를 직접 설정하는 대신, 데이터에서 추정할 확률 변수로 다룰 수 있습니다.

완전한 확률 모델을 얻기 위해 출력 \(y\)가 \(X w\) 주위에서 가우스 분포를 따른다고 가정합니다.

\[p(y|X,w,\alpha) = \mathcal{N}(y|X w,\alpha^{-1})\]

여기서도 \(\alpha\)는 데이터에서 추정할 확률 변수로 다룹니다.

베이지안 회귀의 장점은 다음과 같습니다.

- 주어진 데이터에 적응합니다.
- 추정 절차에 규제 매개변수를 포함하는 데 사용할 수 있습니다.

베이지안 회귀의 단점은 다음과 같습니다.

- 모델의 추론에 시간이 오래 걸릴 수 있습니다.

참고 문헌

- 베이지안 방법에 대한 좋은 입문서는 [C. Bishop: Pattern Recognition and Machine Learning](https://www.microsoft.com/en-us/research/wp-content/uploads/2006/01/Bishop-Pattern-Recognition-and-Machine-Learning-2006.pdf)입니다.
- 원래 알고리즘은 Radford M. Neal의 책 [Bayesian learning for neural networks](https://citeseerx.ist.psu.edu/document?repid=rep1&type=pdf&doi=db869fa192a3222ae4f2d766674a378e47013b1b)에 자세히 설명되어 있습니다.

### 1.1.10.1. 베이지안 릿지 회귀

[`BayesianRidge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.BayesianRidge.html#sklearn.linear_model.BayesianRidge "(sklref에서)")는 위에서 설명한 회귀 문제의 확률 모델을 추정합니다. 계수 \(w\)의 사전 분포는 구형 가우스 분포로 주어집니다.

\[p(w|\lambda) =
\mathcal{N}(w|0,\lambda^{-1}\mathbf{I}_{p})\]

\(\alpha\)와 \(\lambda\)의 사전 분포로는 가우스 분포 정밀도의 켤레 사전 분포인 [감마 분포](https://en.wikipedia.org/wiki/Gamma_distribution)를 선택합니다. 그 결과로 얻는 모델을 *베이지안 릿지 회귀*라고 하며, 고전적인 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")와 비슷합니다.

매개변수 \(w\), \(\alpha\), \(\lambda\)는 모델을 학습시키는 동안 공동으로 추정되며, 규제 매개변수 \(\alpha\)와 \(\lambda\)는 *로그 주변 가능도*를 최대화하여 추정됩니다. scikit-learn의 구현은 (Tipping, 2001)의 부록 A에 설명된 알고리즘에 기반하며, 매개변수 \(\alpha\)와 \(\lambda\)의 갱신은 (MacKay, 1992)에서 제안한 대로 수행합니다. 최대화 절차의 초깃값은 하이퍼파라미터 `alpha_init`과 `lambda_init`으로 설정할 수 있습니다.

하이퍼파라미터가 네 개 더 있는데, \(\alpha\)와 \(\lambda\)에 대한 감마 사전 분포의 \(\alpha_1\), \(\alpha_2\), \(\lambda_1\), \(\lambda_2\)입니다. 이들은 보통 *무정보*가 되도록 선택합니다. 기본적으로 \(\alpha_1 = \alpha_2 = \lambda_1 = \lambda_2 = 10^{-6}\)입니다.

베이지안 릿지 회귀는 회귀에 사용됩니다:

```python
>>> from sklearn.linear_model import BayesianRidge
>>> X = [[0., 0.], [1., 1.], [2., 2.], [3., 3.]]
>>> Y = [0., 1., 2., 3.]
>>> reg = BayesianRidge()
>>> reg.fit(X, Y)
BayesianRidge()
```

학습이 끝나면 모델을 사용해 새로운 값을 예측할 수 있습니다:

```python
>>> reg.predict([[1, 0.]])
array([0.50000013])
```

모델의 계수 \(w\)에 접근할 수 있습니다:

```python
>>> reg.coef_
array([0.49999993, 0.49999993])
```

베이지안 프레임워크 때문에 찾아낸 가중치는 [보통 최소제곱](#ordinary-least-squares)이 찾은 가중치와 약간 다릅니다. 하지만 베이지안 릿지 회귀는 불량 조건 문제에 더 강건합니다.

예제

- [Curve Fitting with Bayesian Ridge Regression](https://scikit-learn.org/stable/auto_examples/linear_model/plot_bayesian_ridge_curvefit.html#sphx-glr-auto-examples-linear-model-plot-bayesian-ridge-curvefit-py "(sklref에서)")

참고 문헌

- Section 3.3 in Christopher M. Bishop: Pattern Recognition and Machine Learning, 2006
- David J. C. MacKay, [Bayesian Interpolation](https://citeseerx.ist.psu.edu/doc_view/pid/b14c7cc3686e82ba40653c6dff178356a33e5e2c), 1992.
- Michael E. Tipping, [Sparse Bayesian Learning and the Relevance Vector Machine](https://www.jmlr.org/papers/volume1/tipping01a/tipping01a.pdf), 2001.

### 1.1.10.2. 자동 관련도 결정(ARD)

([`ARDRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ARDRegression.html#sklearn.linear_model.ARDRegression "(sklref에서)")에 구현된) 자동 관련도 결정은 [베이지안 릿지 회귀](#id14)와 매우 비슷하지만 더 희소한 계수 \(w\)로 이어지는 일종의 선형 모델입니다 [[1]](#id19) [[2]](#id20).

[`ARDRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ARDRegression.html#sklearn.linear_model.ARDRegression "(sklref에서)")은 \(w\)에 다른 사전 분포를 가정합니다. 구형 가우스 분포 대신 중심화된 타원형 가우스 분포를 사용합니다. 이는 각 계수 \(w_{i}\)가 0을 중심으로 하고 정밀도가 \(\lambda_{i}\)인 가우스 분포에서 각각 추출될 수 있다는 뜻입니다.

\[p(w|\lambda) = \mathcal{N}(w|0,A^{-1})\]

여기서 \(A\)는 양의 정부호 대각 행렬이고 \(\text{diag}(A) = \lambda = \{\lambda_{1},...,\lambda_{p}\}\)입니다.

[베이지안 릿지 회귀](#id14)와 달리 \(w_{i}\)의 각 좌표에는 고유한 표준 편차 \(\frac{1}{\lambda_i}\)이 있습니다. 모든 \(\lambda_i\)의 사전 분포로는 하이퍼파라미터 \(\lambda_1\)과 \(\lambda_2\)로 주어지는 같은 감마 분포를 선택합니다.

ARD는 문헌에서 *희소 베이지안 학습*이나 *관련도 벡터 머신*으로도 알려져 있습니다 [[3]](#id21) [[4]](#id23).

ARD와 [베이지안 릿지 회귀](#id14)를 자세히 비교한 예는 [Comparing Linear Bayesian Regressors](https://scikit-learn.org/stable/auto_examples/linear_model/plot_ard.html#sphx-glr-auto-examples-linear-model-plot-ard-py "(sklref에서)")를 참고하세요.

상관된 데이터에서 Lasso, ARD, ElasticNet 등 여러 방법을 비교한 예는 [L1-based models for Sparse Signals](https://scikit-learn.org/stable/auto_examples/linear_model/plot_lasso_and_elasticnet.html#sphx-glr-auto-examples-linear-model-plot-lasso-and-elasticnet-py "(sklref에서)")를 참고하세요.

참고 문헌

[[1](#id15)]

Christopher M. Bishop: Pattern Recognition and Machine Learning, Chapter 7.2.1

[[2](#id16)]

David Wipf and Srikantan Nagarajan: [A New View of Automatic Relevance Determination](https://papers.nips.cc/paper/3372-a-new-view-of-automatic-relevance-determination.pdf)

[[3](#id17)]

Michael E. Tipping: [Sparse Bayesian Learning and the Relevance Vector Machine](https://www.jmlr.org/papers/volume1/tipping01a/tipping01a.pdf)

[[4](#id18)]

Tristan Fletcher: [Relevance Vector Machines Explained](https://citeseerx.ist.psu.edu/document?repid=rep1&type=pdf&doi=3dc9d625404fdfef6eaccc3babddefe4c176abd4)

## 1.1.11. 로지스틱 회귀

로지스틱 회귀는 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")에 구현되어 있습니다. 이름과 달리 scikit-learn/ML 용어로는 회귀가 아니라 분류를 위한 선형 모델로 구현되어 있습니다. 로지스틱 회귀는 문헌에서 로짓 회귀, 최대 엔트로피 분류(MaxEnt), 로그 선형 분류기로도 알려져 있습니다. 이 모델에서는 단일 시행의 가능한 결과를 나타내는 확률을 [로지스틱 함수](https://en.wikipedia.org/wiki/Logistic_function)를 사용해 모델링합니다.

이 구현은 선택적인 \(\ell_1\), \(\ell_2\), 엘라스틱넷 규제와 함께 이진, 일대다(One-vs-Rest), 다항 로지스틱 회귀를 학습시킬 수 있습니다.

참고

**규제**

규제는 기본적으로 적용됩니다. 이는 머신러닝에서는 일반적이지만 통계학에서는 그렇지 않습니다. 규제의 또 다른 장점은 수치적 안정성을 높인다는 것입니다. 규제가 없는 것은 `alpha`를 0으로 설정하는 것에 해당합니다.

참고

**일반화 선형 모델(GLM)의 특수한 경우로서의 로지스틱 회귀**

로지스틱 회귀는 이항/베르누이 조건부 분포와 로짓 연결 함수를 사용하는 [일반화 선형 모델](#generalized-linear-models)의 특수한 경우입니다. 로지스틱 회귀의 수치 출력인 예측 확률에 임곗값(기본값 0.5)을 적용하면 분류기로 사용할 수 있습니다. scikit-learn에서는 이런 방식으로 구현되어 있으므로 범주형 타깃을 요구하며, 따라서 로지스틱 회귀는 분류기입니다.

예제

- [L1 Penalty and Sparsity in Logistic Regression](https://scikit-learn.org/stable/auto_examples/linear_model/plot_logistic_l1_l2_sparsity.html#sphx-glr-auto-examples-linear-model-plot-logistic-l1-l2-sparsity-py "(sklref에서)")
- [Regularization path of L1- Logistic Regression](https://scikit-learn.org/stable/auto_examples/linear_model/plot_logistic_path.html#sphx-glr-auto-examples-linear-model-plot-logistic-path-py "(sklref에서)")
- [Decision Boundaries of Multinomial and One-vs-Rest Logistic Regression](https://scikit-learn.org/stable/auto_examples/linear_model/plot_logistic_multinomial.html#sphx-glr-auto-examples-linear-model-plot-logistic-multinomial-py "(sklref에서)")
- [Multiclass sparse logistic regression on 20newgroups](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sparse_logistic_regression_20newsgroups.html#sphx-glr-auto-examples-linear-model-plot-sparse-logistic-regression-20newsgroups-py "(sklref에서)")
- [MNIST classification using multinomial logistic + L1](https://scikit-learn.org/stable/auto_examples/linear_model/plot_sparse_logistic_regression_mnist.html#sphx-glr-auto-examples-linear-model-plot-sparse-logistic-regression-mnist-py "(sklref에서)")
- [Plot classification probability](https://scikit-learn.org/stable/auto_examples/classification/plot_classification_probability.html#sphx-glr-auto-examples-classification-plot-classification-probability-py "(sklref에서)")

### 1.1.11.1. 이진 분류의 경우

표기를 쉽게 하기 위해 데이터 포인트 \(i\)의 타깃 \(y_i\)가 집합 \(\{0, 1\}\)의 값을 가진다고 가정합니다. 학습이 끝나면 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")의 [`predict_proba`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression.predict_proba "(sklref에서)") 메서드는 양성 클래스의 확률 \(P(y_i=1|X_i)\)를 다음과 같이 예측합니다.

\[\hat{p}(X_i) = \operatorname{expit}(X_i w) = \frac{1}{1 + \exp(-X_i w)}.\]

최적화 문제로서, 규제 항 \(r(w)\)가 있는 이진 클래스 로지스틱 회귀는 다음 목적 함수를 최소화합니다.

(1)\[\min_{w} \frac{1}{S}\sum_{i=1}^n s_i
\left(-y_i \log(\hat{p}(X_i)) - (1 - y_i) \log(1 - \hat{p}(X_i))\right)
+ \frac{\alpha}{S} r(w)\,,\]

여기서 \({s_i}\)는 사용자가 특정 훈련 샘플에 할당한 가중치에 해당하고(벡터 \(s\)는 클래스 가중치와 샘플 가중치의 요소별 곱으로 만들어집니다), 합은 \(S = \sum_{i=1}^n s_i\)입니다. `sample_weight=None`이고 클래스 가중치가 없으면 \(s_i=1\)이고 \(S = n_{\text{samples}}\)입니다.

현재 `alpha` 인수와 `l1_ratio` 인수를 통해 규제 항 또는 페널티 항 \(r(w)\)에 대한 네 가지 선택지를 제공합니다.

| 페널티 | \(r(w)\) |
| --- | --- |
| 없음(`alpha=0`) | \(0\) |
| \(\ell_1\) (`l1_ratio=1`) | \(\|w\|_1\) |
| \(\ell_2\) (`l1_ratio=0`) | \(\frac{1}{2}\|w\|_2^2 = \frac{1}{2}w^T w\) |
| ElasticNet (`0<l1_ratio<1`) | \(\frac{1 - \rho}{2}w^T w + \rho \|w\|_1\) |

ElasticNet에서 \(\rho\)(`l1_ratio` 매개변수에 해당)는 \(\ell_1\) 규제와 \(\ell_2\) 규제의 상대적 강도를 제어합니다. 엘라스틱넷은 \(\rho = 1\)일 때 \(\ell_1\)과 동등하고 \(\rho=0\)일 때 \(\ell_2\)와 동등합니다.

### 1.1.11.2. 다항 분류의 경우

이진 분류의 경우를 \(K\)개 클래스로 확장하면 다항 로지스틱 회귀가 됩니다. [로그 선형 모델](https://en.wikipedia.org/wiki/Multinomial_logistic_regression#As_a_log-linear_model)도 참고하세요.

참고

모든 클래스 확률의 합이 1이어야 한다는 사실을 활용하면, \(K-1\)개의 가중치 벡터만으로 \(K\)개 클래스 분류 모델을 매개변수화하고 한 클래스의 확률은 다른 클래스 확률로 완전히 결정되게 할 수 있습니다. 여기서는 구현을 쉽게 하고 클래스 순서에 관한 대칭적인 귀납 편향을 보존하기 위해 의도적으로 \(K\)개의 가중치 벡터를 사용해 모델을 과매개변수화합니다. [[16]](#id37)을 참고하세요. 이 효과는 규제를 사용할 때 특히 중요해집니다. [[16]](#id37)에서 보듯이 과매개변수화를 선택하면 해가 유일하지 않을 수 있으므로 페널티가 없는 모델에는 해로울 수 있습니다.

수학적 세부 사항

\(y_i \in \{1, \ldots, K\}\)를 관측값 \(i\)의 레이블(순서) 인코딩된 타깃 변수라고 합시다. 이제 단일 계수 벡터 대신 계수 행렬 \(W\)가 있으며, 각 행 벡터 \(W_k\)는 클래스 \(k\)에 해당합니다. 목표는 [`predict_proba`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression.predict_proba "(sklref에서)")를 통해 클래스 확률 \(P(y_i=k|X_i)\)를 다음과 같이 예측하는 것입니다.

\[\hat{p}_k(X_i) = \frac{\exp(X_i W_k + W_{0, k})}{\sum_{l=0}^{K-1} \exp(X_i W_l + W_{0, l})}.\]

최적화의 목적 함수는 다음과 같이 됩니다.

\[\min_W -\frac{1}{S}\sum_{i=1}^n \sum_{k=0}^{K-1} s_{ik} [y_i = k] \log(\hat{p}_k(X_i))
+ \frac{\alpha}{S} r(W)\,,\]

여기서 \([P]\)는 아이버슨 괄호를 나타내며, \(P\)가 거짓이면 \(0\), 그렇지 않으면 \(1\)이 됩니다.

마찬가지로 \(s_{ik}\)는 사용자가 할당한 가중치(샘플 가중치와 클래스 가중치의 곱)이고 그 합은 \(S = \sum_{i=1}^n \sum_{k=0}^{K-1} s_{ik}\)입니다. `sample_weight=None`이고 클래스 가중치가 없으면 \(s_i=1\)이고 \(S = n_{\text{samples}}\)입니다.

현재 `alpha` 인수와 `l1_ratio` 인수를 통해 규제 항 또는 페널티 항 \(r(W)\)에 대한 네 가지 선택지를 제공하며, 여기서 \(m\)은 특성 수입니다.

| 페널티 | \(r(W)\) |
| --- | --- |
| 없음(`alpha=0`) | \(0\) |
| \(\ell_1\) (`l1_ratio=1`) | \(\|W\|_{1,1} = \sum_{i=1}^m\sum_{j=1}^{K}|W_{i,j}|\) |
| \(\ell_2\) (`l1_ratio=0`) | \(\frac{1}{2}\|W\|_F^2 = \frac{1}{2}\sum_{i=1}^m\sum_{j=1}^{K} W_{i,j}^2\) |
| ElasticNet (`0<l1_ratio<1`) | \(\frac{1 - \rho}{2}\|W\|_F^2 + \rho \|W\|_{1,1}\) |

### 1.1.11.3. 솔버

[`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)") 클래스에 구현된 솔버는 “lbfgs”, “liblinear”, “newton-cholesky”, “newton-cd”, “newton-cd-gram”, “newton-cg”, “sag”, “saga”입니다.

다음 표는 각 솔버가 지원하는 페널티와 다항 다중 클래스를 요약합니다.

|  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  | **솔버** | | | | | | | |
| **페널티** | **‘lbfgs’** | **‘liblinear’** | **‘newton-cholesky’** | **‘newton-cd’** | **‘newton-cd-gram’** | **‘newton-cg’** | **‘sag’** | **‘saga’** |
| L2 페널티 | 예 | 예 | 예 | 예 | 예 | 예 | 예 | 예 |
| L1 페널티 | 아니요 | 예 | 아니요 | 예 | 예 | 아니요 | 아니요 | 예 |
| 엘라스틱넷(L1 + L2) | 아니요 | 아니요 | 아니요 | 예 | 예 | 아니요 | 아니요 | 예 |
| 페널티 없음 | 예 | 아니요 | 예 | 예 | 예 | 예 | 예 | 예 |
| **다중 클래스 지원** |  | | | | | | | |
| 다항 다중 클래스 | 예 | 아니요 | 예 | 예 | 예 | 예 | 예 | 예 |
| **동작** |  | | | | | | | |
| 절편에 페널티 적용(나쁨) | 아니요 | 예 | 아니요 | 아니요 | 아니요 | 아니요 | 아니요 | 아니요 |
| 큰 데이터셋에서 더 빠름 | 아니요 | 아니요 | 아니요 | 아니요 | 아니요 | 아니요 | 예 | 예 |
| 스케일링되지 않은 데이터셋에 강건 | 예 | 예 | 예 | 예 | 예 | 예 | 아니요 | 아니요 |

기본적으로 강건성 때문에 “lbfgs” 솔버를 사용합니다. `n_samples >> n_features`일 때는 “newton-cholesky”가 좋은 선택이며 높은 정밀도(아주 작은 `tol` 값)에 도달할 수 있습니다. L1 페널티나 엘라스틱넷 페널티에서는 `n_samples >> n_features`일 때 “newton-cd-gram”이 좋은 선택이고, `n_features > n_samples`일 때(또는 둘 다 클 때) “newton-cd”가 좋은 선택입니다. 큰 데이터셋에서는 특히 낮은 정밀도(큰 `tol`)의 경우 “saga” 솔버가 보통 (“lbfgs”보다) 더 빠릅니다. 큰 데이터셋에는 `loss="log_loss"`를 사용하는 [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")도 고려할 수 있습니다. 더 빠를 수 있지만 더 많은 조정이 필요합니다.

참고 문헌

다음 참고 문헌은 일부 솔버를 설명합니다.

- “lbfgs”에 대해서는 `SciPy minimize` 문서를 참고하세요
- “liblinear”

  - Fan, R. E., Chang, K. W., Hsieh, C. J., Wang, X. R., & Lin, C. J. (2008).
    LIBLINEAR: A library for large linear classification.
    the Journal of machine Learning research, 9, 1871-1874.
    <https://www.jmlr.org/papers/volume9/fan08a/fan08a.pdf>
  - [Yu, H. F., Huang, F. L., & Lin, C. J. (2011).
    Dual coordinate descent methods for logistic regression and maximum entropy
    models. Machine Learning, 85(1), 41-75.](https://doi.org/10.1007/s10994-010-5221-8)
- SAG – [Schmidt, M., Le Roux, N., & Bach, F. (2017).
  Minimizing finite sums with the stochastic average gradient.
  Mathematical Programming, 162(1), 83-112.](https://arxiv.org/abs/1309.2388)
- SAGA – [Defazio, A., Bach, F., & Lacoste-Julien, S. (2014).
  SAGA: A fast incremental gradient method with support for non-strongly convex
  composite objectives. Advances in neural information processing systems, 27.](https://arxiv.org/abs/1407.0202)

#### 1.1.11.3.1. 솔버 사이의 차이

`fit_intercept=False`이고 학습된 `coef_`(또는) 예측할 데이터가 0일 때, `solver=liblinear`를 사용하는 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")이나 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")로 얻은 점수와 외부 liblinear 라이브러리를 직접 사용해 얻은 점수가 다를 수 있습니다. `decision_function`이 0인 샘플에 대해 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")과 [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")는 음성 클래스를 예측하지만 liblinear는 양성 클래스를 예측하기 때문입니다. `fit_intercept=False`이고 `decision_function`이 0인 샘플이 많은 모델은 과소적합된 나쁜 모델일 가능성이 크므로, `fit_intercept=True`로 설정하고 `intercept_scaling`을 늘리는 것이 좋습니다.

솔버의 세부 사항

- “liblinear” 솔버는 좌표 하강법(CD) 알고리즘을 사용하며, scikit-learn에 함께 제공되는 뛰어난 C++ [LIBLINEAR 라이브러리](https://www.csie.ntu.edu.tw/~cjlin/liblinear/)에 의존합니다. 하지만 liblinear에 구현된 CD 알고리즘은 진정한 다항(다중 클래스) 모델을 학습할 수 없습니다. 그래도 다중 클래스 문제에 “liblinear”를 사용하고 싶다면 “일대다(one-vs-rest)” 방식인 `OneVsRestClassifier(LogisticRegression(solver="liblinear"))`를 사용할 수 있습니다. [`OneVsRestClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.multiclass.OneVsRestClassifier.html#sklearn.multiclass.OneVsRestClassifier "(sklref에서)")를 참고하세요. 다항 손실을 최소화하는 것이 “일대다” 방식보다 더 잘 보정된 결과를 줄 것으로 예상됩니다. \(\ell_1\) 규제의 경우 [`sklearn.svm.l1_min_c`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.l1_min_c.html#sklearn.svm.l1_min_c "(sklref에서)")를 사용하면 “널”(모든 특성 가중치가 0)이 아닌 모델을 얻기 위한 C(1/alpha와 같음)의 하한을 계산할 수 있습니다.
- “lbfgs”, “newton-cg”, “newton-cholesky”, “sag” 솔버는 \(\ell_2\) 규제나 규제 없음만 지원하며, 일부 고차원 데이터에서 더 빠르게 수렴하는 것으로 나타났습니다. 이 솔버들(그리고 “saga”)은 진정한 다항 로지스틱 회귀 모델을 학습합니다 [[5]](#id32).
- “sag” 솔버는 확률적 평균 경사 하강법(Stochastic Average Gradient descent)을 사용합니다 [[6]](#id33). 샘플 수와 특성 수가 모두 많은 큰 데이터셋에서 다른 솔버보다 빠릅니다.
- “saga” 솔버 [[7]](#id34)는 “sag”의 변형으로, 매끄럽지 않은 \(\ell_1\) 페널티(`l1_ratio=1`)도 지원합니다. 따라서 희소 다항 로지스틱 회귀에 선택할 만한 솔버입니다. 엘라스틱넷(`0 < l1_ratio < 1`)을 지원하는 유일한 솔버이기도 합니다.
- “lbfgs”는 준뉴턴 방법에 속하는 Broyden–Fletcher–Goldfarb–Shanno 알고리즘 [[8]](#id35)을 근사하는 최적화 알고리즘입니다. 따라서 매우 다양한 훈련 데이터를 처리할 수 있으므로 기본 솔버입니다. 하지만 스케일링이 잘 되지 않은 데이터셋과, 드문 범주가 있는 범주형 특성을 원-핫 인코딩한 데이터셋에서는 성능이 떨어집니다.
- “newton-cholesky” 솔버는 헤세 행렬을 계산하고 그 결과로 얻은 선형 연립방정식을 푸는 정확한 뉴턴 솔버입니다. `n_samples` >> `n_features`일 때 매우 좋은 선택이며 높은 정밀도(아주 작은 `tol` 값)에 도달할 수 있지만, 몇 가지 단점이 있습니다. \(\ell_2\) 규제만 지원합니다. 또한 헤세 행렬을 명시적으로 계산하므로 메모리 사용량이 `n_features`와 `n_classes`에 대해 이차적으로 증가합니다.

이 솔버들 가운데 일부를 비교한 내용은 [[9]](#id36)를 참고하세요.

참고 문헌

[[5](#id27)]

Christopher M. Bishop: Pattern Recognition and Machine Learning, Chapter 4.3.4

[[6](#id28)]

Mark Schmidt, Nicolas Le Roux, and Francis Bach: [Minimizing Finite Sums with the Stochastic Average Gradient.](https://hal.inria.fr/hal-00860051/document)

[[7](#id29)]

Aaron Defazio, Francis Bach, Simon Lacoste-Julien:
[SAGA: A Fast Incremental Gradient Method With Support for
Non-Strongly Convex Composite Objectives.](https://arxiv.org/abs/1407.0202)

[[8](#id30)]

<https://en.wikipedia.org/wiki/Broyden%E2%80%93Fletcher%E2%80%93Goldfarb%E2%80%93Shanno_algorithm>

[[9](#id31)]

Thomas P. Minka [“A comparison of numerical optimizers for logistic regression”](https://tminka.github.io/papers/logreg/minka-logreg.pdf)

[16]
([1](#id25),[2](#id26))

[Simon, Noah, J. Friedman and T. Hastie.
“A Blockwise Descent Algorithm for Group-penalized Multiresponse and
Multinomial Regression.”](https://arxiv.org/abs/1311.6529)

참고

**희소 로지스틱 회귀를 사용한 특성 선택**

\(\ell_1\) 페널티를 사용하는 로지스틱 회귀는 희소 모델을 만들어 내므로, [L1 기반 특성 선택](feature_selection.md#l1-feature-selection)에서 자세히 설명하는 것처럼 특성 선택을 수행하는 데 사용할 수 있습니다.

참고

**P-값 추정**

페널티가 없는 회귀의 경우 계수의 p-값과 신뢰 구간을 얻을 수 있습니다. [statsmodels 패키지](https://pypi.org/project/statsmodels/)는 이를 자체적으로 지원합니다. sklearn 안에서는 대신 부트스트래핑을 사용할 수도 있습니다.

[`LogisticRegressionCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegressionCV.html#sklearn.linear_model.LogisticRegressionCV "(sklref에서)")는 `scoring` 어트리뷰트에 따라 최적의 `alpha` 매개변수와 `l1_ratio` 매개변수를 찾기 위해 교차 검증 지원이 내장된 로지스틱 회귀를 구현합니다. 웜 스타트 덕분에([용어집](../glossary.md#term-warm_start) 참고) 고차원 밀집 데이터에서는 “newton-cg”, “sag”, “saga”, “lbfgs” 솔버가 더 빠른 것으로 나타났습니다.

## 1.1.12. 일반화 선형 모델

일반화 선형 모델(GLM)은 선형 모델을 두 가지 방식으로 확장합니다 [[10]](#id41). 첫째, 예측값 \(\hat{y}\)는 역연결 함수 \(h\)를 통해 입력 변수 \(X\)의 선형 결합과 다음과 같이 연결됩니다.

\[\hat{y}(w, X) = h(Xw).\]

둘째, 제곱 손실 함수를 지수족(더 정확히는 재생산적 지수 분산 모델(EDM) [[11]](#id42))에 속하는 분포의 단위 이탈도 \(d\)로 대체합니다.

최소화 문제는 다음과 같이 됩니다.

\[\min_{w} \frac{1}{2 n_{\text{samples}}} \sum_i d(y_i, \hat{y}_i) + \frac{\alpha}{2} ||w||_2^2,\]

여기서 \(\alpha\)는 L2 규제 페널티입니다. 샘플 가중치가 주어지면 평균은 가중 평균이 됩니다.

다음 표는 몇 가지 구체적인 EDM과 그 단위 이탈도를 나열합니다.

| 분포 | 타깃 정의역 | 단위 이탈도 \(d(y, \hat{y})\) |
| --- | --- | --- |
| 정규 | \(y \in (-\infty, \infty)\) | \((y-\hat{y})^2\) |
| 베르누이 | \(y \in \{0, 1\}\) | \(2({y}\log\frac{y}{\hat{y}}+({1}-{y})\log\frac{{1}-{y}}{{1}-\hat{y}})\) |
| 범주형 | \(y \in \{0, 1, ..., k\}\) | \(2\sum_{i \in \{0, 1, ..., k\}} I(y = i) y_\text{i}\log\frac{I(y = i)}{\hat{I(y = i)}}\) |
| 푸아송 | \(y \in [0, \infty)\) | \(2(y\log\frac{y}{\hat{y}}-y+\hat{y})\) |
| 감마 | \(y \in (0, \infty)\) | \(2(\log\frac{\hat{y}}{y}+\frac{y}{\hat{y}}-1)\) |
| 역가우스 | \(y \in (0, \infty)\) | \(\frac{(y-\hat{y})^2}{y\hat{y}^2}\) |

이 분포들의 확률 밀도 함수(PDF)는 다음 그림에 나와 있습니다.

[![../../../../scikit-learn/_images/poisson_gamma_tweedie_distributions.png.webp](../../../scikit-learn/_images/poisson_gamma_tweedie_distributions.png.webp)](../../../scikit-learn/_images/poisson_gamma_tweedie_distributions.png.webp)

평균값(\(\mu\))이 서로 다른 푸아송 분포, 트위디(power=1.5) 분포, 감마 분포를 따르는 확률 변수 Y의 PDF입니다. 푸아송 분포와 트위디(power=1.5) 분포는 \(Y=0\)에 점질량이 있지만, 타깃 정의역이 엄격히 양수인 감마 분포에는 없다는 점을 확인하세요.

베르누이 분포는 서로 배타적인 결과가 두 가지뿐인 사건인 베르누이 시행을 모델링하는 이산 확률 분포입니다. 범주형 분포는 범주형 확률 변수에 대해 베르누이 분포를 일반화한 것입니다. 베르누이 분포의 확률 변수에는 두 가지 가능한 결과가 있지만, 범주형 확률 변수는 가능한 K개의 범주 가운데 하나를 가질 수 있으며 각 범주의 확률은 따로 지정됩니다.

분포는 다루는 문제에 따라 선택합니다.

- 타깃값 \(y\)가 횟수(음이 아닌 정숫값)이거나 상대 빈도(음이 아님)이면 로그 연결 함수를 사용하는 푸아송 분포를 쓸 수 있습니다.
- 타깃값이 양수이고 치우쳐 있으면 로그 연결 함수를 사용하는 감마 분포를 시도해 볼 수 있습니다.
- 타깃값의 꼬리가 감마 분포보다 두꺼워 보이면 역가우스 분포(또는 트위디 족에서 분산 거듭제곱이 더 큰 분포)를 시도해 볼 수 있습니다.
- 타깃값 \(y\)가 확률이면 베르누이 분포를 사용할 수 있습니다. 로짓 연결 함수를 사용하는 베르누이 분포는 이진 분류에 사용할 수 있습니다. 소프트맥스 연결 함수를 사용하는 범주형 분포는 다중 클래스 분류에 사용할 수 있습니다.

사용 사례의 예

- 농업/기상 모델링: 연간 강우 횟수(푸아송), 1회 강우량(감마), 연간 총강우량(트위디/복합 푸아송 감마).
- 위험 모델링/보험 정책 가격 책정: 연간 계약자당 청구 건수(푸아송), 건당 비용(감마), 연간 계약자당 총비용(트위디/복합 푸아송 감마).
- 신용 부도: 대출을 갚지 못할 확률(베르누이).
- 사기 탐지: 현금 이체 같은 금융 거래가 사기 거래일 확률(베르누이).
- 예측 유지 보수: 연간 생산 중단 횟수(푸아송), 중단 지속 시간(감마), 연간 총중단 시간(트위디/복합 푸아송 감마).
- 의약품 시험: 일련의 시험에서 환자를 치료할 확률 또는 환자가 부작용을 겪을 확률(베르누이).
- 뉴스 분류: 뉴스 기사를 경제 뉴스, 정치, 연예 뉴스라는 세 범주로 분류(범주형).

참고 문헌

[[10](#id39)]

McCullagh, Peter; Nelder, John (1989). Generalized Linear Models,
Second Edition. Boca Raton: Chapman and Hall/CRC. ISBN 0-412-31760-5.

[[11](#id40)]

Jørgensen, B. (1992). The theory of exponential dispersion models and analysis of deviance. Monografias de matemática, no. 51. See also [Exponential dispersion model.](https://en.wikipedia.org/wiki/Exponential_dispersion_model)

### 1.1.12.1. 사용법

[`TweedieRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.TweedieRegressor.html#sklearn.linear_model.TweedieRegressor "(sklref에서)")는 트위디 분포에 대한 일반화 선형 모델을 구현하며, 적절한 `power` 매개변수를 사용해 위에서 언급한 모든 분포를 모델링할 수 있습니다. 구체적으로는 다음과 같습니다.

- `power = 0`: 정규 분포. 이 경우에는 일반적으로 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)"), [`ElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNet.html#sklearn.linear_model.ElasticNet "(sklref에서)") 같은 전용 추정기가 더 적합합니다.
- `power = 1`: 푸아송 분포. 편의를 위해 [`PoissonRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.PoissonRegressor.html#sklearn.linear_model.PoissonRegressor "(sklref에서)")를 제공합니다. 하지만 이는 `TweedieRegressor(power=1, link='log')`와 완전히 동등합니다.
- `power = 2`: 감마 분포. 편의를 위해 [`GammaRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.GammaRegressor.html#sklearn.linear_model.GammaRegressor "(sklref에서)")를 제공합니다. 하지만 이는 `TweedieRegressor(power=2, link='log')`와 완전히 동등합니다.
- `power = 3`: 역가우스 분포.

연결 함수는 `link` 매개변수로 결정됩니다.

사용 예:

```python
>>> from sklearn.linear_model import TweedieRegressor
>>> reg = TweedieRegressor(power=1, alpha=0.5, link='log')
>>> reg.fit([[0, 0], [0, 1], [2, 2]], [0, 1, 2])
TweedieRegressor(alpha=0.5, link='log', power=1)
>>> reg.coef_
array([0.2463, 0.4337])
>>> reg.intercept_
np.float64(-0.7638)
```

예제

- [Poisson regression and non-normal loss](https://scikit-learn.org/stable/auto_examples/linear_model/plot_poisson_regression_non_normal_loss.html#sphx-glr-auto-examples-linear-model-plot-poisson-regression-non-normal-loss-py "(sklref에서)")
- [Tweedie regression on insurance claims](https://scikit-learn.org/stable/auto_examples/linear_model/plot_tweedie_regression_insurance_claims.html#sphx-glr-auto-examples-linear-model-plot-tweedie-regression-insurance-claims-py "(sklref에서)")

실용적인 고려 사항

학습시키기 전에 특성 행렬 `X`를 표준화해야 합니다. 그래야 페널티가 특성을 동등하게 다룹니다.

선형 예측자 \(Xw\)는 음수일 수 있지만 푸아송, 감마, 역가우스 분포는 음수 값을 지원하지 않으므로, 음수가 되지 않도록 보장하는 역연결 함수를 적용해야 합니다. 예를 들어 `link='log'`이면 역연결 함수는 \(h(Xw)=\exp(Xw)\)가 됩니다.

상대 빈도, 즉 노출(시간, 양, …)당 횟수를 모델링하려면 푸아송 분포를 사용하고 \(y=\frac{\mathrm{counts}}{\mathrm{exposure}}\)를 타깃값으로, \(\mathrm{exposure}\)를 샘플 가중치로 함께 전달하면 됩니다. 구체적인 예는 [Tweedie regression on insurance claims](https://scikit-learn.org/stable/auto_examples/linear_model/plot_tweedie_regression_insurance_claims.html#sphx-glr-auto-examples-linear-model-plot-tweedie-regression-insurance-claims-py "(sklref에서)") 등을 참고하세요.

`TweedieRegressor`의 `power` 매개변수에 대해 교차 검증을 수행할 때는 명시적인 `scoring` 함수를 지정하는 것이 좋습니다. 기본 스코어러인 [`TweedieRegressor.score`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.TweedieRegressor.html#sklearn.linear_model.TweedieRegressor.score "(sklref에서)")는 `power` 자체의 함수이기 때문입니다.

## 1.1.13. 확률적 경사 하강법(SGD)

확률적 경사 하강법은 선형 모델을 학습시키는 간단하면서도 매우 효율적인 방법입니다. 샘플 수(와 특성 수)가 매우 많을 때 특히 유용합니다. `partial_fit` 메서드를 사용하면 온라인/외부 메모리 학습을 할 수 있습니다.

[`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)") 클래스와 [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)") 클래스는 여러 (볼록) 손실 함수와 여러 페널티를 사용해 분류와 회귀용 선형 모델을 학습시키는 기능을 제공합니다. 예를 들어 [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")는 `loss="log_loss"`를 사용하면 로지스틱 회귀 모델을 학습시키고, `loss="hinge"`를 사용하면 선형 서포트 벡터 머신(SVM)을 학습시킵니다.

자세한 내용은 전용 문서인 [확률적 경사 하강법](sgd.md#sgd) 절을 참고하세요.

### 1.1.13.1. 퍼셉트론

[`Perceptron`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Perceptron.html#sklearn.linear_model.Perceptron "(sklref에서)")은 대규모 학습에 적합한 또 하나의 간단한 분류 알고리즘이며 SGD에서 파생되었습니다. 기본적으로 다음과 같습니다.

- 학습률이 필요하지 않습니다.
- 규제(페널티)가 적용되지 않습니다.
- 실수했을 때만 모델을 갱신합니다.

마지막 특징은 퍼셉트론이 힌지 손실을 사용하는 SGD보다 훈련이 약간 더 빠르고 결과 모델이 더 희소하다는 것을 뜻합니다.

사실 [`Perceptron`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Perceptron.html#sklearn.linear_model.Perceptron "(sklref에서)")은 퍼셉트론 손실과 일정한 학습률을 사용하는 [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)") 클래스의 래퍼입니다. 자세한 내용은 SGD 절차의 [수학 절](sgd.md#sgd-mathematical-formulation)을 참고하세요.

### 1.1.13.2. 수동적 공격적 알고리즘

수동적 공격적(PA) 알고리즘은 SGD에서 파생된 대규모 온라인 학습용 알고리즘 2가지(PA-I과 PA-II)로 이루어진 또 다른 계열입니다. 학습률이 필요하지 않다는 점에서 퍼셉트론과 비슷합니다. 하지만 퍼셉트론과 달리 규제 매개변수 `eta0`(참고 논문의 \(C\))이 있습니다.

분류의 경우 PA-I에는 `SGDClassifier(loss="hinge", penalty=None, learning_rate="pa1", eta0=1.0)`을 사용하고, PA-II에는 `learning_rate="pa2"`를 사용할 수 있습니다. 회귀의 경우 PA-I에는 `SGDRegressor(loss="epsilon_insensitive", penalty=None, learning_rate="pa1", eta0=1.0)`을 사용하고, PA-II에는 `learning_rate="pa2"`를 사용할 수 있습니다.

참고 문헌

- Crammer, K., Dekel, O., Keshet, J., Shalev-Shwartz, S. and Singer, Y. (2006).
  [“Online Passive-Aggressive Algorithms”](https://jmlr.org/papers/volume7/crammer06a/crammer06a.pdf)
  JMLR, 7(19), 551-585

## 1.1.14. 강건 회귀: 이상치와 모델링 오류

강건 회귀는 이상치나 모델의 오류 같은 손상된 데이터가 있을 때 회귀 모델을 적합하는 것을 목표로 합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_theilsen_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_theilsen_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_theilsen.html)

### 1.1.14.1. 여러 시나리오와 유용한 개념

이상치로 손상된 데이터를 다룰 때 염두에 두어야 할 여러 가지가 있습니다.

- **이상치가 X에 있나요, y에 있나요**?

  | y 방향의 이상치 | X 방향의 이상치 |
  | --- | --- |
  | [y_outliers](https://scikit-learn.org/stable/auto_examples/linear_model/plot_robust_fit.html) | [X_outliers](https://scikit-learn.org/stable/auto_examples/linear_model/plot_robust_fit.html) |
- **이상치의 비율과 오차의 크기**

  벗어난 점의 수도 중요하지만 얼마나 벗어났는지도 중요합니다.

  | 작은 이상치 | 큰 이상치 |
  | --- | --- |
  | [y_outliers](https://scikit-learn.org/stable/auto_examples/linear_model/plot_robust_fit.html) | [large_y_outliers](https://scikit-learn.org/stable/auto_examples/linear_model/plot_robust_fit.html) |

강건 적합의 중요한 개념은 붕괴점, 즉 적합이 정상 데이터를 놓치기 시작하기까지 이상치가 될 수 있는 데이터의 비율입니다.

일반적으로 고차원 설정(큰 `n_features`)에서의 강건 적합은 매우 어렵습니다. 여기의 강건 모델은 아마 이런 설정에서 작동하지 않을 것입니다.

상충 관계: 어떤 추정기를 쓸까요?

Scikit-learn은 강건 회귀 추정기 3가지, 즉 [RANSAC](#ransac-regression), [Theil Sen](#theil-sen-regression), [HuberRegressor](#huber-regression)를 제공합니다.

- [HuberRegressor](#huber-regression)는 샘플 수가 매우 많지 않은 한, 즉 `n_samples` >> `n_features`가 아닌 한 [RANSAC](#ransac-regression)과 [Theil Sen](#theil-sen-regression)보다 빠를 것입니다. [RANSAC](#ransac-regression)과 [Theil Sen](#theil-sen-regression)은 데이터의 더 작은 부분 집합에 적합하기 때문입니다. 하지만 기본 매개변수에서는 [Theil Sen](#theil-sen-regression)과 [RANSAC](#ransac-regression) 모두 [HuberRegressor](#huber-regression)만큼 강건하지 않을 가능성이 큽니다.
- [RANSAC](#ransac-regression)은 [Theil Sen](#theil-sen-regression)보다 빠르고 샘플 수에 따라 훨씬 더 잘 확장됩니다.
- [RANSAC](#ransac-regression)은 y 방향의 큰 이상치(가장 흔한 상황)를 더 잘 다룹니다.
- [Theil Sen](#theil-sen-regression)은 X 방향의 중간 크기 이상치에 더 잘 대처하지만, 고차원 설정에서는 이 성질이 사라집니다.

확실하지 않으면 [RANSAC](#ransac-regression)을 사용하세요.

### 1.1.14.2. RANSAC: RANdom SAmple Consensus

RANSAC(RANdom SAmple Consensus)은 전체 데이터셋에서 뽑은 정상치(inlier)의 무작위 부분 집합으로 모델을 적합합니다.

RANSAC은 비결정적 알고리즘으로, 반복 횟수(`max_trials` 매개변수 참고)에 따라 달라지는 일정한 확률로만 합리적인 결과를 냅니다. 보통 선형 및 비선형 회귀 문제에 사용되며, 사진 측량 컴퓨터 비전 분야에서 특히 널리 쓰입니다.

이 알고리즘은 전체 입력 샘플 데이터를 잡음이 있을 수 있는 정상치 집합과, 예를 들어 잘못된 측정이나 데이터에 대한 틀린 가설에서 비롯된 이상치로 나눕니다. 그런 다음 결정된 정상치만으로 최종 모델을 추정합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_ransac_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_ransac_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_ransac.html)

예제

- [Robust linear model estimation using RANSAC](https://scikit-learn.org/stable/auto_examples/linear_model/plot_ransac.html#sphx-glr-auto-examples-linear-model-plot-ransac-py "(sklref에서)")
- [Robust linear estimator fitting](https://scikit-learn.org/stable/auto_examples/linear_model/plot_robust_fit.html#sphx-glr-auto-examples-linear-model-plot-robust-fit-py "(sklref에서)")

알고리즘의 세부 사항

각 반복에서는 다음 단계를 수행합니다.

1. 원본 데이터에서 `min_samples`개의 무작위 샘플을 선택하고 데이터 집합이 유효한지 확인합니다(`is_data_valid` 참고).
2. 무작위 부분 집합에 모델을 적합하고(`estimator.fit`) 추정된 모델이 유효한지 확인합니다(`is_model_valid` 참고).
3. 추정된 모델에 대한 잔차(`estimator.predict(X) - y`)를 계산해 모든 데이터를 정상치나 이상치로 분류합니다. 절대 잔차가 `residual_threshold`보다 작거나 같은 모든 데이터 샘플을 정상치로 간주합니다.
4. 정상치 샘플 수가 최대이면 적합된 모델을 최선의 모델로 저장합니다. 현재 추정된 모델의 정상치 수가 같으면 점수가 더 좋을 때만 최선의 모델로 간주합니다.

이 단계들은 최대 횟수(`max_trials`)만큼 수행되거나 특별한 중지 기준 가운데 하나가 충족될 때까지 수행됩니다(`stop_n_inliers`와 `stop_score` 참고). 최종 모델은 이전에 결정된 최선의 모델의 모든 정상치 샘플(합의 집합)을 사용해 추정합니다.

`is_data_valid` 함수와 `is_model_valid` 함수를 사용하면 무작위 하위 샘플의 퇴화된 조합을 식별해 거부할 수 있습니다. 퇴화된 경우를 식별하는 데 추정된 모델이 필요하지 않다면 `is_data_valid`를 사용해야 합니다. 모델을 적합하기 전에 호출되어 계산 성능이 더 좋기 때문입니다.

참고 문헌

- <https://en.wikipedia.org/wiki/RANSAC>
- [“Random Sample Consensus: A Paradigm for Model Fitting with Applications to
  Image Analysis and Automated Cartography”](https://www.cs.ait.ac.th/~mdailey/cvreadings/Fischler-RANSAC.pdf)
  Martin A. Fischler and Robert C. Bolles - SRI International (1981)
- [“Performance Evaluation of RANSAC Family”](https://bmva-archive.org.uk/bmvc/2009/Papers/Paper355/Paper355.pdf)
  Sunglok Choi, Taemin Kim and Wonpil Yu - BMVC (2009)

### 1.1.14.3. Theil-Sen 추정기: 일반화된 중앙값 기반 추정기

[`TheilSenRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.TheilSenRegressor.html#sklearn.linear_model.TheilSenRegressor "(sklref에서)") 추정기는 다차원으로 일반화한 중앙값을 사용합니다. 따라서 다변량 이상치에 강건합니다. 하지만 추정기의 강건성은 문제의 차원이 커질수록 빠르게 감소합니다. 고차원에서는 강건성을 잃고 보통 최소제곱보다 나을 것이 없어집니다.

예제

- [Theil-Sen Regression](https://scikit-learn.org/stable/auto_examples/linear_model/plot_theilsen.html#sphx-glr-auto-examples-linear-model-plot-theilsen-py "(sklref에서)")
- [Robust linear estimator fitting](https://scikit-learn.org/stable/auto_examples/linear_model/plot_robust_fit.html#sphx-glr-auto-examples-linear-model-plot-robust-fit-py "(sklref에서)")

이론적 고려 사항

[`TheilSenRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.TheilSenRegressor.html#sklearn.linear_model.TheilSenRegressor "(sklref에서)")는 점근적 효율성과 불편 추정량이라는 측면에서 [보통 최소제곱(OLS)](#ordinary-least-squares)에 견줄 만합니다. OLS와 달리 Theil-Sen은 비모수적 방법으로, 데이터의 기저 분포에 대해 아무런 가정도 하지 않습니다. Theil-Sen은 중앙값 기반 추정기이므로 손상된 데이터, 즉 이상치에 더 강건합니다. 일변량 설정에서 단순 선형 회귀의 경우 Theil-Sen의 붕괴점은 약 29.3%입니다. 즉 임의로 손상된 데이터를 최대 29.3%까지 견딜 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_theilsen_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_theilsen_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_theilsen.html)

scikit-learn의 [`TheilSenRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.TheilSenRegressor.html#sklearn.linear_model.TheilSenRegressor "(sklref에서)") 구현은 중앙값을 다차원으로 일반화한 공간 중앙값 [[14]](#f2)을 사용하는 다변량 선형 회귀 모델로의 일반화 [[13]](#f1)를 따릅니다.

시간 복잡도와 공간 복잡도 면에서 Theil-Sen은 다음에 따라 증가합니다.

\[\binom{n_{\text{samples}}}{n_{\text{subsamples}}}\]

이 때문에 샘플과 특성이 많은 문제에 전수적으로 적용하는 것은 불가능합니다. 따라서 가능한 모든 조합의 무작위 부분 집합만 고려하도록 부분 모집단의 크기를 선택해 시간 복잡도와 공간 복잡도를 제한할 수 있습니다.

참고 문헌

[[13](#id44)]

Xin Dang, Hanxiang Peng, Xueqin Wang and Heping Zhang: [Theil-Sen Estimators in a Multiple Linear Regression Model.](http://home.olemiss.edu/~xdang/papers/MTSE.pdf)

[[14](#id45)]

20. Kärkkäinen and S. Äyrämö: [On Computation of Spatial Median for Robust Data Mining.](https://users.jyu.fi/~samiayr/pdf/ayramo_eurogen05.pdf)

[Wikipedia 문서](https://en.wikipedia.org/wiki/Theil%E2%80%93Sen_estimator)도 참고하세요

### 1.1.14.4. 후버 회귀

[`HuberRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.HuberRegressor.html#sklearn.linear_model.HuberRegressor "(sklref에서)")는 `epsilon` 매개변수로 이상치라고 정의되는 샘플에 선형 손실을 적용하므로 [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)")와 다릅니다. 샘플의 절대 오차가 임곗값 `epsilon`보다 작으면 그 샘플은 정상치로 분류됩니다. 이상치의 영향을 무시하지 않고 더 작은 가중치를 준다는 점에서 [`TheilSenRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.TheilSenRegressor.html#sklearn.linear_model.TheilSenRegressor "(sklref에서)")나 [`RANSACRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RANSACRegressor.html#sklearn.linear_model.RANSACRegressor "(sklref에서)")와 다릅니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_huber_vs_ridge_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_huber_vs_ridge_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_huber_vs_ridge.html)

예제

- [HuberRegressor vs Ridge on dataset with strong outliers](https://scikit-learn.org/stable/auto_examples/linear_model/plot_huber_vs_ridge.html#sphx-glr-auto-examples-linear-model-plot-huber-vs-ridge-py "(sklref에서)")

수학적 세부 사항

[`HuberRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.HuberRegressor.html#sklearn.linear_model.HuberRegressor "(sklref에서)")는 다음을 최소화합니다.

\[\min_{w, \sigma} {\sum_{i=1}^n\left(\sigma + H_{\epsilon}\left(\frac{X_{i}w - y_{i}}{\sigma}\right)\sigma\right) + \alpha {||w||_2}^2}\]

여기서 손실 함수는 다음과 같이 주어집니다.

\[\begin{split}H_{\epsilon}(z) = \begin{cases}
z^2, & \text {if } |z| < \epsilon, \\
2\epsilon|z| - \epsilon^2, & \text{otherwise}
\end{cases}\end{split}\]

95%의 통계적 효율을 얻으려면 `epsilon` 매개변수를 1.35로 설정하는 것이 좋습니다.

참고 문헌

- Peter J. Huber, Elvezio M. Ronchetti: Robust Statistics, Concomitant scale
  estimates, p. 172.

[`HuberRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.HuberRegressor.html#sklearn.linear_model.HuberRegressor "(sklref에서)")는 손실을 `huber`로 설정한 [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)")를 사용하는 것과 다음과 같은 점에서 다릅니다.

- [`HuberRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.HuberRegressor.html#sklearn.linear_model.HuberRegressor "(sklref에서)")는 스케일에 불변입니다. `epsilon`을 설정한 뒤에는 `X`와 `y`를 서로 다른 값으로 줄이거나 늘려도 이상치에 대한 강건성이 이전과 같습니다. 반면 [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)")에서는 `X`와 `y`의 스케일을 바꾸면 `epsilon`을 다시 설정해야 합니다.
- 샘플 수가 적은 데이터에서는 [`HuberRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.HuberRegressor.html#sklearn.linear_model.HuberRegressor "(sklref에서)")를 사용하는 것이 더 효율적일 것입니다. [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)")는 같은 강건성을 얻으려면 훈련 데이터를 여러 번 통과해야 합니다.

이 추정기는 [강건 회귀의 R 구현](https://stats.oarc.ucla.edu/r/dae/robust-regression/)과 다릅니다. R 구현은 잔차가 특정 임곗값보다 얼마나 큰지에 따라 각 샘플에 가중치를 부여하는 가중 최소제곱을 구현하기 때문입니다.

## 1.1.15. 분위수 회귀

분위수 회귀는 \(X\)를 조건으로 하는 \(y\)의 중앙값이나 다른 분위수를 추정하고, 보통 최소제곱(OLS)은 조건부 평균을 추정합니다.

분위수 회귀는 점 예측 대신 구간을 예측하는 데 관심이 있을 때 유용할 수 있습니다. 때로는 예측 오차가 평균이 0이고 분산이 일정한 정규 분포를 따른다는 가정에 기반해 예측 구간을 계산합니다. 분위수 회귀는 분산이 일정하지 않거나(그러나 예측 가능하거나) 정규 분포가 아닌 오차에 대해서도 합리적인 예측 구간을 제공합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_quantile_regression_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_quantile_regression_002.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_quantile_regression.html)

핀볼 손실 최소화에 기반하면 조건부 분위수를 선형 모델이 아닌 모델로도 추정할 수 있습니다. 예를 들어 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")는 `loss` 매개변수를 `"quantile"`로 설정하고 `alpha` 매개변수를 예측할 분위수로 설정하면 조건부 분위수를 예측할 수 있습니다. [Prediction Intervals for Gradient Boosting Regression](https://scikit-learn.org/stable/auto_examples/ensemble/plot_gradient_boosting_quantile.html#sphx-glr-auto-examples-ensemble-plot-gradient-boosting-quantile-py "(sklref에서)")의 예제를 참고하세요.

분위수 회귀의 구현은 대부분 선형 계획법 문제에 기반합니다. 현재 구현은 `scipy.optimize.linprog`에 기반합니다.

예제

- [Quantile regression](https://scikit-learn.org/stable/auto_examples/linear_model/plot_quantile_regression.html#sphx-glr-auto-examples-linear-model-plot-quantile-regression-py "(sklref에서)")

수학적 세부 사항

선형 모델로서 [`QuantileRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.QuantileRegressor.html#sklearn.linear_model.QuantileRegressor "(sklref에서)")는 \(q \in (0, 1)\)인 \(q\)번째 분위수에 대해 선형 예측 \(\hat{y}(w, X) = Xw\)를 제공합니다. 그런 다음 가중치 또는 계수 \(w\)는 다음 최소화 문제로 찾습니다.

\[\min_{w} {\frac{1}{n_{\text{samples}}}
\sum_i PB_q(y_i - X_i w) + \alpha ||w||_1}.\]

이는 핀볼 손실(선형 손실이라고도 하며, [`mean_pinball_loss`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_pinball_loss.html#sklearn.metrics.mean_pinball_loss "(sklref에서)")도 참고하세요)과

\[\begin{split}PB_q(t) = q \max(t, 0) + (1 - q) \max(-t, 0) =
\begin{cases}
q t, & t > 0, \\
0, & t = 0, \\
(q-1) t, & t < 0
\end{cases}\end{split}\]

[`Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)")와 비슷하게 `alpha` 매개변수로 제어되는 L1 페널티로 이루어집니다.

핀볼 손실은 잔차에 대해 선형일 뿐이므로, 분위수 회귀는 제곱 오차에 기반한 평균 추정보다 이상치에 훨씬 더 강건합니다. 그 중간쯤에 있는 것이 [`HuberRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.HuberRegressor.html#sklearn.linear_model.HuberRegressor "(sklref에서)")입니다.

참고 문헌

- Koenker, R., & Bassett Jr, G. (1978). [Regression quantiles.](https://gib.people.uic.edu/RQ.pdf)
  Econometrica: journal of the Econometric Society, 33-50.
- Portnoy, S., & Koenker, R. (1997). [The Gaussian hare and the Laplacian
  tortoise: computability of squared-error versus absolute-error estimators.
  Statistical Science, 12, 279-300](https://doi.org/10.1214/ss/1030037960).
- Koenker, R. (2005). [Quantile Regression](https://doi.org/10.1017/CBO9780511754098).
  Cambridge University Press.

## 1.1.16. 다항 회귀: 기저 함수로 선형 모델 확장하기

머신러닝에서 흔한 패턴 하나는 데이터의 비선형 함수로 훈련한 선형 모델을 사용하는 것입니다. 이 접근법은 선형 방법의 일반적으로 빠른 성능을 유지하면서 훨씬 더 다양한 데이터에 적합할 수 있게 합니다.

수학적 세부 사항

예를 들어 계수에서 **다항 특성**을 구성해 단순 선형 회귀를 확장할 수 있습니다. 표준 선형 회귀의 경우 2차원 데이터에 대한 모델은 다음과 같을 수 있습니다.

\[\hat{y}(w, x) = w_0 + w_1 x_1 + w_2 x_2\]

데이터에 평면 대신 포물면을 적합하려면 특성을 2차 다항식으로 결합해 모델을 다음과 같이 만들 수 있습니다.

\[\hat{y}(w, x) = w_0 + w_1 x_1 + w_2 x_2 + w_3 x_1 x_2 + w_4 x_1^2 + w_5 x_2^2\]

(때로는 놀라운) 사실은 이것이 *여전히 선형 모델*이라는 것입니다. 이를 이해하기 위해 새로운 특성 집합을 만든다고 생각해 봅시다.

\[z = [x_1, x_2, x_1 x_2, x_1^2, x_2^2]\]

데이터에 이렇게 새 이름을 붙이면 문제를 다음과 같이 쓸 수 있습니다.

\[\hat{y}(w, z) = w_0 + w_1 z_1 + w_2 z_2 + w_3 z_3 + w_4 z_4 + w_5 z_5\]

결과로 얻은 *다항 회귀*는 위에서 고려한 것과 같은 부류의 선형 모델이며(즉 모델이 \(w\)에 대해 선형입니다) 같은 기법으로 풀 수 있음을 알 수 있습니다. 이런 기저 함수로 만든 더 높은 차원의 공간에서 선형 적합을 고려하면 모델은 훨씬 더 다양한 데이터에 적합할 수 있는 유연성을 갖게 됩니다.

다음은 여러 차수의 다항 특성을 사용해 이 발상을 1차원 데이터에 적용한 예입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_polynomial_interpolation_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_polynomial_interpolation_001.png.webp)](https://scikit-learn.org/stable/auto_examples/linear_model/plot_polynomial_interpolation.html)

이 그림은 입력 데이터 행렬을 주어진 차수의 새 데이터 행렬로 변환하는 [`PolynomialFeatures`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.PolynomialFeatures.html#sklearn.preprocessing.PolynomialFeatures "(sklref에서)") 변환기로 만들었습니다. 다음과 같이 사용할 수 있습니다:

```python
>>> from sklearn.preprocessing import PolynomialFeatures
>>> import numpy as np
>>> X = np.arange(6).reshape(3, 2)
>>> X
array([[0, 1],
       [2, 3],
       [4, 5]])
>>> poly = PolynomialFeatures(degree=2)
>>> poly.fit_transform(X)
array([[ 1.,  0.,  1.,  0.,  0.,  1.],
       [ 1.,  2.,  3.,  4.,  6.,  9.],
       [ 1.,  4.,  5., 16., 20., 25.]])
```

`X`의 특성이 \([x_1, x_2]\)에서 \([1, x_1, x_2, x_1^2, x_1 x_2, x_2^2]\)로 변환되었으며, 이제 어떤 선형 모델에서도 사용할 수 있습니다.

이런 종류의 전처리는 [파이프라인](compose.md#pipeline) 도구로 간소화할 수 있습니다. 단순한 다항 회귀를 나타내는 단일 객체를 다음과 같이 만들어 사용할 수 있습니다:

```python
>>> from sklearn.preprocessing import PolynomialFeatures
>>> from sklearn.linear_model import LinearRegression
>>> from sklearn.pipeline import Pipeline
>>> import numpy as np
>>> model = Pipeline([('poly', PolynomialFeatures(degree=3)),
...                   ('linear', LinearRegression(fit_intercept=False))])
>>> # fit to an order-3 polynomial data
>>> x = np.arange(5)
>>> y = 3 - 2 * x + x ** 2 - x ** 3
>>> model = model.fit(x[:, np.newaxis], y)
>>> model.named_steps['linear'].coef_
array([ 3., -2.,  1., -1.])
```

다항 특성으로 훈련한 선형 모델은 입력 다항식의 계수를 정확히 복원할 수 있습니다.

어떤 경우에는 단일 특성의 더 높은 거듭제곱을 포함할 필요 없이, 최대 \(d\)개의 서로 다른 특성을 곱한 이른바 *상호작용 특성*만 있으면 됩니다. 이는 [`PolynomialFeatures`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.PolynomialFeatures.html#sklearn.preprocessing.PolynomialFeatures "(sklref에서)")에서 `interaction_only=True`로 설정해 얻을 수 있습니다.

예를 들어 불리언 특성을 다룰 때는 모든 \(n\)에 대해 \(x_i^n = x_i\)이므로 쓸모가 없지만, \(x_i x_j\)는 두 불리언의 논리곱을 나타냅니다. 이렇게 하면 선형 분류기로 XOR 문제를 풀 수 있습니다:

```python
>>> from sklearn.linear_model import Perceptron
>>> from sklearn.preprocessing import PolynomialFeatures
>>> import numpy as np
>>> X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
>>> y = X[:, 0] ^ X[:, 1]
>>> y
array([0, 1, 1, 0])
>>> X = PolynomialFeatures(interaction_only=True).fit_transform(X).astype(int)
>>> X
array([[1, 0, 0, 0],
       [1, 0, 1, 0],
       [1, 1, 0, 0],
       [1, 1, 1, 1]])
>>> clf = Perceptron(fit_intercept=False, max_iter=10, tol=None,
...                  shuffle=False).fit(X, y)
```

그리고 분류기의 “예측”은 완벽합니다:

```python
>>> clf.predict(X)
array([0, 1, 1, 0])
>>> clf.score(X, y)
1.0
```
