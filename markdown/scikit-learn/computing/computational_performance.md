<!-- 원문: https://scikit-learn.org/stable/computing/computational_performance.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 10.2. 계산 성능

어떤 애플리케이션에서는 추정기의 성능(주로 예측 시점의 지연 시간과 처리량)이 매우 중요합니다. 훈련 처리량을 고려하는 것도 흥미로울 수 있지만, (훈련이 오프라인에서 이루어지는 경우가 많은) 프로덕션 설정에서는 덜 중요한 경우가 많습니다.

여기서는 서로 다른 맥락에서 여러 scikit-learn 추정기에 기대할 수 있는 규모를 검토하고, 성능 병목을 극복하기 위한 몇 가지 팁과 요령을 제공합니다.

예측 지연 시간은 예측을 하는 데 필요한 경과 시간으로 측정합니다(예: 마이크로초 단위). 지연 시간은 분포로 보는 경우가 많으며, 운영 엔지니어는 이 분포의 주어진 백분위수(예: 90번째 백분위수)에서의 지연 시간에 초점을 맞추는 경우가 많습니다.

예측 처리량은 주어진 시간 동안 소프트웨어가 제공할 수 있는 예측의 수로 정의합니다(예: 초당 예측 수 단위).

성능 최적화의 중요한 측면은 예측 정확도를 해칠 수 있다는 것이기도 합니다. 실제로 더 단순한 모델(예: 비선형 대신 선형이거나 매개변수가 더 적은 모델)은 더 빠르게 실행되는 경우가 많지만, 더 복잡한 모델과 똑같은 데이터의 성질을 항상 고려할 수 있는 것은 아닙니다.

## 10.2.1. 예측 지연 시간

머신러닝 도구를 사용하거나 선택할 때 가질 수 있는 가장 직접적인 관심사 중 하나는 프로덕션 환경에서 예측을 할 수 있는 지연 시간입니다.

예측 지연 시간에 영향을 주는 주요 요인은 다음과 같습니다

1. 특성의 수
2. 입력 데이터의 표현과 희소성
3. 모델 복잡도
4. 특성 추출

마지막 주요 매개변수는 예측을 일괄로 할지 한 번에 하나씩 하는 모드로 할지입니다.

### 10.2.1.1. 일괄 모드와 단일 모드 비교

일반적으로 예측을 일괄로(많은 인스턴스를 동시에) 하는 것이 여러 가지 이유(분기 예측 가능성, CPU 캐시, 선형대수 라이브러리 최적화 등)로 더 효율적입니다. 다음은 특성이 적은 설정이며, 추정기의 선택과 관계없이 일괄 모드가 항상 더 빠르고 일부에서는 10배에서 100배 더 빠른 것을 볼 수 있습니다.

