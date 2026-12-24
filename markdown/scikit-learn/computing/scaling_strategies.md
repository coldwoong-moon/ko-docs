<!-- 원문: https://scikit-learn.org/stable/computing/scaling_strategies.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 10.1. 계산 규모를 확장하는 전략: 더 큰 데이터

어떤 애플리케이션에서는 예제나 특성(또는 둘 다)의 양이나 이를 처리해야 하는 속도가 기존 접근 방식으로 감당하기 어렵습니다. 이런 경우 scikit-learn에는 시스템을 확장하기 위해 고려할 수 있는 여러 선택지가 있습니다.

## 10.1.1. 코어 외부 학습으로 인스턴스에 따라 확장하기

코어 외부(또는 “외부 메모리”) 학습은 컴퓨터의 주 메모리(RAM)에 들어가지 않는 데이터에서 학습하는 데 사용하는 기법입니다.

다음은 이 목표를 달성하도록 설계된 시스템의 개요입니다.

1. 인스턴스를 스트리밍하는 방법
2. 인스턴스에서 특성을 추출하는 방법
3. 점진적 알고리즘

### 10.1.1.1. 인스턴스 스트리밍하기

기본적으로 1.은 하드 드라이브의 파일, 데이터베이스, 네트워크 스트림 등에서 인스턴스를 내보내는 리더일 수 있습니다. 하지만 이를 달성하는 방법에 관한 세부 사항은 이 문서의 범위를 벗어납니다.

### 10.1.1.2. 특성 추출하기

