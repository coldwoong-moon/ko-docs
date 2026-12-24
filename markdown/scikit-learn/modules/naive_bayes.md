<!-- 원문: https://scikit-learn.org/stable/modules/naive_bayes.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 1.9. 나이브 베이즈

나이브 베이즈 방법은 클래스 변수의 값이 주어졌을 때 모든 특성 쌍이 조건부 독립이라는 “나이브(순진한)” 가정과 함께 베이즈 정리를 적용하는 지도 학습 알고리즘의 집합입니다. 베이즈 정리는 클래스 변수 \(y\)와 종속 특성 벡터 \(x_1\)부터 \(x_n\)까지가 주어졌을 때 다음 관계가 성립한다고 말합니다.

\[P(y \mid x_1, \dots, x_n) = \frac{P(y) P(x_1, \dots, x_n \mid y)}
{P(x_1, \dots, x_n)}\]

다음과 같은 나이브 조건부 독립 가정을 사용하면

\[P(x_i | y, x_1, \dots, x_{i-1}, x_{i+1}, \dots, x_n) = P(x_i | y),\]

모든 \(i\)에 대해 이 관계는 다음과 같이 단순해집니다.

\[P(y \mid x_1, \dots, x_n) = \frac{P(y) \prod_{i=1}^{n} P(x_i \mid y)}
{P(x_1, \dots, x_n)}\]

\(P(x_1, \dots, x_n)\)은 입력이 주어지면 상수이므로 다음 분류 규칙을 사용할 수 있습니다.

\[ \begin{align}\begin{aligned}P(y \mid x_1, \dots, x_n) \propto P(y) \prod_{i=1}^{n} P(x_i \mid y)\\\Downarrow\\\hat{y} = \arg\max_y P(y) \prod_{i=1}^{n} P(x_i \mid y),\end{aligned}\end{align} \]

그리고 최대 사후 확률(MAP) 추정을 사용해 \(P(y)\)와 \(P(x_i \mid y)\)를 추정할 수 있습니다. 이때 전자는 훈련 세트에서 클래스 \(y\)의 상대 빈도입니다.

여러 나이브 베이즈 분류기는 주로 \(P(x_i \mid y)\)의 분포에 대한 가정이 서로 다릅니다.

나이브 베이즈 분류기는 겉보기에 지나치게 단순한 가정에도 불구하고 많은 실제 상황에서 꽤 잘 작동해 왔으며, 문서 분류와 스팸 필터링이 잘 알려진 예입니다. 필요한 매개변수를 추정하는 데 적은 양의 훈련 데이터만 있으면 됩니다. (나이브 베이즈가 왜 잘 작동하는지, 어떤 종류의 데이터에서 그런지에 관한 이론적 이유는 아래 참고 문헌을 참고하세요.)

나이브 베이즈 학습기와 분류기는 더 정교한 방법에 비해 매우 빠를 수 있습니다. 클래스 조건부 특성 분포가 서로 분리되므로 각 분포를 1차원 분포로 독립적으로 추정할 수 있습니다. 이는 다시 차원의 저주에서 비롯되는 문제를 완화하는 데 도움이 됩니다.

반면 나이브 베이즈는 괜찮은 분류기로 알려져 있지만 추정기로는 좋지 않다고 알려져 있으므로, `predict_proba`의 확률 출력을 너무 진지하게 받아들여서는 안 됩니다.

참고 문헌

