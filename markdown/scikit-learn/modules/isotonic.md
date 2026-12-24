<!-- 원문: https://scikit-learn.org/stable/modules/isotonic.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.15. 등위 회귀(isotonic regression)

[`IsotonicRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.isotonic.IsotonicRegression.html#sklearn.isotonic.IsotonicRegression "(sklref에서)") 클래스는 1차원 데이터에 감소하지 않는 실함수를 적합합니다. 다음 문제를 풉니다.

\[\min \sum_i w_i (y_i - \hat{y}_i)^2\]

제약 조건은 \(X_i \le X_j\)일 때마다 \(\hat{y}_i \le \hat{y}_j\)라는 것이며, 여기서 가중치 \(w_i\)는 반드시 양수이고 `X`와 `y`는 모두 임의의 실수입니다.

`increasing` 매개변수는 제약 조건을 \(X_i \le X_j\)일 때마다 \(\hat{y}_i \ge \hat{y}_j\)로 바꿉니다. ‘auto’로 설정하면 [스피어먼의 순위 상관 계수](https://en.wikipedia.org/wiki/Spearman%27s_rank_correlation_coefficient)에 따라 제약 조건을 자동으로 선택합니다.

[`IsotonicRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.isotonic.IsotonicRegression.html#sklearn.isotonic.IsotonicRegression "(sklref에서)")은 훈련 데이터에 대해 평균 제곱 오차 측면에서 타깃 \(y\)에 가장 가까운 일련의 예측 \(\hat{y}_i\)를 만듭니다. 이 예측을 보간해 보지 못한 데이터를 예측합니다. 따라서 [`IsotonicRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.isotonic.IsotonicRegression.html#sklearn.isotonic.IsotonicRegression "(sklref에서)")의 예측은 구간별 선형인 함수를 이룹니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_isotonic_regression_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_isotonic_regression_001.png.webp)](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_isotonic_regression.html)

예제

- [Isotonic Regression](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_isotonic_regression.html#sphx-glr-auto-examples-miscellaneous-plot-isotonic-regression-py "(sklref에서)")