2.는 scikit-learn이 지원하는 다양한 [특성 추출](../modules/feature_extraction.md#feature-extraction) 방법 중에서 특성을 추출하는 어떤 관련 방법이든 될 수 있습니다. 하지만 벡터화가 필요하고 특성이나 값의 집합을 미리 알 수 없는 데이터를 다룰 때는 명시적으로 주의해야 합니다. 좋은 예는 훈련 중에 알 수 없는 용어가 발견될 가능성이 높은 텍스트 분류입니다. 애플리케이션 관점에서 데이터를 여러 번 훑는 것이 합리적이면 상태가 있는 벡터화기를 사용할 수 있습니다. 그렇지 않으면 상태가 없는 특성 추출기를 사용해 난도를 높일 수 있습니다. 현재 이를 수행하는 권장 방법은 이른바 [해싱 트릭](../modules/feature_extraction.md#feature-hashing)을 사용하는 것으로, Python 딕셔너리의 리스트로 표현된 범주형 변수가 있는 데이터셋에는 [`sklearn.feature_extraction.FeatureHasher`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.FeatureHasher.html#sklearn.feature_extraction.FeatureHasher "(sklref에서)")로, 텍스트 문서에는 [`sklearn.feature_extraction.text.HashingVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.HashingVectorizer.html#sklearn.feature_extraction.text.HashingVectorizer "(sklref에서)")로 구현되어 있습니다.

### 10.1.1.3. 점진적 학습

마지막으로 3.에 대해서는 scikit-learn 안에 여러 선택지가 있습니다. 모든 알고리즘이 점진적으로(즉 모든 인스턴스를 한 번에 보지 않고) 학습할 수 있는 것은 아니지만, `partial_fit` API를 구현하는 모든 추정기가 후보입니다. 사실 인스턴스의 미니배치에서 점진적으로 학습하는 능력(때로 “온라인 학습”이라고 함)은, 주어진 어떤 시점에도 주 메모리에 적은 양의 인스턴스만 있도록 보장하므로 코어 외부 학습의 핵심입니다. 관련성과 메모리 사용량의 균형을 이루는 좋은 미니배치 크기를 선택하려면 어느 정도 튜닝이 필요할 수 있습니다 [[1]](#id2).

다음은 여러 작업을 위한 점진적 추정기 목록입니다.

- **분류**
    - [`sklearn.naive_bayes.MultinomialNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.MultinomialNB.html#sklearn.naive_bayes.MultinomialNB "(sklref에서)")
    - [`sklearn.naive_bayes.BernoulliNB`](https://scikit-learn.org/stable/modules/generated/sklearn.naive_bayes.BernoulliNB.html#sklearn.naive_bayes.BernoulliNB "(sklref에서)")
    - [`sklearn.linear_model.Perceptron`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Perceptron.html#sklearn.linear_model.Perceptron "(sklref에서)")
    - [`sklearn.linear_model.SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")
    - [`sklearn.neural_network.MLPClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPClassifier.html#sklearn.neural_network.MLPClassifier "(sklref에서)")
- **회귀**
    - [`sklearn.linear_model.SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)")
    - [`sklearn.neural_network.MLPRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neural_network.MLPRegressor.html#sklearn.neural_network.MLPRegressor "(sklref에서)")
- **군집화**
    - [`sklearn.cluster.MiniBatchKMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.MiniBatchKMeans.html#sklearn.cluster.MiniBatchKMeans "(sklref에서)")
    - [`sklearn.cluster.Birch`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.Birch.html#sklearn.cluster.Birch "(sklref에서)")
- **분해 / 특성 추출**
    - [`sklearn.decomposition.MiniBatchDictionaryLearning`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.MiniBatchDictionaryLearning.html#sklearn.decomposition.MiniBatchDictionaryLearning "(sklref에서)")
    - [`sklearn.decomposition.IncrementalPCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.IncrementalPCA.html#sklearn.decomposition.IncrementalPCA "(sklref에서)")
    - [`sklearn.decomposition.LatentDirichletAllocation`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.LatentDirichletAllocation.html#sklearn.decomposition.LatentDirichletAllocation "(sklref에서)")
    - [`sklearn.decomposition.MiniBatchNMF`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.MiniBatchNMF.html#sklearn.decomposition.MiniBatchNMF "(sklref에서)")
- **전처리**
    - [`sklearn.preprocessing.StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")
    - [`sklearn.preprocessing.MinMaxScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MinMaxScaler.html#sklearn.preprocessing.MinMaxScaler "(sklref에서)")
    - [`sklearn.preprocessing.MaxAbsScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.MaxAbsScaler.html#sklearn.preprocessing.MaxAbsScaler "(sklref에서)")

분류에서 다소 중요한 점은 상태가 없는 특성 추출 루틴은 새로운/본 적 없는 속성에 대처할 수 있더라도, 점진적 학습기 자체는 새로운/본 적 없는 타깃 클래스에 대처하지 못할 수 있다는 것입니다. 이 경우 `classes=` 매개변수를 사용해 첫 번째 `partial_fit` 호출에 가능한 모든 클래스를 전달해야 합니다.

적절한 알고리즘을 선택할 때 고려해야 할 또 다른 측면은 시간이 지남에 따라 모든 알고리즘이 각 예제에 같은 중요도를 부여하는 것은 아니라는 점입니다. 즉 `Perceptron`은 많은 예제를 본 다음에도 잘못 레이블이 지정된 예제에 여전히 민감한 반면, `SGD*` 계열은 이런 종류의 결함에 더 강건합니다. 반대로 후자는 시간이 지남에 따라 학습률이 감소하므로, 눈에 띄게 다르지만 올바르게 레이블이 지정된 예제가 스트림의 뒤쪽에서 나타나면 덜 중요하게 여기는 경향도 있습니다.

### 10.1.1.4. 예제

마지막으로 [Out-of-core classification of text documents](https://scikit-learn.org/stable/auto_examples/applications/plot_out_of_core_classification.html#sphx-glr-auto-examples-applications-plot-out-of-core-classification-py "(sklref에서)")라는 본격적인 예제가 있습니다. 이 예제는 코어 외부 학습 시스템을 구축하려는 사람들에게 출발점을 제공하는 것을 목표로 하며, 위에서 논의한 대부분의 개념을 보여 줍니다.

또한 처리한 예제의 수에 따른 여러 알고리즘의 성능 변화도 보여 줍니다.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_out_of_core_classification_001.png)**

이제 여러 부분의 계산 시간을 살펴보면 벡터화가 학습 자체보다 훨씬 비용이 크다는 것을 알 수 있습니다. 여러 알고리즘 중에서 `MultinomialNB`가 가장 비용이 크지만, 미니배치의 크기를 늘리면 그 오버헤드를 완화할 수 있습니다(연습: 프로그램에서 `minibatch_size`를 100과 10000으로 바꾸고 비교해 보세요).

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_out_of_core_classification_003.png)**

### 10.1.1.5. 참고

[[1](#id1)]

알고리즘에 따라 미니배치 크기가 결과에 영향을 줄 수도 있고 그렇지 않을 수도 있습니다. SGD*와 이산 NaiveBayes는 진정한 온라인 방식이며 배치 크기의 영향을 받지 않습니다. 반대로 MiniBatchKMeans의 수렴 속도는 배치 크기의 영향을 받습니다. 또한 메모리 사용량도 배치 크기에 따라 크게 달라질 수 있습니다.