- H. Zhang (2004). [The optimality of Naive Bayes.](https://www.cs.unb.ca/~hzhang/publications/FLAIRS04ZhangH.pdf)
  Proc. FLAIRS.

## 1.9.1. 가우스 나이브 베이즈

[`GaussianNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.GaussianNB.html#sklearn.naive_bayes.GaussianNB "(sklref에서)")는 분류를 위한 가우스 나이브 베이즈 알고리즘을 구현합니다. 특성의 가능도는 가우스 분포로 가정합니다.

\[P(x_i \mid y) = \frac{1}{\sqrt{2\pi\sigma^2_y}} \exp\left(-\frac{(x_i - \mu_y)^2}{2\sigma^2_y}\right)\]

매개변수 \(\sigma_y\)와 \(\mu_y\)는 최대 가능도를 사용해 추정합니다.

```python
>>> from sklearn.datasets import load_iris
>>> from sklearn.model_selection import train_test_split
>>> from sklearn.naive_bayes import GaussianNB
>>> X, y = load_iris(return_X_y=True)
>>> X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.5, random_state=0)
>>> gnb = GaussianNB()
>>> y_pred = gnb.fit(X_train, y_train).predict(X_test)
>>> print("Number of mislabeled points out of a total %d points : %d"
...       % (X_test.shape[0], (y_test != y_pred).sum()))
Number of mislabeled points out of a total 75 points : 4
```

## 1.9.2. 다항 나이브 베이즈

[`MultinomialNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.MultinomialNB.html#sklearn.naive_bayes.MultinomialNB "(sklref에서)")는 다항 분포를 따르는 데이터를 위한 나이브 베이즈 알고리즘을 구현하며, 텍스트 분류에 사용되는 두 가지 고전적인 나이브 베이즈 변형 중 하나입니다(텍스트 분류에서는 데이터를 보통 단어 벡터 카운트로 표현하지만, 실제로는 tf-idf 벡터도 잘 작동하는 것으로 알려져 있습니다). 분포는 각 클래스 \(y\)에 대한 벡터 \(\theta_y = (\theta_{y1},\ldots,\theta_{yn})\)으로 매개변수화됩니다. 여기서 \(n\)은 특성의 수(텍스트 분류에서는 어휘의 크기)이고, \(\theta_{yi}\)는 클래스 \(y\)에 속하는 샘플에 특성 \(i\)가 나타날 확률 \(P(x_i \mid y)\)입니다.

매개변수 \(\theta_y\)는 최대 가능도의 평활화된 버전, 즉 상대 빈도 계산으로 추정합니다.

\[\hat{\theta}_{yi} = \frac{ N_{yi} + \alpha}{N_y + \alpha n}\]

여기서 \(N_{yi} = \sum_{x \in T} x_i\)는 훈련 세트 \(T\)에서 클래스 \(y\)의 모든 샘플에 특성 \(i\)가 나타나는 횟수이고, \(N_{y} = \sum_{i=1}^{n} N_{yi}\)는 클래스 \(y\)에 대한 모든 특성의 총 횟수입니다.

평활화 사전값 \(\alpha \ge 0\)은 학습 샘플에 없는 특성을 고려하며 이후 계산에서 확률이 0이 되는 것을 막습니다. \(\alpha = 1\)로 설정하는 것을 라플라스 평활화라고 하고, \(\alpha < 1\)인 경우를 리드스톤 평활화라고 합니다.

## 1.9.3. 보완 나이브 베이즈

[`ComplementNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.ComplementNB.html#sklearn.naive_bayes.ComplementNB "(sklref에서)")는 보완 나이브 베이즈(CNB) 알고리즘을 구현합니다. CNB는 표준 다항 나이브 베이즈(MNB) 알고리즘을 변형한 것으로, 불균형 데이터셋에 특히 적합합니다. 구체적으로 CNB는 각 클래스의 *여집합*에서 얻은 통계량을 사용해 모델의 가중치를 계산합니다. CNB의 고안자들은 CNB의 매개변수 추정값이 MNB보다 더 안정적임을 경험적으로 보였습니다. 또한 CNB는 텍스트 분류 작업에서 MNB보다 (종종 상당한 차이로) 꾸준히 더 나은 성능을 냅니다.

가중치 계산

가중치를 계산하는 절차는 다음과 같습니다.

\[ \begin{align}\begin{aligned}\hat{\theta}_{ci} = \frac{\alpha_i + \sum_{j:y_j \neq c} d_{ij}}
{\alpha + \sum_{j:y_j \neq c} \sum_{k} d_{kj}}\\w_{ci} = \log \hat{\theta}_{ci}\\w_{ci} = \frac{w_{ci}}{\sum_{j} |w_{cj}|}\end{aligned}\end{align} \]

여기서 합은 클래스 \(c\)에 속하지 않는 모든 문서 \(j\)에 대한 것이고, \(d_{ij}\)는 문서 \(j\)에서 용어 \(i\)의 카운트 또는 tf-idf 값이며, \(\alpha_i\)는 MNB에 있는 것과 같은 평활화 하이퍼파라미터이고, \(\alpha = \sum_{i} \alpha_i\)입니다. 두 번째 정규화는 MNB에서 긴 문서가 매개변수 추정값을 지배하는 경향을 해결합니다. 분류 규칙은 다음과 같습니다.

\[\hat{c} = \arg\min_c \sum_{i} t_i w_{ci}\]

즉 문서는 여집합과 *가장 덜* 일치하는 클래스에 할당됩니다.

참고 문헌

- Rennie, J. D., Shih, L., Teevan, J., & Karger, D. R. (2003).
  [Tackling the poor assumptions of naive bayes text classifiers.](https://people.csail.mit.edu/jrennie/papers/icml03-nb.pdf)
  In ICML (Vol. 3, pp. 616-623).

## 1.9.4. 베르누이 나이브 베이즈

[`BernoulliNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.BernoulliNB.html#sklearn.naive_bayes.BernoulliNB "(sklref에서)")는 다변량 베르누이 분포를 따르는 데이터를 위한 나이브 베이즈 훈련 알고리즘과 분류 알고리즘을 구현합니다. 즉 특성이 여러 개일 수 있지만 각 특성은 이진값(베르누이, 불리언) 변수로 가정합니다. 따라서 이 클래스에서는 샘플을 이진값 특성 벡터로 표현해야 합니다. 다른 종류의 데이터를 받으면 [`BernoulliNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.BernoulliNB.html#sklearn.naive_bayes.BernoulliNB "(sklref에서)") 인스턴스는 (`binarize` 매개변수에 따라) 입력을 이진화할 수 있습니다.

베르누이 나이브 베이즈의 결정 규칙은 다음에 기반합니다.

\[P(x_i \mid y) = P(x_i = 1 \mid y) x_i + (1 - P(x_i = 1 \mid y)) (1 - x_i)\]

이 규칙은 클래스 \(y\)의 지표인 특성 \(i\)가 나타나지 않는 것에 명시적으로 페널티를 준다는 점에서 다항 NB의 규칙과 다릅니다. 다항 변형에서는 나타나지 않는 특성을 단순히 무시합니다.

텍스트 분류의 경우 (단어 카운트 벡터가 아니라) 단어 출현 벡터를 사용해 이 분류기를 훈련하고 사용할 수 있습니다. [`BernoulliNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.BernoulliNB.html#sklearn.naive_bayes.BernoulliNB "(sklref에서)")는 일부 데이터셋, 특히 문서가 짧은 데이터셋에서 성능이 더 좋을 수 있습니다. 시간이 허락한다면 두 모델을 모두 평가해 보는 것이 좋습니다.

참고 문헌

- C.D. Manning, P. Raghavan and H. Schütze (2008). Introduction to
  Information Retrieval. Cambridge University Press, pp. 234-265.
- A. McCallum and K. Nigam (1998).
  [A comparison of event models for Naive Bayes text classification.](https://cdn.aaai.org/Workshops/1998/WS-98-05/WS98-05-007.pdf)
  Proc. AAAI/ICML-98 Workshop on Learning for Text Categorization, pp. 41-48.
- V. Metsis, I. Androutsopoulos and G. Paliouras (2006).
  [Spam filtering with Naive Bayes – Which Naive Bayes?](https://www2.aueb.gr/users/ion/docs/ceas2006_paper.pdf)
  3rd Conf. on Email and Anti-Spam (CEAS).

## 1.9.5. 범주형 나이브 베이즈

[`CategoricalNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.CategoricalNB.html#sklearn.naive_bayes.CategoricalNB "(sklref에서)")는 범주형 분포를 따르는 데이터를 위한 범주형 나이브 베이즈 알고리즘을 구현합니다. 인덱스 \(i\)로 나타내는 각 특성에 고유한 범주형 분포가 있다고 가정합니다.

훈련 세트 \(X\)의 각 특성 \(i\)에 대해 [`CategoricalNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.CategoricalNB.html#sklearn.naive_bayes.CategoricalNB "(sklref에서)")는 클래스 y를 조건으로 하는 X의 각 특성 i의 범주형 분포를 추정합니다. 샘플의 인덱스 집합은 \(J = \{ 1, \dots, m \}\)으로 정의하며, \(m\)은 샘플의 수입니다.

확률 계산

클래스 \(c\)가 주어졌을 때 특성 \(i\)에서 범주 \(t\)의 확률은 다음과 같이 추정합니다.

\[P(x_i = t \mid y = c \: ;\, \alpha) = \frac{ N_{tic} + \alpha}{N_{c} +
\alpha n_i},\]

여기서 \(N_{tic} = |\{j \in J \mid x_{ij} = t, y_j = c\}|\)는 클래스 \(c\)에 속하는 샘플 \(x_{i}\)에 범주 \(t\)가 나타나는 횟수이고, \(N_{c} = |\{ j \in J\mid y_j = c\}|\)는 클래스가 c인 샘플의 수이며, \(\alpha\)는 평활화 매개변수이고, \(n_i\)는 특성 \(i\)에서 사용할 수 있는 범주의 수입니다.

[`CategoricalNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.CategoricalNB.html#sklearn.naive_bayes.CategoricalNB "(sklref에서)")는 각 특성 \(i\)의 모든 범주가 숫자 \(0, ..., n_i - 1\)로 표현되도록 샘플 행렬 \(X\)가 (예를 들어 [`OrdinalEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.OrdinalEncoder.html#sklearn.preprocessing.OrdinalEncoder "(sklref에서)")를 사용해) 인코딩되어 있다고 가정합니다. 여기서 \(n_i\)는 특성 \(i\)에서 사용할 수 있는 범주의 수입니다.

## 1.9.6. 코어 외부 나이브 베이즈 모델 학습

나이브 베이즈 모델은 전체 훈련 세트가 메모리에 들어가지 않을 수 있는 대규모 분류 문제를 다루는 데 사용할 수 있습니다. 이런 경우를 처리하기 위해 [`MultinomialNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.MultinomialNB.html#sklearn.naive_bayes.MultinomialNB "(sklref에서)"), [`BernoulliNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.BernoulliNB.html#sklearn.naive_bayes.BernoulliNB "(sklref에서)"), [`GaussianNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.GaussianNB.html#sklearn.naive_bayes.GaussianNB "(sklref에서)")는 `partial_fit` 메서드를 제공하며, [Out-of-core classification of text documents](https://scikit-learn.org/stable/auto_examples/applications/plot_out_of_core_classification.html#sphx-glr-auto-examples-applications-plot-out-of-core-classification-py "(sklref에서)")에서 보여 주는 것처럼 다른 분류기와 마찬가지로 점진적으로 사용할 수 있습니다. 모든 나이브 베이즈 분류기는 샘플 가중치를 지원합니다.

`fit` 메서드와 달리, `partial_fit`을 처음 호출할 때는 예상되는 모든 클래스 레이블의 목록을 전달해야 합니다.

scikit-learn에서 사용할 수 있는 전략의 개요는 [코어 외부 학습](../computing/scaling_strategies.md#scaling-strategies) 문서도 참고하세요.

참고

나이브 베이즈 모델의 `partial_fit` 메서드 호출에는 약간의 계산 오버헤드가 있습니다. 가능한 한 큰, 즉 사용 가능한 RAM이 허용하는 만큼 큰 데이터 청크 크기를 사용하는 것이 좋습니다.
