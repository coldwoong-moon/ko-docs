<!-- 원문: https://scikit-learn.org/stable/modules/neural_networks_supervised.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.17. 신경망 모델(지도)

경고

이 구현은 대규모 애플리케이션용이 아닙니다. 특히 scikit-learn은 GPU를 지원하지 않습니다. 훨씬 더 빠른 GPU 기반 구현과, 딥러닝 아키텍처를 만드는 데 훨씬 더 많은 유연성을 제공하는 프레임워크는 [관련 프로젝트](../related_projects.md#related-projects)를 참고하세요.

## 1.17.1. 다층 퍼셉트론

**다층 퍼셉트론(MLP)**은 데이터셋으로 훈련해 함수 \(f: R^m \rightarrow R^o\)를 학습하는 지도 학습 알고리즘입니다. 여기서 \(m\)은 입력의 차원 수이고 \(o\)는 출력의 차원 수입니다. 특성 집합 \(X = \{x_1, x_2, ..., x_m\}\)과 타깃 \(y\)가 주어지면 분류나 회귀를 위한 비선형 함수 근사기를 학습할 수 있습니다. 입력층과 출력층 사이에 은닉층이라고 하는 비선형 층이 하나 이상 있을 수 있다는 점에서 로지스틱 회귀와 다릅니다. 그림 1은 스칼라를 출력하는, 은닉층이 하나인 MLP를 보여 줍니다.

[![../../../../scikit-learn/_images/multilayerperceptron_network.png.webp](../../../scikit-learn/_images/multilayerperceptron_network.png.webp)](../../../scikit-learn/_images/multilayerperceptron_network.png.webp)

**그림 1: 은닉층이 하나인 MLP.**

입력층이라고 하는 가장 왼쪽 층은 입력 특성을 나타내는 뉴런의 집합 \(\{x_i | x_1, x_2, ..., x_m\}\)으로 이루어집니다. 은닉층의 각 뉴런은 이전 층의 값을 가중 선형 합 \(w_1x_1 + w_2x_2 + ... + w_mx_m\)으로 변환한 다음, 쌍곡탄젠트 함수 같은 비선형 활성화 함수 \(g(\cdot):R \rightarrow R\)를 적용합니다. 출력층은 마지막 은닉층에서 값을 받아 출력값으로 변환합니다.

이 모듈에는 공개 어트리뷰트 `coefs_`와 `intercepts_`가 있습니다. `coefs_`는 가중치 행렬의 목록이며, 인덱스 \(i\)의 가중치 행렬은 층 \(i\)와 층 \(i+1\) 사이의 가중치를 나타냅니다. `intercepts_`는 편향 벡터의 목록이며, 인덱스 \(i\)의 벡터는 층 \(i+1\)에 더해지는 편향값을 나타냅니다.

다층 퍼셉트론의 장점과 단점

다층 퍼셉트론의 장점은 다음과 같습니다.

- 비선형 모델을 학습할 수 있습니다.
- `partial_fit`을 사용해 실시간으로 모델을 학습(온라인 학습)할 수 있습니다.

다층 퍼셉트론(MLP)의 단점은 다음과 같습니다.

- 은닉층이 있는 MLP의 손실 함수는 볼록하지 않으며 국소 최솟값이 하나보다 많습니다. 따라서 무작위 가중치 초기화가 다르면 검증 정확도가 달라질 수 있습니다.
- MLP에서는 은닉 뉴런의 수, 층의 수, 반복 횟수 같은 여러 하이퍼파라미터를 조정해야 합니다.
- MLP는 특성 스케일링에 민감합니다.

이 단점 중 일부를 다루는 [실제 사용을 위한 팁](#mlp-tips) 절을 참고하세요.

## 1.17.2. 분류

[`MLPClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPClassifier.html#sklearn.neural_network.MLPClassifier "(sklref에서)") 클래스는 [역전파](http://ufldl.stanford.edu/tutorial/supervised/MultiLayerNeuralNetworks/#backpropagation_algorithm)를 사용해 훈련하는 다층 퍼셉트론(MLP) 알고리즘을 구현합니다.

MLP는 두 배열로 훈련합니다. 부동 소수점 특성 벡터로 표현된 훈련 샘플을 담은 크기 (n_samples, n_features)의 배열 X와, 훈련 샘플의 타깃값(클래스 레이블)을 담은 크기 (n_samples,)의 배열 y입니다:

```python
>>> from sklearn.neural_network import MLPClassifier
>>> X = [[0., 0.], [1., 1.]]
>>> y = [0, 1]
>>> clf = MLPClassifier(solver='lbfgs', alpha=1e-5,
...                     hidden_layer_sizes=(5, 2), random_state=1)
...
>>> clf.fit(X, y)
MLPClassifier(alpha=1e-05, hidden_layer_sizes=(5, 2), random_state=1,
              solver='lbfgs')
```

학습(훈련)이 끝나면 모델은 새로운 샘플의 레이블을 예측할 수 있습니다:

```python
>>> clf.predict([[2., 2.], [-1., -2.]])
array([1, 0])
```

MLP는 훈련 데이터에 비선형 모델을 적합시킬 수 있습니다. `clf.coefs_`에는 모델 매개변수를 구성하는 가중치 행렬이 들어 있습니다:

```python
>>> [coef.shape for coef in clf.coefs_]
[(2, 5), (5, 2), (2, 1)]
```

현재 [`MLPClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPClassifier.html#sklearn.neural_network.MLPClassifier "(sklref에서)")는 `predict_proba` 메서드를 실행해 확률을 추정할 수 있게 해 주는 교차 엔트로피 손실 함수만 지원합니다.

MLP는 역전파를 사용해 훈련합니다. 더 정확히 말하면 어떤 형태의 경사 하강법을 사용해 훈련하며, 그레이디언트는 역전파를 사용해 계산합니다. 분류의 경우 교차 엔트로피 손실 함수를 최소화해, 샘플 \(x\)마다 확률 추정값 \(P(y|x)\)의 벡터를 제공합니다:

```python
>>> clf.predict_proba([[2., 2.], [1., 2.]])
array([[1.967e-04, 9.998e-01],
       [1.967e-04, 9.998e-01]])
```

[`MLPClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPClassifier.html#sklearn.neural_network.MLPClassifier "(sklref에서)")는 출력 함수로 [소프트맥스](https://en.wikipedia.org/wiki/Softmax_activation_function)를 적용해 다중 클래스 분류를 지원합니다.

또한 이 모델은 샘플이 둘 이상의 클래스에 속할 수 있는 [다중 레이블 분류](multiclass.md#multiclass)를 지원합니다. 각 클래스에 대해 원시 출력은 로지스틱 함수를 통과합니다. `0.5` 이상인 값은 `1`로, 그렇지 않으면 `0`으로 반올림합니다. 샘플의 예측 출력에서 값이 `1`인 인덱스는 그 샘플에 할당된 클래스를 나타냅니다:

```python
>>> X = [[0., 0.], [1., 1.]]
>>> y = [[0, 1], [1, 1]]
>>> clf = MLPClassifier(solver='lbfgs', alpha=1e-5,
...                     hidden_layer_sizes=(15,), random_state=1)
...
>>> clf.fit(X, y)
MLPClassifier(alpha=1e-05, hidden_layer_sizes=(15,), random_state=1,
              solver='lbfgs')
>>> clf.predict([[1., 2.]])
array([[1, 1]])
>>> clf.predict([[0., 0.]])
array([[0, 1]])
```

자세한 정보는 아래 예제와 [`MLPClassifier.fit`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPClassifier.html#sklearn.neural_network.MLPClassifier.fit "(sklref에서)")의 독스트링을 참고하세요.

예제

- [Compare Stochastic learning strategies for MLPClassifier](https://scikit-learn.org/stable/auto_examples/neural_networks/plot_mlp_training_curves.html#sphx-glr-auto-examples-neural-networks-plot-mlp-training-curves-py "(sklref에서)")
- 훈련된 가중치를 시각화한 표현은 [Visualization of MLP weights on MNIST](https://scikit-learn.org/stable/auto_examples/neural_networks/plot_mnist_filters.html#sphx-glr-auto-examples-neural-networks-plot-mnist-filters-py "(sklref에서)")를 참고하세요.

## 1.17.3. 회귀

[`MLPRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPRegressor.html#sklearn.neural_network.MLPRegressor "(sklref에서)") 클래스는 출력층에 활성화 함수 없이 역전파를 사용해 훈련하는 다층 퍼셉트론(MLP)을 구현합니다. 이는 항등 함수를 활성화 함수로 사용하는 것으로도 볼 수 있습니다. 따라서 손실 함수로 제곱 오차를 사용하며, 출력은 연속값의 집합입니다.

[`MLPRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPRegressor.html#sklearn.neural_network.MLPRegressor "(sklref에서)")는 샘플에 타깃이 둘 이상 있을 수 있는 다중 출력 회귀도 지원합니다.

## 1.17.4. 규제

[`MLPRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPRegressor.html#sklearn.neural_network.MLPRegressor "(sklref에서)")와 [`MLPClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPClassifier.html#sklearn.neural_network.MLPClassifier "(sklref에서)")는 모두 규제(L2 규제) 항에 `alpha` 매개변수를 사용합니다. 이 항은 크기가 큰 가중치에 페널티를 주어 과대적합을 피하는 데 도움이 됩니다. 다음 그래프는 alpha 값에 따라 달라지는 결정 함수를 보여 줍니다.

[![../../../../scikit-learn/_images/sphx_glr_plot_mlp_alpha_001.png.webp](../../../scikit-learn/_images/sphx_glr_plot_mlp_alpha_001.png.webp)](https://scikit-learn.org/stable/auto_examples/neural_networks/plot_mlp_alpha.html)

자세한 정보는 아래 예제를 참고하세요.

예제

- [Varying regularization in Multi-layer Perceptron](https://scikit-learn.org/stable/auto_examples/neural_networks/plot_mlp_alpha.html#sphx-glr-auto-examples-neural-networks-plot-mlp-alpha-py "(sklref에서)")

## 1.17.5. 알고리즘

MLP는 [확률적 경사 하강법](https://en.wikipedia.org/wiki/Stochastic_gradient_descent), [Adam](https://arxiv.org/abs/1412.6980), [L-BFGS](https://en.wikipedia.org/wiki/Limited-memory_BFGS) 가운데 하나를 사용해 훈련합니다. 확률적 경사 하강법(SGD)은 조정이 필요한 매개변수에 대한 손실 함수의 그레이디언트를 사용해 매개변수를 갱신합니다. 즉 다음과 같습니다.

\[w \leftarrow w - \eta \left[\alpha \frac{\partial R(w)}{\partial w}
+ \frac{\partial Loss}{\partial w}\right]\]

여기서 \(\eta\)는 매개변수 공간 탐색에서 스텝 크기를 제어하는 학습률입니다. \(Loss\)는 신경망에 사용되는 손실 함수입니다.

자세한 내용은 [SGD](https://scikit-learn.org/stable/modules/sgd.html) 문서에서 찾을 수 있습니다.

Adam은 확률적 옵티마이저라는 점에서 SGD와 비슷하지만, 저차 모멘트의 적응적 추정값에 기반해 매개변수 갱신량을 자동으로 조정할 수 있습니다.

SGD나 Adam을 사용하면 훈련에서 온라인 학습과 미니배치 학습이 지원됩니다.

L-BFGS는 함수의 2차 편도함수를 나타내는 헤세 행렬을 근사하는 솔버입니다. 또한 매개변수 갱신을 수행하기 위해 헤세 행렬의 역행렬을 근사합니다. 구현에는 Scipy 버전의 [L-BFGS](https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.fmin_l_bfgs_b.html)를 사용합니다.

선택한 솔버가 ‘L-BFGS’이면 훈련에서 온라인 학습도 미니배치 학습도 지원되지 않습니다.

## 1.17.6. 복잡도

훈련 샘플이 \(n\)개, 특성이 \(m\)개, 단순하게 각각 \(h\)개의 뉴런을 담은 은닉층이 \(k\)개, 출력 뉴런이 \(o\)개 있다고 가정해 보겠습니다. 역전파의 시간 복잡도는 \(O(i \cdot n \cdot (m \cdot h + (k - 1) \cdot h \cdot h + h \cdot o))\)이며, 여기서 \(i\)는 반복 횟수입니다. 역전파는 시간 복잡도가 높으므로 적은 수의 은닉 뉴런과 적은 은닉층으로 훈련을 시작하는 것이 좋습니다.

수학적 정식화

\(x_i \in \mathbf{R}^n\)이고 \(y_i \in \{0, 1\}\)인 훈련 예제의 집합 \(\{(x_1, y_1), (x_2, y_2), \ldots, (x_n, y_n)\}\)이 주어지면, 은닉층이 하나이고 은닉 뉴런이 하나인 MLP는 함수 \(f(x) = W_2 g(W_1^T x + b_1) + b_2\)를 학습합니다. 여기서 \(W_1 \in \mathbf{R}^m\)과 \(W_2, b_1, b_2 \in \mathbf{R}\)은 모델 매개변수입니다. \(W_1, W_2\)는 각각 입력층과 은닉층의 가중치를 나타내고, \(b_1, b_2\)는 각각 은닉층과 출력층에 더해지는 편향을 나타냅니다. \(g(\cdot) : R \rightarrow R\)는 활성화 함수로, 기본값은 쌍곡탄젠트입니다. 다음과 같습니다.

\[g(z)= \frac{e^z-e^{-z}}{e^z+e^{-z}}\]

이진 분류의 경우 \(f(x)\)는 로지스틱 함수 \(g(z)=1/(1+e^{-z})\)를 통과해 0과 1 사이의 출력값이 됩니다. 0.5로 설정된 임곗값에 따라 출력이 0.5 이상인 샘플은 양성 클래스에, 나머지는 음성 클래스에 할당됩니다.

클래스가 두 개보다 많으면 \(f(x)\) 자체가 크기 (n_classes,)의 벡터가 됩니다. 로지스틱 함수 대신 다음과 같은 소프트맥스 함수를 통과합니다.

\[\text{softmax}(z)_i = \frac{\exp(z_i)}{\sum_{l=1}^k\exp(z_l)}\]

여기서 \(z_i\)는 소프트맥스 입력의 \(i\)번째 요소로 클래스 \(i\)에 해당하며, \(K\)는 클래스의 수입니다. 결과는 샘플 \(x\)가 각 클래스에 속할 확률을 담은 벡터입니다. 출력은 확률이 가장 높은 클래스입니다.

회귀에서는 출력이 \(f(x)\) 그대로이므로 출력 활성화 함수는 항등 함수입니다.

MLP는 문제 유형에 따라 다른 손실 함수를 사용합니다. 분류의 손실 함수는 평균 교차 엔트로피이며, 이진의 경우 다음과 같습니다.

\[Loss(\hat{y},y,W) = -\dfrac{1}{n}\sum_{i=0}^n(y_i \ln {\hat{y_i}} + (1-y_i) \ln{(1-\hat{y_i})}) + \dfrac{\alpha}{2n} ||W||_2^2\]

여기서 \(\alpha ||W||_2^2\)은 복잡한 모델에 페널티를 주는 L2 규제 항(페널티라고도 함)이고, \(\alpha > 0\)은 페널티의 크기를 제어하는 음이 아닌 하이퍼파라미터입니다.

회귀의 경우 MLP는 다음과 같은 평균 제곱 오차 손실 함수를 사용합니다.

\[Loss(\hat{y},y,W) = \frac{1}{2n}\sum_{i=0}^n||\hat{y}_i - y_i ||_2^2 + \frac{\alpha}{2n} ||W||_2^2\]

다층 퍼셉트론(MLP)은 무작위 초기 가중치에서 시작해 이 가중치를 반복적으로 갱신함으로써 손실 함수를 최소화합니다. 손실을 계산한 다음 역방향 패스가 손실을 출력층에서 이전 층들로 전파해, 손실을 줄이기 위한 갱신값을 각 가중치 매개변수에 제공합니다.

경사 하강법에서는 가중치에 대한 손실의 그레이디언트 \(\nabla Loss_{W}\)를 계산해 \(W\)에서 뺍니다. 더 형식적으로는 다음과 같이 표현합니다.

\[W^{i+1} = W^i - \epsilon \nabla {Loss}_{W}^{i}\]

여기서 \(i\)는 반복 단계이고, \(\epsilon\)은 0보다 큰 값을 갖는 학습률입니다.

알고리즘은 미리 설정한 최대 반복 횟수에 도달하거나 손실의 개선이 어떤 작은 수보다 작아지면 멈춥니다.

## 1.17.7. 실용적인 사용 팁

- 다층 퍼셉트론은 특성 스케일링에 민감하므로 데이터를 스케일링할 것을 강력히 권장합니다. 예를 들어 입력 벡터 X의 각 어트리뷰트를 [0, 1]이나 [-1, +1]로 스케일링하거나, 평균이 0이고 분산이 1이 되도록 표준화하세요. 의미 있는 결과를 얻으려면 테스트 세트에도 *같은* 스케일링을 적용해야 합니다. 표준화에는 [`StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")를 사용할 수 있습니다.

  ```python
  >>> from sklearn.preprocessing import StandardScaler
  >>> scaler = StandardScaler()
  >>> # Don't cheat - fit only on training data
  >>> scaler.fit(X_train)
  >>> X_train = scaler.transform(X_train)
  >>> # apply same transformation to test data
  >>> X_test = scaler.transform(X_test)
  ```

  다른 방법으로 권장되는 접근법은 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)") 안에서 [`StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")를 사용하는 것입니다.
- 적절한 규제 매개변수 \(\alpha\)는 [`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")를 사용해 찾는 것이 가장 좋으며, 보통 `10.0 ** -np.arange(1, 7)` 범위에서 찾습니다.
- 경험적으로 `L-BFGS`는 작은 데이터셋에서 더 빠르게 수렴하고 더 좋은 해를 찾는 것으로 관찰되었습니다. 하지만 비교적 큰 데이터셋에서는 `Adam`이 매우 강건합니다. 보통 빠르게 수렴하고 꽤 좋은 성능을 냅니다. 반면 모멘텀이나 네스테로프 모멘텀을 사용하는 `SGD`는 학습률을 올바르게 조정하면 이 두 알고리즘보다 성능이 더 좋을 수 있습니다.

## 1.17.8. warm_start로 더 세밀하게 제어하기

SGD에서 중단 기준이나 학습률을 더 세밀하게 제어하거나 추가로 모니터링하고 싶다면, `warm_start=True`와 `max_iter=1`을 사용하고 직접 반복하는 것이 도움이 될 수 있습니다:

```python
>>> X = [[0., 0.], [1., 1.]]
>>> y = [0, 1]
>>> clf = MLPClassifier(hidden_layer_sizes=(15,), random_state=1, max_iter=1, warm_start=True)
>>> for i in range(10):
...     clf.fit(X, y)
...     # additional monitoring / inspection
MLPClassifier(...
```

참고 문헌

- [“Learning representations by back-propagating errors.”](https://www.iro.umontreal.ca/~pift6266/A06/refs/backprop_old.pdf)
  Rumelhart, David E., Geoffrey E. Hinton, and Ronald J. Williams.
- [“Stochastic Gradient Descent”](https://leon.bottou.org/projects/sgd) L. Bottou - Website, 2010.
- [“Backpropagation”](http://ufldl.stanford.edu/wiki/index.php/Backpropagation_Algorithm)
  Andrew Ng, Jiquan Ngiam, Chuan Yu Foo, Yifan Mai, Caroline Suen - Website, 2011.
- [“Efficient BackProp”](http://yann.lecun.com/exdb/publis/pdf/lecun-98b.pdf)
  Y. LeCun, L. Bottou, G. Orr, K. Müller - In Neural Networks: Tricks of the Trade 1998.
- [“Adam: A method for stochastic optimization.”](https://arxiv.org/abs/1412.6980)
  Kingma, Diederik, and Jimmy Ba (2014)