**[![atomic_prediction_latency](../../../scikit-learn/_images/sphx_glr_plot_prediction_latency_001.png.webp)](https://scikit-learn.org/stable/auto_examples/applications/plot_prediction_latency.html)**

**[![bulk_prediction_latency](../../../scikit-learn/_images/sphx_glr_plot_prediction_latency_002.png.webp)](https://scikit-learn.org/stable/auto_examples/applications/plot_prediction_latency.html)**

자신의 경우에 대해 서로 다른 추정기를 벤치마크하려면 다음 예제의 `n_features` 매개변수를 바꾸면 됩니다: [Prediction Latency](https://scikit-learn.org/stable/auto_examples/applications/plot_prediction_latency.html#sphx-glr-auto-examples-applications-plot-prediction-latency-py "(sklref에서)"). 그러면 예측 지연 시간의 규모를 추정할 수 있습니다.

### 10.2.1.2. 검증 오버헤드를 줄이도록 Scikit-learn 설정하기

Scikit-learn은 데이터에 몇 가지 검증을 수행하며, 이는 `predict`와 비슷한 함수의 호출마다 오버헤드를 늘립니다. 특히 특성이 유한한지(NaN이나 무한대가 아닌지) 확인하려면 데이터 전체를 한 번 훑어야 합니다. 데이터가 허용 가능하다는 것을 보장할 수 있으면 scikit-learn을 임포트하기 전에 [SKLEARN_ASSUME_FINITE](https://scikit-learn.org/stable/developers/global_configuration.html#envvar-sklearn-assume-finite "(sklref에서)")를 설정하거나 Python에서 [`set_config`](https://scikit-learn.org/stable/modules/generated/sklearn.set_config.html#sklearn.set_config "(sklref에서)")로 설정해 유한성 확인을 끌 수 있습니다. 이 전역 설정보다 더 세밀하게 제어하려면 [`config_context`](https://scikit-learn.org/stable/modules/generated/sklearn.config_context.html#sklearn.config_context "(sklref에서)")를 사용해 지정한 컨텍스트 안에서 이 설정을 적용할 수 있습니다:

```python
>>> import sklearn
>>> with sklearn.config_context(assume_finite=True):
...     pass  # do learning/prediction here with reduced validation
```

이는 컨텍스트 안에서 [`assert_all_finite`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.assert_all_finite.html#sklearn.utils.assert_all_finite "(sklref에서)")를 사용하는 모든 곳에 영향을 준다는 점에 유의하세요.

### 10.2.1.3. 특성 수의 영향

당연히 특성의 수가 늘어나면 각 예제의 메모리 소비도 늘어납니다. 실제로 특성이 \(N\)개인 인스턴스 \(M\)개의 행렬에서 공간 복잡도는 \(O(NM)\)입니다. 계산 관점에서는 기본 연산(예: 선형 모델의 벡터-행렬 곱을 위한 곱셈)의 수도 늘어난다는 것을 의미합니다. 다음은 특성의 수에 따른 예측 지연 시간의 변화를 나타낸 그래프입니다.

**[![influence_of_n_features_on_latency](../../../scikit-learn/_images/sphx_glr_plot_prediction_latency_003.png.webp)](https://scikit-learn.org/stable/auto_examples/applications/plot_prediction_latency.html)**

전반적으로 예측 시간은 특성의 수에 따라 적어도 선형으로 증가할 것으로 예상할 수 있습니다(전역 메모리 사용량과 추정기에 따라 비선형인 경우도 발생할 수 있습니다).

### 10.2.1.4. 입력 데이터 표현의 영향

Scipy는 희소 데이터를 저장하는 데 최적화된 희소 행렬 데이터 구조를 제공합니다. 희소 형식의 주요 특징은 0을 저장하지 않는다는 것이며, 따라서 데이터가 희소하면 훨씬 적은 메모리를 사용합니다. 희소([CSR 또는 CSC](https://docs.scipy.org/doc/scipy/reference/sparse.html)) 표현에서 0이 아닌 값 하나는 평균적으로 32비트 정수 위치 하나 + 64비트 부동소수점 값 + 행렬의 행이나 열마다 추가 32비트만 차지합니다. 밀집(또는 희소) 선형 모델에 희소 입력을 사용하면 0이 아닌 값을 가진 특성만 점곱, 따라서 모델 예측에 영향을 주므로 예측을 상당히 빠르게 할 수 있습니다. 따라서 1e6차원 공간에 0이 아닌 값이 100개 있으면 곱셈과 덧셈 연산이 1e6번이 아니라 100번만 필요합니다.

하지만 밀집 표현에 대한 계산은 BLAS의 고도로 최적화된 벡터 연산과 멀티스레딩을 활용할 수 있으며, CPU 캐시 미스가 더 적은 경향이 있습니다. 따라서 CPU가 많고 최적화된 BLAS 구현이 있는 머신에서 희소 입력 표현이 밀집 입력 표현보다 더 빠르려면 희소성이 보통 상당히 높아야 합니다(0이 아닌 값이 최대 10%, 하드웨어에 따라 확인해야 함).

다음은 입력의 희소성을 테스트하는 샘플 코드입니다:

```python
def sparsity_ratio(X):
    return 1.0 - np.count_nonzero(X) / float(X.shape[0] * X.shape[1])
print("input sparsity ratio:", sparsity_ratio(X))
```

경험적으로 희소 비율이 90%보다 크면 아마 희소 형식의 이점을 얻을 수 있다고 볼 수 있습니다. 희소 행렬 형식을 만드는(또는 데이터를 희소 행렬 형식으로 변환하는) 방법에 관한 자세한 내용은 Scipy의 희소 행렬 형식 [문서](https://docs.scipy.org/doc/scipy/reference/sparse.html)를 확인하세요. 대부분의 경우 `CSR` 형식과 `CSC` 형식이 가장 잘 작동합니다.

### 10.2.1.5. 모델 복잡도의 영향

일반적으로 모델 복잡도가 커지면 예측력과 지연 시간도 늘어난다고 봅니다. 예측력이 커지는 것은 보통 바람직하지만, 많은 애플리케이션에서는 예측 지연 시간을 너무 많이 늘리지 않는 것이 좋습니다. 이제 여러 지도 모델 계열에 대해 이 개념을 검토합니다.

[`sklearn.linear_model`](https://scikit-learn.org/stable/api/sklearn.linear_model.html#module-sklearn.linear_model "(sklref에서)")(예: Lasso, ElasticNet, SGDClassifier/Regressor, Ridge & RidgeClassifier, LinearSVC, LogisticRegression…)에서는 예측 시점에 적용하는 결정 함수가 같으므로(점곱) 지연 시간이 동등할 것입니다.

다음은 `elasticnet` 페널티가 있는 [`SGDClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier "(sklref에서)")를 사용하는 예입니다. 규제 강도는 `alpha` 매개변수로 전역적으로 제어합니다. `alpha`가 충분히 크면 `elasticnet`의 `l1_ratio` 매개변수를 늘려 모델 계수에 다양한 수준의 희소성을 강제할 수 있습니다. 여기서 희소성이 더 높다는 것은 모델을 완전히 기술하는 데 필요한 계수가 더 적으므로 모델 복잡도가 더 낮은 것으로 해석합니다. 물론 희소 점곱에는 0이 아닌 계수의 수에 대략 비례하는 시간이 걸리므로 희소성은 다시 예측 시간에 영향을 줍니다.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_model_complexity_influence_001.png)**

비선형 커널을 사용하는 [`sklearn.svm`](https://scikit-learn.org/stable/api/sklearn.svm.html#module-sklearn.svm "(sklref에서)") 계열 알고리즘에서 지연 시간은 서포트 벡터의 수와 관련이 있습니다(적을수록 빠릅니다). 지연 시간과 처리량은 (점근적으로) SVC 모델이나 SVR 모델의 서포트 벡터 수에 따라 선형으로 증가할 것입니다. 커널은 서포트 벡터마다 한 번씩 입력 벡터의 투영을 계산하는 데 사용되므로 지연 시간에도 영향을 줍니다. 다음 그래프에서는 [`NuSVR`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVR.html#sklearn.svm.NuSVR "(sklref에서)")의 `nu` 매개변수를 사용해 서포트 벡터의 수에 영향을 주었습니다.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_model_complexity_influence_002.png)**

트리의 [`sklearn.ensemble`](https://scikit-learn.org/stable/api/sklearn.ensemble.html#module-sklearn.ensemble "(sklref에서)")(예: RandomForest, GBT, ExtraTrees 등)에서는 트리의 수와 깊이가 가장 중요한 역할을 합니다. 지연 시간과 처리량은 트리의 수에 따라 선형으로 변할 것입니다. 이 경우 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")의 `n_estimators` 매개변수를 직접 사용했습니다.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_model_complexity_influence_003.png)**

어떤 경우든 위에서 언급한 것처럼 모델 복잡도를 낮추면 정확도를 해칠 수 있다는 점에 주의하세요. 예를 들어 선형으로 분리할 수 없는 문제를 빠른 선형 모델로 처리할 수 있지만, 그 과정에서 예측력이 떨어질 가능성이 매우 높습니다.

### 10.2.1.6. 특성 추출 지연 시간

대부분의 scikit-learn 모델은 컴파일된 Cython 확장이나 최적화된 계산 라이브러리로 구현되어 있으므로 보통 상당히 빠릅니다. 반면 많은 실제 애플리케이션에서는 특성 추출 과정(즉 데이터베이스 행이나 네트워크 패킷 같은 원시 데이터를 numpy 배열로 바꾸는 것)이 전체 예측 시간을 좌우합니다. 예를 들어 Reuters 텍스트 분류 작업에서 전체 준비 과정(SGML 파일 읽기와 파싱, 텍스트 토큰화, 공통 벡터 공간으로의 해싱)은 선택한 모델에 따라 실제 예측 코드보다 100배에서 500배 더 많은 시간이 걸립니다.

**[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_out_of_core_classification_004.png)**

따라서 많은 경우 특성 추출 코드의 시간을 신중하게 측정하고 프로파일링하는 것이 좋습니다. 전체 지연 시간이 애플리케이션에 비해 너무 느릴 때 최적화를 시작하기에 좋은 곳일 수 있기 때문입니다.

## 10.2.2. 예측 처리량

프로덕션 시스템의 규모를 정할 때 신경 써야 할 또 다른 중요한 지표는 처리량, 즉 주어진 시간 동안 할 수 있는 예측의 수입니다. 다음은 합성 데이터에서 여러 추정기에 대해 이 양을 측정하는 [Prediction Latency](https://scikit-learn.org/stable/auto_examples/applications/plot_prediction_latency.html#sphx-glr-auto-examples-applications-plot-prediction-latency-py "(sklref에서)") 예제의 벤치마크입니다.

**[![throughput_benchmark](../../../scikit-learn/_images/sphx_glr_plot_prediction_latency_004.png.webp)](https://scikit-learn.org/stable/auto_examples/applications/plot_prediction_latency.html)**

이 처리량은 단일 프로세스에서 달성한 것입니다. 애플리케이션의 처리량을 높이는 명백한 방법은 같은 모델을 공유하는 추가 인스턴스([GIL](https://wiki.python.org/moin/GlobalInterpreterLock) 때문에 Python에서는 보통 프로세스)를 생성하는 것입니다. 부하를 분산하기 위해 머신을 추가할 수도 있습니다. 하지만 이를 달성하는 방법에 대한 자세한 설명은 이 문서의 범위를 벗어납니다.

## 10.2.3. 팁과 요령

### 10.2.3.1. 선형대수 라이브러리

scikit-learn은 Numpy/Scipy와 선형대수 전반에 크게 의존하므로, 이 라이브러리들의 버전을 명시적으로 신경 쓰는 것이 좋습니다. 기본적으로 Numpy가 최적화된 [BLAS](https://en.wikipedia.org/wiki/Basic_Linear_Algebra_Subprograms) / [LAPACK](https://en.wikipedia.org/wiki/LAPACK) 라이브러리를 사용해 빌드되었는지 확인해야 합니다.

모든 모델이 최적화된 BLAS와 Lapack 구현의 이점을 얻는 것은 아닙니다. 예를 들어 (무작위화된) 결정 트리에 기반한 모델은 보통 내부 루프에서 BLAS 호출에 의존하지 않으며, 커널 SVM(`SVC`, `SVR`, `NuSVC`, `NuSVR`)도 마찬가지입니다. 반면 (`numpy.dot`을 통한) BLAS DGEMM 호출로 구현된 선형 모델은 보통 튜닝된 BLAS 구현의 이점을 크게 얻으며, 최적화되지 않은 BLAS보다 수십 배에서 수백 배 빨라집니다.

다음 명령으로 설치된 NumPy / SciPy / scikit-learn이 사용하는 BLAS / LAPACK 구현을 표시할 수 있습니다:

```python
python -c "import sklearn; sklearn.show_versions()"
```

최적화된 BLAS / LAPACK 구현에는 다음이 있습니다.

- OpenBLAS(예: Numpy와 SciPy PyPI 휠의 기본값)
- MKL
- Apple Accelerate와 vecLib 프레임워크(OSX만 해당)

자세한 정보는 [NumPy 설치 페이지](https://numpy.org/install/)와, Debian / Ubuntu를 위한 훌륭한 단계별 설치 지침이 있는 Daniel Nouri의 [블로그 게시물](https://danielnouri.org/notes/2012/12/19/libblas-and-liblapack-issues-and-speed,-with-scipy-and-ubuntu/)에서 찾을 수 있습니다.

### 10.2.3.2. 작업 메모리 제한하기

일부 계산은 표준 numpy 벡터화 연산으로 구현하면 많은 양의 임시 메모리를 사용합니다. 이는 시스템 메모리를 고갈시킬 가능성이 있습니다. 계산을 고정된 메모리 청크로 수행할 수 있는 경우 그렇게 하려고 시도하며, 사용자가 [`set_config`](https://scikit-learn.org/stable/modules/generated/sklearn.set_config.html#sklearn.set_config "(sklref에서)")나 [`config_context`](https://scikit-learn.org/stable/modules/generated/sklearn.config_context.html#sklearn.config_context "(sklref에서)")를 사용해 이 작업 메모리의 최대 크기(기본값 1GB)에 대한 힌트를 줄 수 있게 합니다. 전역 기본값을 바꾸는 데 사용할 수 있는 [SKLEARN_WORKING_MEMORY](https://scikit-learn.org/stable/developers/global_configuration.html#envvar-sklearn-working-memory "(sklref에서)")도 참고하세요.

다음은 임시 작업 메모리를 128 MiB로 제한하도록 제안합니다:

```python
>>> import sklearn
>>> with sklearn.config_context(working_memory=128):
...     pass  # do chunked work here
```

이 설정을 따르는 청크 단위 연산의 예는 쌍별 거리 행렬의 행 단위 축약을 쉽게 계산하게 해 주는 [`pairwise_distances_chunked`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise_distances_chunked.html#sklearn.metrics.pairwise_distances_chunked "(sklref에서)")입니다.

### 10.2.3.3. 모델 압축

scikit-learn의 모델 압축은 현재 선형 모델에만 해당합니다. 이 맥락에서 모델 압축은 모델 희소성(즉 모델 벡터에서 0이 아닌 좌표의 수)을 제어하려는 것을 의미합니다. 일반적으로 모델 희소성과 희소 입력 데이터 표현을 결합하는 것이 좋습니다.

다음은 `sparsify()` 메서드의 사용을 보여 주는 샘플 코드입니다:

```python
clf = SGDRegressor(penalty='elasticnet', l1_ratio=0.25)
clf.fit(X_train, y_train).sparsify()
clf.predict(X_test)
```

이 예에서는 모델의 간결함과 예측력 사이의 좋은 절충인 경우가 많은 `elasticnet` 페널티를 선호합니다. 이 절충을 제어하기 위해 (규제 강도 `alpha`와 함께) `l1_ratio` 매개변수를 더 튜닝할 수도 있습니다.

합성 데이터에 대한 전형적인 [벤치마크](https://github.com/scikit-learn/scikit-learn/blob/main/benchmarks/bench_sparsify.py)에서는 모델과 입력이 모두 희소할 때(0이 아닌 계수의 비율이 각각 0.000024와 0.027400) 지연 시간이 30% 넘게 감소합니다. 데이터와 모델의 희소성과 크기에 따라 결과가 다를 수 있습니다. 또한 희소화는 프로덕션 서버에 배포된 예측 모델의 메모리 사용량을 줄이는 데 매우 유용할 수 있습니다.

### 10.2.3.4. 모델 재구성

모델 재구성은 사용할 수 있는 특성 중 일부만 선택해 모델을 학습시키는 것입니다. 다시 말해 모델이 학습 단계에서 특성을 버리면 입력에서 그 특성을 제거할 수 있습니다. 여기에는 여러 가지 이점이 있습니다. 첫째, 모델 자체의 메모리(따라서 시간) 오버헤드를 줄입니다. 또한 이전 실행에서 어떤 특성을 유지할지 알고 나면 파이프라인에서 명시적인 특성 선택 구성 요소를 버릴 수 있게 해 줍니다. 마지막으로 모델이 버리는 특성을 수집하고 만들지 않음으로써, 상위 단계인 데이터 접근 계층과 특성 추출 계층에서 처리 시간과 I/O 사용량을 줄이는 데 도움이 될 수 있습니다. 예를 들어 원시 데이터가 데이터베이스에서 오는 경우 더 간단하고 빠른 쿼리를 작성하거나, 쿼리가 더 가벼운 레코드를 반환하게 해 I/O 사용량을 줄일 수 있습니다. 현재 scikit-learn에서는 재구성을 수동으로 수행해야 합니다. 희소 입력의 경우(특히 `CSR` 형식) 일반적으로 해당 특성을 생성하지 않고 그 열을 비워 두는 것으로 충분합니다.

### 10.2.3.5. 링크

- [scikit-learn 개발자 성능 문서](https://scikit-learn.org/stable/developers/performance.html#performance-howto)
- [Scipy 희소 행렬 형식 문서](https://docs.scipy.org/doc/scipy/reference/sparse.html)
