<!-- 원문: https://scikit-learn.org/stable/modules/kernel_ridge.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.3. 커널 릿지 회귀

커널 릿지 회귀(KRR) [[M2012]](#m2012)는 [릿지 회귀와 분류](linear_model.md#ridge-regression)(\(L_2\)-노름 규제를 사용한 선형 최소제곱)를 [커널 트릭](https://en.wikipedia.org/wiki/Kernel_method)과 결합합니다. 따라서 해당 커널과 데이터가 유도하는 공간에서 선형 함수를 학습합니다. 비선형 커널의 경우 이는 원래 공간의 비선형 함수에 해당합니다.

[`KernelRidge`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_ridge.KernelRidge.html#sklearn.kernel_ridge.KernelRidge "(sklref에서)")가 학습하는 모델의 형태는 서포트 벡터 회귀([`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)"))와 같습니다. 하지만 사용하는 손실 함수가 다릅니다. KRR은 제곱 오차 손실을 사용하고 서포트 벡터 회귀는 \(\epsilon\)-둔감 손실을 사용하며, 둘 다 \(L_2\) 규제와 결합합니다. [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")과 달리 [`KernelRidge`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_ridge.KernelRidge.html#sklearn.kernel_ridge.KernelRidge "(sklref에서)")의 학습은 닫힌 형식으로 할 수 있으며 중간 크기의 데이터셋에서는 보통 더 빠릅니다. 반면 학습된 모델이 희소하지 않으므로, 예측할 때는 \(\epsilon > 0\)에 대해 희소 모델을 학습하는 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")보다 느립니다.

다음 그림은 사인파 타깃 함수와 다섯 번째 데이터 포인트마다 추가한 강한 잡음으로 이루어진 인공 데이터셋에서 [`KernelRidge`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_ridge.KernelRidge.html#sklearn.kernel_ridge.KernelRidge "(sklref에서)")와 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")을 비교합니다. 복잡도/규제와 RBF 커널의 대역폭을 모두 그리드 탐색으로 최적화한 [`KernelRidge`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_ridge.KernelRidge.html#sklearn.kernel_ridge.KernelRidge "(sklref에서)")와 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")의 학습된 모델을 그렸습니다. 학습된 함수는 매우 비슷하지만, [`KernelRidge`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_ridge.KernelRidge.html#sklearn.kernel_ridge.KernelRidge "(sklref에서)")의 학습은 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")의 학습보다 약 일곱 배 빠릅니다(둘 다 그리드 탐색 사용). 하지만 100,000개의 타깃값을 예측하는 속도는 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")이 세 배 이상 빠릅니다. 100개의 훈련 데이터 포인트 중 약 1/3만 서포트 벡터로 사용하는 희소 모델을 학습했기 때문입니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_kernel_ridge_regression_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_kernel_ridge_regression_001.png.webp)](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_kernel_ridge_regression.html)

다음 그림은 훈련 세트의 여러 크기에 대해 [`KernelRidge`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_ridge.KernelRidge.html#sklearn.kernel_ridge.KernelRidge "(sklref에서)")와 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")의 학습 시간과 예측 시간을 비교합니다. 중간 크기의 훈련 세트(샘플 1000개 미만)에서는 [`KernelRidge`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_ridge.KernelRidge.html#sklearn.kernel_ridge.KernelRidge "(sklref에서)")의 학습이 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")보다 빠르지만, 더 큰 훈련 세트에서는 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")이 더 잘 확장됩니다. 예측 시간 면에서는 학습된 해가 희소하므로 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")이 모든 훈련 세트 크기에서 [`KernelRidge`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_ridge.KernelRidge.html#sklearn.kernel_ridge.KernelRidge "(sklref에서)")보다 빠릅니다. 희소성의 정도, 따라서 예측 시간은 [`SVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVR.html#sklearn.svm.SVR "(sklref에서)")의 매개변수 \(\epsilon\)과 \(C\)에 따라 달라집니다. \(\epsilon = 0\)은 밀집 모델에 해당합니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_kernel_ridge_regression_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_kernel_ridge_regression_002.png.webp)](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_kernel_ridge_regression.html)

예제

- [Comparison of kernel ridge regression and SVR](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_kernel_ridge_regression.html#sphx-glr-auto-examples-miscellaneous-plot-kernel-ridge-regression-py "(sklref에서)")

참고 문헌

[[M2012](#id1)]

“Machine Learning: A Probabilistic Perspective”
Murphy, K. P. - chapter 14.4.3, pp. 492-493, The MIT Press, 2012
