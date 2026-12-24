<!-- 원문: https://scikit-learn.org/stable/modules/kernel_approximation.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 8.7. 커널 근사

이 하위 모듈에는 예를 들어 서포트 벡터 머신([서포트 벡터 머신](svm.md#svm) 참고)에서 사용하는 것과 같은 특정 커널에 대응하는 특성 매핑을 근사하는 함수가 들어 있습니다. 다음 특성 함수들은 선형 분류나 다른 알고리즘의 기초가 될 수 있는 입력의 비선형 변환을 수행합니다.

특성 맵을 암묵적으로 활용하는 [커널 트릭](https://en.wikipedia.org/wiki/Kernel_trick)에 비해 근사적인 명시적 특성 맵을 사용할 때의 장점은, 명시적 매핑이 온라인 학습에 더 적합할 수 있고 매우 큰 데이터셋에서 학습 비용을 상당히 줄일 수 있다는 것입니다. 표준 커널화된 SVM은 큰 데이터셋으로 잘 확장되지 않지만, 근사 커널 맵을 사용하면 훨씬 더 효율적인 선형 SVM을 사용할 수 있습니다. 특히 커널 맵 근사와 [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")를 결합하면 큰 데이터셋에서 비선형 학습이 가능해집니다.

근사 임베딩을 사용한 경험적 연구는 많지 않으므로, 가능하면 정확한 커널 방법과 결과를 비교하는 것이 좋습니다.

더 보기

정확한 다항 변환은 [다항 회귀: 기저 함수로 선형 모델 확장하기](linear_model.md#polynomial-regression)를 참고하세요.

## 8.7.1. 커널 근사를 위한 Nystroem 방법

[`Nystroem`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.Nystroem.html#sklearn.kernel_approximation.Nystroem "(sklref에서)")에 구현된 Nystroem 방법은 커널의 축소 랭크 근사를 위한 일반적인 방법입니다. 이 방법은 커널을 평가하는 데이터의 행/열을 비복원 추출로 부분 샘플링해 이를 달성합니다. 정확한 방법의 계산 복잡도는 \(\mathcal{O}(n^3_{\text{samples}})\)인 반면, 근사의 복잡도는 \(\mathcal{O}(n^2_{\text{components}} \cdot n_{\text{samples}})\)이며, 성능을 크게 떨어뜨리지 않고 \(n_{\text{components}} \ll n_{\text{samples}}\)로 설정할 수 있습니다 [[WS2001]](#ws2001).

데이터의 특성에 기반해 커널 행렬 \(K\)의 고윳값 분해를 구성한 다음, 샘플링된 데이터 포인트와 샘플링되지 않은 데이터 포인트로 나눌 수 있습니다.

\[\begin{split}K = U \Lambda U^T
= \begin{bmatrix} U_1 \\ U_2\end{bmatrix} \Lambda \begin{bmatrix} U_1 \\ U_2 \end{bmatrix}^T
= \begin{bmatrix} U_1 \Lambda U_1^T & U_1 \Lambda U_2^T \\ U_2 \Lambda U_1^T & U_2 \Lambda U_2^T \end{bmatrix}
\equiv \begin{bmatrix} K_{11} & K_{12} \\ K_{21} & K_{22} \end{bmatrix}\end{split}\]

여기서:

- \(U\)는 정규 직교 행렬입니다
- \(\Lambda\)는 고윳값의 대각 행렬입니다
- \(U_1\)은 선택된 샘플의 정규 직교 행렬입니다
- \(U_2\)는 선택되지 않은 샘플의 정규 직교 행렬입니다

행렬 \(K_{11}\)의 정규 직교화로 \(U_1 \Lambda U_1^T\)를 얻을 수 있고 \(U_2 \Lambda U_1^T\)(와 그 전치)를 평가할 수 있으므로, 밝혀야 할 항은 \(U_2 \Lambda U_2^T\)만 남습니다. 이를 위해 이미 평가한 행렬들로 표현할 수 있습니다.

\[\begin{split}\begin{align} U_2 \Lambda U_2^T &= \left(K_{21} U_1 \Lambda^{-1}\right) \Lambda \left(K_{21} U_1 \Lambda^{-1}\right)^T
\\&= K_{21} U_1 (\Lambda^{-1} \Lambda) \Lambda^{-1} U_1^T K_{21}^T
\\&= K_{21} U_1 \Lambda^{-1} U_1^T K_{21}^T
\\&= K_{21} K_{11}^{-1} K_{21}^T
\\&= \left( K_{21} K_{11}^{-\frac12} \right) \left( K_{21} K_{11}^{-\frac12} \right)^T
.\end{align}\end{split}\]

`fit` 중에 [`Nystroem`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.Nystroem.html#sklearn.kernel_approximation.Nystroem "(sklref에서)") 클래스는 기저 \(U_1\)을 평가하고 정규화 상수 \(K_{11}^{-\frac12}\)를 계산합니다. 이후 `transform` 중에 (`components_` 어트리뷰트로 주어지는) 기저와 새로운 데이터 포인트 `X` 사이의 커널 행렬을 결정합니다. 그런 다음 이 행렬에 `normalization_` 행렬을 곱해 최종 결과를 얻습니다.

기본적으로 [`Nystroem`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.Nystroem.html#sklearn.kernel_approximation.Nystroem "(sklref에서)")은 `rbf` 커널을 사용하지만, 어떤 커널 함수나 미리 계산된 커널 행렬이든 사용할 수 있습니다. 사용하는 샘플의 수는 계산된 특성의 차원 수이기도 하며, `n_components` 매개변수로 지정합니다.

예제

- [`Nystroem`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.Nystroem.html#sklearn.kernel_approximation.Nystroem "(sklref에서)") 커널을 사용하는 효율적인 머신러닝 파이프라인을 보여 주는 [Time-related feature engineering](https://scikit-learn.org/stable/auto_examples/applications/plot_cyclical_feature_engineering.html#sphx-glr-auto-examples-applications-plot-cyclical-feature-engineering-py "(sklref에서)") 예제를 참고하세요.
- [`Nystroem`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.Nystroem.html#sklearn.kernel_approximation.Nystroem "(sklref에서)") 커널과 [`RBFSampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.RBFSampler.html#sklearn.kernel_approximation.RBFSampler "(sklref에서)")의 비교는 [Explicit feature map approximation for RBF kernels](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_kernel_approximation.html#sphx-glr-auto-examples-miscellaneous-plot-kernel-approximation-py "(sklref에서)")를 참고하세요.

## 8.7.2. 방사 기저 함수 커널

[`RBFSampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.RBFSampler.html#sklearn.kernel_approximation.RBFSampler "(sklref에서)")는 *Random Kitchen Sinks* [[RR2007]](#rr2007)라고도 하는 방사 기저 함수 커널의 근사 매핑을 구성합니다. 이 변환은 선형 SVM 같은 선형 알고리즘을 적용하기 전에 커널 맵을 명시적으로 모델링하는 데 사용할 수 있습니다:

```python
>>> from sklearn.kernel_approximation import RBFSampler
>>> from sklearn.linear_model import SGDClassifier
>>> X = [[0, 0], [1, 1], [1, 0], [0, 1]]
>>> y = [0, 0, 1, 1]
>>> rbf_feature = RBFSampler(gamma=1, random_state=1)
>>> X_features = rbf_feature.fit_transform(X)
>>> clf = SGDClassifier(max_iter=5)
>>> clf.fit(X_features, y)
SGDClassifier(max_iter=5)
>>> clf.score(X_features, y)
1.0
```

이 매핑은 커널값에 대한 몬테카를로 근사에 의존합니다. `fit` 함수는 몬테카를로 샘플링을 수행하고, `transform` 메서드는 데이터의 매핑을 수행합니다. 이 과정에는 본질적인 무작위성이 있으므로 `fit` 함수를 호출할 때마다 결과가 다를 수 있습니다.

`fit` 함수는 두 인수를 받습니다. 하나는 특성 변환의 목표 차원 수인 `n_components`이고 다른 하나는 RBF 커널의 매개변수인 `gamma`입니다. `n_components`가 클수록 커널을 더 잘 근사하며, 커널 SVM이 만드는 것과 더 비슷한 결과를 얻습니다. 특성 함수의 “학습”은 실제로 `fit` 함수에 제공한 데이터에 의존하지 않는다는 점에 유의하세요. 데이터의 차원 수만 사용합니다. 이 방법에 관한 자세한 내용은 [[RR2007]](#rr2007)에서 찾을 수 있습니다.

주어진 `n_components` 값에 대해 [`RBFSampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.RBFSampler.html#sklearn.kernel_approximation.RBFSampler "(sklref에서)")는 [`Nystroem`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.Nystroem.html#sklearn.kernel_approximation.Nystroem "(sklref에서)")보다 덜 정확한 경우가 많습니다. 하지만 [`RBFSampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.RBFSampler.html#sklearn.kernel_approximation.RBFSampler "(sklref에서)")는 계산 비용이 더 적으므로 더 큰 특성 공간을 더 효율적으로 사용할 수 있습니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_kernel_approximation_002.png.webp](../../../scikit-learn/_images/sphx_glr_plot_kernel_approximation_002.png.webp)](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_kernel_approximation.html)

정확한 RBF 커널(왼쪽)과 근사(오른쪽)의 비교

예제

- [`Nystroem`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.Nystroem.html#sklearn.kernel_approximation.Nystroem "(sklref에서)") 커널과 [`RBFSampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.RBFSampler.html#sklearn.kernel_approximation.RBFSampler "(sklref에서)")의 비교는 [Explicit feature map approximation for RBF kernels](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_kernel_approximation.html#sphx-glr-auto-examples-miscellaneous-plot-kernel-approximation-py "(sklref에서)")를 참고하세요.

## 8.7.3. 가법 카이제곱 커널

가법 카이제곱 커널은 컴퓨터 비전에서 자주 사용하는 히스토그램에 대한 커널입니다.

여기서 사용하는 가법 카이제곱 커널은 다음과 같습니다.

\[k(x, y) = \sum_i \frac{2x_iy_i}{x_i+y_i}\]

이는 [`sklearn.metrics.pairwise.additive_chi2_kernel`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.additive_chi2_kernel.html#sklearn.metrics.pairwise.additive_chi2_kernel "(sklref에서)")과 정확히 같지는 않습니다. [[VZ2010]](#vz2010)의 저자들은 항상 양의 정부호인 위의 버전을 선호합니다. 커널이 가법적이므로 임베딩을 위해 모든 성분 \(x_i\)를 따로 취급할 수 있습니다. 따라서 몬테카를로 샘플링을 사용해 근사하는 대신 푸리에 변환을 일정한 간격으로 샘플링할 수 있습니다.

[`AdditiveChi2Sampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.AdditiveChi2Sampler.html#sklearn.kernel_approximation.AdditiveChi2Sampler "(sklref에서)") 클래스는 이 성분별 결정론적 샘플링을 구현합니다. 각 성분을 \(n\)번 샘플링해 입력 차원마다 \(2n+1\)개의 차원을 만듭니다(2의 배수는 푸리에 변환의 실수부와 허수부에서 비롯됩니다). 문헌에서 \(n\)은 보통 1이나 2로 선택하며, 데이터셋을 (\(n=2\)인 경우) `n_samples * 5 * n_features` 크기로 변환합니다.

[`AdditiveChi2Sampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.AdditiveChi2Sampler.html#sklearn.kernel_approximation.AdditiveChi2Sampler "(sklref에서)")가 제공하는 근사 특성 맵은 [`RBFSampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.RBFSampler.html#sklearn.kernel_approximation.RBFSampler "(sklref에서)")가 제공하는 근사 특성 맵과 결합해 지수화된 카이제곱 커널의 근사 특성 맵을 만들 수 있습니다. 자세한 내용은 [[VZ2010]](#vz2010)을, [`RBFSampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.RBFSampler.html#sklearn.kernel_approximation.RBFSampler "(sklref에서)")와의 결합은 [[VVZ2010]](#vvz2010)을 참고하세요.

## 8.7.4. 비대칭 카이제곱 커널

비대칭 카이제곱 커널은 다음과 같습니다.

\[k(x,y) = \prod_i \frac{2\sqrt{x_i+c}\sqrt{y_i+c}}{x_i + y_i + 2c}\]

컴퓨터 비전에서 자주 사용하는 지수화된 카이제곱 커널과 비슷한 성질이 있지만, 특성 맵을 간단한 몬테카를로로 근사할 수 있습니다.

[`SkewedChi2Sampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.SkewedChi2Sampler.html#sklearn.kernel_approximation.SkewedChi2Sampler "(sklref에서)")의 사용법은 위에서 설명한 [`RBFSampler`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.RBFSampler.html#sklearn.kernel_approximation.RBFSampler "(sklref에서)")의 사용법과 같습니다. 유일한 차이는 \(c\)라고 하는 자유 매개변수입니다. 이 매핑의 동기와 수학적 세부 사항은 [[LS2010]](#ls2010)을 참고하세요.

## 8.7.5. 텐서 스케치를 통한 다항 커널 근사

[다항 커널](metrics.md#polynomial-kernel)은 다음과 같이 주어지는 널리 쓰이는 유형의 커널 함수입니다.

\[k(x, y) = (\gamma x^\top y +c_0)^d\]

여기서:

- `x`, `y`는 입력 벡터입니다
- `d`는 커널 차수입니다

직관적으로 차수가 `d`인 다항 커널의 특성 공간은 입력 특성 사이의 가능한 모든 `d`차 곱으로 이루어지며, 이를 통해 이 커널을 사용하는 학습 알고리즘은 특성 사이의 상호작용을 고려할 수 있습니다.

[`PolynomialCountSketch`](https://scikit-learn.org/stable/modules/generated/sklearn.kernel_approximation.PolynomialCountSketch.html#sklearn.kernel_approximation.PolynomialCountSketch "(sklref에서)")에 구현된 TensorSketch [[PP2013]](#pp2013) 방법은 다항 커널 근사를 위한, 확장 가능하고 입력 데이터에 독립적인 방법입니다. 이는 특성 해싱과 비슷하지만 여러 개의 독립적인 해시 함수를 사용하는 차원 축소 기법인 카운트 스케치 [[WIKICS]](#wikics) [[CCF2002]](#ccf2002)의 개념에 기반합니다. TensorSketch는 두 벡터의 외적(또는 벡터와 자기 자신의 외적)의 카운트 스케치를 얻으며, 이는 다항 커널 특성 공간의 근사로 사용할 수 있습니다. 특히 외적을 명시적으로 계산하는 대신, TensorSketch는 벡터들의 카운트 스케치를 계산한 다음 고속 푸리에 변환을 통한 다항식 곱셈을 사용해 외적의 카운트 스케치를 계산합니다.

편리하게도 TensorSketch의 훈련 단계는 단순히 몇 가지 확률 변수를 초기화하는 것으로 이루어집니다. 따라서 입력 데이터에 독립적입니다. 즉 입력 특성의 수에만 의존하고 데이터값에는 의존하지 않습니다. 또한 이 방법은 샘플을 \(\mathcal{O}(n_{\text{samples}}(n_{\text{features}} + n_{\text{components}} \log(n_{\text{components}})))\) 시간에 변환할 수 있습니다. 여기서 \(n_{\text{components}}\)는 `n_components`로 결정되는 원하는 출력 차원입니다.

예제

- [Scalable learning with polynomial kernel approximation](https://scikit-learn.org/stable/auto_examples/kernel_approximation/plot_scalable_poly_kernels.html#sphx-glr-auto-examples-kernel-approximation-plot-scalable-poly-kernels-py "(sklref에서)")

## 8.7.6. 수학적 세부 사항

서포트 벡터 머신이나 커널화된 PCA 같은 커널 방법은 재생 커널 힐베르트 공간의 성질에 의존합니다. 어떤 양의 정부호 커널 함수 \(k\)(이른바 머서 커널)에 대해서든 다음을 만족하는 힐베르트 공간 \(\mathcal{H}\)로의 매핑 \(\phi\)가 존재한다는 것이 보장됩니다.

\[k(x,y) = \langle \phi(x), \phi(y) \rangle\]

여기서 \(\langle \cdot, \cdot \rangle\)은 힐베르트 공간의 내적을 나타냅니다.

선형 서포트 벡터 머신이나 PCA 같은 알고리즘이 데이터 포인트 \(x_i\)의 스칼라곱에만 의존하면 \(k(x_i, x_j)\)의 값을 사용할 수 있으며, 이는 매핑된 데이터 포인트 \(\phi(x_i)\)에 알고리즘을 적용하는 것에 해당합니다. \(k\)를 사용하는 장점은 매핑 \(\phi\)를 명시적으로 계산할 필요가 전혀 없어 임의로 큰(심지어 무한한) 특성을 사용할 수 있다는 것입니다.

커널 방법의 단점 하나는 최적화하는 동안 많은 커널값 \(k(x_i, x_j)\)를 저장해야 할 수 있다는 것입니다. 커널화된 분류기를 새로운 데이터 \(y_j\)에 적용하면, 예측하기 위해 훈련 세트에 있는 서로 다른 많은 \(x_i\)에 대해 \(k(x_i, y_j)\)를 계산해야 할 수 있습니다.

이 하위 모듈의 클래스를 사용하면 임베딩 \(\phi\)를 근사해 표현 \(\phi(x_i)\)를 명시적으로 다룰 수 있으므로, 커널을 적용하거나 훈련 예제를 저장할 필요가 없습니다.

참고 문헌

[[WS2001](#id2)]

[“Using the Nyström method to speed up kernel machines”](https://papers.nips.cc/paper_files/paper/2000/hash/19de10adbaa1b2ee13f77f679fa1483a-Abstract.html)
Williams, C.K.I.; Seeger, M. - 2001.

[RR2007]
([1](#id3),[2](#id4))

[“Random features for large-scale kernel machines”](https://papers.nips.cc/paper/2007/hash/013a006f03dbc5392effeb8f18fda755-Abstract.html)
Rahimi, A. and Recht, B. - Advances in neural information processing 2007,

[[LS2010](#id8)]

[“Random Fourier approximations for skewed multiplicative histogram kernels”](https://www.researchgate.net/publication/221114584_Random_Fourier_Approximations_for_Skewed_Multiplicative_Histogram_Kernels) Li, F., Ionescu, C., and Sminchisescu, C. - Pattern Recognition, DAGM 2010, Lecture Notes in Computer Science.

[VZ2010]
([1](#id5),[2](#id6))

[“Efficient additive kernels via explicit feature maps”](https://www.robots.ox.ac.uk/~vgg/publications/2011/Vedaldi11/vedaldi11.pdf)
Vedaldi, A. and Zisserman, A. - Computer Vision and Pattern Recognition 2010

[[VVZ2010](#id7)]

[“Generalized RBF feature maps for Efficient Detection”](https://www.robots.ox.ac.uk/~vgg/publications/2010/Sreekanth10/sreekanth10.pdf)
Vempati, S. and Vedaldi, A. and Zisserman, A. and Jawahar, CV - 2010

[[PP2013](#id9)]

[“Fast and scalable polynomial kernels via explicit feature maps”](https://doi.org/10.1145/2487575.2487591)
Pham, N., & Pagh, R. - 2013

[[CCF2002](#id11)]

[“Finding frequent items in data streams”](https://www.cs.princeton.edu/courses/archive/spring04/cos598B/bib/CharikarCF.pdf)
Charikar, M., Chen, K., & Farach-Colton - 2002

[[WIKICS](#id10)]

[“Wikipedia: Count sketch”](https://en.wikipedia.org/wiki/Count_sketch)
