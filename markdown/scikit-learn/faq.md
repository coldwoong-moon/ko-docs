<!-- 원문: https://scikit-learn.org/stable/faq.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 자주 묻는 질문

여기서는 메일링 리스트에 정기적으로 올라오는 질문에 답하려고 합니다.

목차

- [프로젝트 소개](#about-the-project)

  - [프로젝트 이름은 무엇인가요(많은 사람이 잘못 알고 있습니다)?](#what-is-the-project-name-a-lot-of-people-get-it-wrong)
  - [프로젝트 이름은 어떻게 발음하나요?](#how-do-you-pronounce-the-project-name)
  - [왜 scikit인가요?](#why-scikit)
  - [PyPy를 지원하나요?](#do-you-support-pypy)
  - [scikit-learn의 이미지를 제 작업에 사용할 수 있는 허락을 어떻게 받을 수 있나요?](#how-can-i-obtain-permission-to-use-the-images-in-scikit-learn-for-my-work)
- [구현 결정](#implementation-decisions)

  - [왜 딥러닝이나 강화 학습을 지원하지 않나요? 앞으로 지원할 예정인가요?](#why-is-there-no-support-for-deep-or-reinforcement-learning-will-there-be-such-support-in-the-future)
  - [scikit-learn에 그래프 모델이나 시퀀스 예측을 추가할 예정인가요?](#will-you-add-graphical-models-or-sequence-prediction-to-scikit-learn)
  - [왜 scikit-learn에서 HMM을 제거했나요?](#why-did-you-remove-hmms-from-scikit-learn)
  - [GPU 지원을 추가할 예정인가요?](#will-you-add-gpu-support)
  - [다른 도구에 비해 scikit-learn에서는 왜 범주형 변수를 전처리해야 하나요?](#why-do-categorical-variables-need-preprocessing-in-scikit-learn-compared-to-other-tools)
  - [scikit-learn은 다양한 유형의 데이터프레임에서 기본적으로 작동하나요?](#does-scikit-learn-work-natively-with-various-types-of-dataframes)
  - [파이프라인에서 타깃 `y`에 대한 transform을 구현할 계획이 있나요?](#do-you-plan-to-implement-transform-for-target-y-in-a-pipeline)
  - [왜 선형 모델에는 서로 다른 추정기가 그렇게 많나요?](#why-are-there-so-many-different-estimators-for-linear-models)
- [기여하기](#contributing)

  - [scikit-learn에 어떻게 기여할 수 있나요?](#how-can-i-contribute-to-scikit-learn)
  - [왜 제 풀 리퀘스트가 관심을 받지 못하나요?](#why-is-my-pull-request-not-getting-any-attention)
  - [이슈나 풀 리퀘스트를 어떻게 개선하나요?](#how-do-i-improve-my-issue-or-pull-request)
  - [이슈나 풀 리퀘스트의 “spam” 레이블은 무엇을 의미하나요?](#what-does-the-spam-label-for-issues-or-pull-requests-mean)
  - [새로운 알고리즘의 포함 기준은 무엇인가요?](#what-are-the-inclusion-criteria-for-new-algorithms)
  - [왜 scikit-learn에 포함할 알고리즘을 그렇게 까다롭게 선택하나요?](#why-are-you-so-selective-on-what-algorithms-you-include-in-scikit-learn)
- [scikit-learn 사용하기](#using-scikit-learn)

  - [scikit-learn을 어떻게 시작하나요?](#how-do-i-get-started-with-scikit-learn)
  - [scikit-learn 사용법에 대해 도움을 받는 가장 좋은 방법은 무엇인가요?](#what-s-the-best-way-to-get-help-on-scikit-learn-usage)
  - [프로덕션을 위해 추정기를 어떻게 저장하고, 내보내고, 배포해야 하나요?](#how-should-i-save-export-or-deploy-estimators-for-production)
  - [bunch 객체는 어떻게 만드나요?](#how-can-i-create-a-bunch-object)
  - [자신의 데이터셋을 scikit-learn에서 사용할 수 있는 형식으로 어떻게 불러오나요?](#how-can-i-load-my-own-datasets-into-a-format-usable-by-scikit-learn)
  - [문자열 데이터(또는 트리, 그래프…)는 어떻게 다루나요?](#how-do-i-deal-with-string-data-or-trees-graphs)
  - [OSX나 Linux에서 `n_jobs > 1`을 사용할 때 왜 가끔 비정상 종료되거나 멈추나요?](#why-do-i-sometimes-get-a-crash-freeze-with-n-jobs-1-under-osx-or-linux)
  - [왜 제 작업이 `n_jobs`로 지정한 것보다 더 많은 코어를 사용하나요?](#why-does-my-job-use-more-cores-than-specified-with-n-jobs)
  - [전체 실행에 대해 `random_state`를 어떻게 설정하나요?](#how-do-i-set-a-random-state-for-an-entire-execution)

## [프로젝트 소개](#id2)

### [프로젝트 이름은 무엇인가요(많은 사람이 잘못 알고 있습니다)?](#id3)

scikit-learn이며, scikit이나 SciKit도 아니고 sci-kit learn도 아닙니다. 이전에 사용했던 scikits.learn이나 scikits-learn도 아닙니다.

### [프로젝트 이름은 어떻게 발음하나요?](#id4)

사이킷 런(sy-kit learn)입니다. sci는 과학(science)을 의미합니다!

### [왜 scikit인가요?](#id5)

SciPy를 중심으로 만들어진 과학 도구 상자인 scikit이 여러 개 있습니다. scikit-learn 외에 널리 쓰이는 또 다른 것으로 [scikit-image](https://scikit-image.org/)가 있습니다.

### [PyPy를 지원하나요?](#id6)

메인테이너 리소스가 제한적이고 사용자 수가 적기 때문에, [PyPy](https://pypy.org/)(JIT 컴파일러가 내장된 대안 Python 구현)와 함께 scikit-learn을 사용하는 것은 공식적으로 지원하지 않습니다.

### [scikit-learn의 이미지를 제 작업에 사용할 수 있는 허락을 어떻게 받을 수 있나요?](#id7)

[scikit-learn 저장소](https://github.com/scikit-learn/scikit-learn)에 들어 있는 이미지와 [scikit-learn 문서](https://scikit-learn.org/stable/index.html)안에서 생성된 이미지는 [BSD 3-Clause 라이선스](https://github.com/scikit-learn/scikit-learn?tab=BSD-3-Clause-1-ov-file)에 따라 작업에 사용할 수 있습니다. scikit-learn을 인용해 주시기를 적극 권장하며, 인용해 주시면 감사하겠습니다. [scikit-learn 인용하기](about.md#citing-scikit-learn)를 참고하세요.

하지만 scikit-learn 로고에는 몇 가지 이용 약관이 적용됩니다. [브랜딩과 로고](about.md#branding-and-logos)를 참고하세요.

## [구현 결정](#id8)

### [왜 딥러닝이나 강화 학습을 지원하지 않나요? 앞으로 지원할 예정인가요?](#id9)

딥러닝과 강화 학습은 모두 아키텍처를 정의하기 위한 풍부한 어휘가 필요하며, 딥러닝에는 효율적인 계산을 위해 GPU도 필요합니다. 하지만 이 중 어느 것도 scikit-learn의 설계 제약에 맞지 않습니다. 따라서 딥러닝과 강화 학습은 현재 scikit-learn이 달성하려는 범위를 벗어납니다.

GPU 지원 추가에 관한 자세한 정보는 [GPU 지원을 추가할 예정인가요?](#will-you-add-gpu-support)에서 찾을 수 있습니다.

scikit-learn은 현재 [`sklearn.neural_network`](https://scikit-learn.org/stable/api/sklearn.neural_network.html#module-sklearn.neural_network "(sklref에서)")에 간단한 다층 퍼셉트론을 구현하고 있다는 점에 유의하세요. 이 모듈에는 버그 수정만 받습니다. 더 복잡한 딥러닝 모델을 구현하려면 [tensorflow](https://www.tensorflow.org/), [keras](https://keras.io/), [pytorch](https://pytorch.org/) 같은 널리 쓰이는 딥러닝 프레임워크를 사용하세요.

### [scikit-learn에 그래프 모델이나 시퀀스 예측을 추가할 예정인가요?](#id10)

가까운 미래에는 아닙니다. scikit-learn은 머신러닝의 기본 작업을 위한 통합 API를 제공하려고 하며, 파이프라인과 그리드 검색 같은 메타 알고리즘으로 모든 것을 연결합니다. 구조화된 학습에 필요한 개념, API, 알고리즘, 전문 지식은 scikit-learn이 제공하는 것과 다릅니다. 임의의 구조화된 학습을 시작한다면 전체 패키지를 다시 설계해야 하며, 프로젝트는 자체 무게를 견디지 못하고 무너질 가능성이 높습니다.

scikit-learn과 비슷한 API로 구조화된 예측을 수행하는 프로젝트가 두 개 있습니다.

- [pystruct](https://pystruct.github.io/)는 일반적인 구조화된 학습을 다룹니다(근사 추론을 사용하는 임의의 그래프 구조에 대한 SSVM에 초점을 맞추며, 샘플의 개념을 그래프 구조의 인스턴스로 정의합니다).
- [seqlearn](https://larsmans.github.io/seqlearn/)은 시퀀스만 다룹니다(정확한 추론에 초점을 맞추고, HMM이 있지만 주로 완전성을 위한 것이며, 특성 벡터를 샘플로 취급하고 특성 벡터 사이의 의존성에 오프셋 인코딩을 사용합니다).

### [왜 scikit-learn에서 HMM을 제거했나요?](#id11)

[scikit-learn에 그래프 모델이나 시퀀스 예측을 추가할 예정인가요?](#adding-graphical-models)를 참고하세요.

### [GPU 지원을 추가할 예정인가요?](#id12)

기본적으로 GPU 지원을 추가하면 하드웨어에 특화된 무거운 소프트웨어 의존성이 도입되고 기존 알고리즘을 다시 구현해야 합니다. 그러면 일반 사용자가 scikit-learn을 설치하기도, 개발자가 코드를 유지 관리하기도 더 어려워집니다.

하지만 2023년부터는 입력 데이터를 PyTorch 또는 CuPy 배열로 제공하고, [배열 API 지원(실험적)](modules/array_api.md#array-api)에서 설명하는 대로 이런 입력을 받도록 scikit-learn을 설정했다면, 제한적이지만 점점 늘어나고 있는 [scikit-learn 추정기 목록](modules/array_api.md#array-api-supported)이 이미 GPU에서 실행될 수 있습니다. 이 배열 API 지원 덕분에 하드웨어에 특화된 무거운 소프트웨어 의존성을 주 패키지에 도입하지 않고도 scikit-learn을 GPU에서 실행할 수 있습니다.

계산 집약적인 연산에 NumPy에 의존하는 대부분의 추정기는 배열 API 지원, 따라서 GPU 지원의 대상으로 고려할 수 있습니다.

하지만 근본적인 알고리즘상의 이유로 모든 scikit-learn 추정기가 배열 API를 통해 GPU에서 효율적으로 실행하기에 적합한 것은 아닙니다. 예를 들어 현재 scikit-learn에서 Cython으로 구현된 트리 기반 모델은 근본적으로 배열 기반 알고리즘이 아닙니다. k-평균이나 k-최근접 이웃 같은 다른 알고리즘은 배열 기반 알고리즘에 의존하지만 역시 Cython으로 구현되어 있습니다. Cython은 큰 중간 배열에 대한 메모리 접근으로 성능이 크게 떨어지는 것을 피하기 위해 연속된 배열 연산을 수동으로 섞는 데 사용됩니다. 이 저수준 알고리즘 재작성은 “커널 융합”이라고 하며, 가까운 미래에는 배열 API로 표현할 수 없습니다.

배열 API로 효율적으로 구현할 수 없는 추정기에 효율적인 GPU 지원을 추가하려면 scikit-learn을 위한 더 유연한 확장 시스템을 설계하고 채택해야 합니다. 이 가능성은 다음 GitHub 이슈에서 검토 중입니다(논의 중).

- <https://github.com/scikit-learn/scikit-learn/issues/22438>

### [다른 도구에 비해 scikit-learn에서는 왜 범주형 변수를 전처리해야 하나요?](#id13)

scikit-learn의 대부분은 데이터가 단일 숫자 dtype의 NumPy 배열이나 SciPy 희소 행렬에 있다고 가정합니다. 이들은 현재 범주형 변수를 명시적으로 표현하지 않습니다. 따라서 R의 `data.frames`나 [`pandas.DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 달리, [범주형 특성 인코딩하기](modules/preprocessing.md#preprocessing-categorical-features)에서 논의하는 것처럼 범주형 특성을 숫자 값으로 명시적으로 변환해야 합니다. 이질적인(예: 범주형과 수치형) 데이터를 다루는 예는 [Column Transformer with Mixed Types](https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer_mixed_types.html#sphx-glr-auto-examples-compose-plot-column-transformer-mixed-types-py "(sklref에서)")도 참고하세요.

최근에는 [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")가 `categorical_features="from_dtype"` 옵션을 통해 범주형 특성을 기본적으로 지원하게 되었다는 점에 유의하세요. 이 옵션은 [`pandas.CategoricalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.html#pandas.CategoricalDtype "(pandasref에서)") dtype과 `polars.datatypes.Categorical` dtype을 바탕으로 데이터의 어떤 열이 범주형인지 추론하는 데 의존합니다.

### [scikit-learn은 다양한 유형의 데이터프레임에서 기본적으로 작동하나요?](#id14)

Scikit-learn은 [`pandas.DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 `polars.DataFrame`을 제한적으로 지원합니다. Scikit-learn 추정기는 이 두 데이터프레임 타입을 모두 입력으로 받을 수 있으며, scikit-learn 변환기는 `set_output` API를 사용해 데이터프레임을 출력할 수 있습니다. 자세한 내용은 [set_output API를 사용한 변환기의 Pandas/Polars 출력](modules/df_output_transform.md#df-output-transform)을 참고하세요.

하지만 scikit-learn 추정기의 내부 계산은 NumPy 배열이나 SciPy 희소 행렬 같은 동질적인 데이터 구조에서 더 효율적으로 수행되는 숫자 연산에 의존합니다. 따라서 대부분의 scikit-learn 추정기는 데이터프레임 입력을 내부적으로 이런 동질적인 데이터 구조로 변환합니다. 마찬가지로 데이터프레임 출력도 이런 동질적인 데이터 구조에서 생성됩니다.

또한 [`ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)")를 사용하면 이름이나 dtype으로 선택한 데이터프레임 열의 동질적인 부분집합을 전용 scikit-learn 변환기에 매핑해 이질적인 pandas 데이터프레임을 편리하게 처리할 수 있다는 점에 유의하세요. 따라서 이질적인 데이터프레임을 다룰 때 [`ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)")를 scikit-learn 파이프라인의 첫 번째 단계에서 사용하는 경우가 많습니다(자세한 내용은 [Pipeline: 추정기 연결하기](modules/compose.md#pipeline) 참고).

이질적인(예: 범주형과 수치형) 데이터를 다루는 예는 [Column Transformer with Mixed Types](https://scikit-learn.org/stable/auto_examples/compose/plot_column_transformer_mixed_types.html#sphx-glr-auto-examples-compose-plot-column-transformer-mixed-types-py "(sklref에서)")도 참고하세요.

### [파이프라인에서 타깃 `y`에 대한 transform을 구현할 계획이 있나요?](#id15)

현재 파이프라인에서 transform은 특성 `X`에 대해서만 작동합니다. 파이프라인에서 `y`를 변환할 수 없는 것에 대한 오래된 논의가 있습니다. GitHub 이슈 [#4143](https://github.com/scikit-learn/scikit-learn/issues/4143)을 확인하세요. 그동안 [`TransformedTargetRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.TransformedTargetRegressor.html#sklearn.compose.TransformedTargetRegressor "(sklref에서)"), [pipegraph](https://github.com/mcasl/PipeGraph), [imbalanced-learn](https://github.com/scikit-learn-contrib/imbalanced-learn)을 살펴볼 수 있습니다. scikit-learn은 훈련 전에 `y`에 가역 변환을 적용하고 예측 후에 역변환하는 경우를 해결했다는 점에 유의하세요. scikit-learn은 [imbalanced-learn](https://github.com/scikit-learn-contrib/imbalanced-learn)에서처럼 리샘플링과 비슷한 용도를 위해, 훈련 시점에는 `y`를 변환하고 테스트 시점에는 변환하지 않아야 하는 용도를 해결하려고 합니다. 일반적으로 이런 용도는 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")이 아니라 사용자 정의 메타 추정기로 해결할 수 있습니다.

### [왜 선형 모델에는 서로 다른 추정기가 그렇게 많나요?](#id16)

보통 모델 유형마다 분류기 하나와 회귀기 하나가 있습니다(예: [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")와 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")). 둘은 비슷한 옵션을 가지며 모두 `loss` 매개변수가 있습니다. 이 매개변수는 조건부 분위수뿐 아니라 조건부 평균도 추정할 수 있게 해 주므로 회귀의 경우에 특히 유용합니다.

선형 모델에는 서로 매우 비슷한 추정기 클래스가 많이 있습니다. 다음을 살펴봅시다

- [`LinearRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html#sklearn.linear_model.LinearRegression "(sklref에서)"), 페널티 없음
- [`Ridge`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html#sklearn.linear_model.Ridge "(sklref에서)"), L2 페널티
- [`Lasso`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lasso.html#sklearn.linear_model.Lasso "(sklref에서)"), L1 페널티(희소 모델)
- [`ElasticNet`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNet.html#sklearn.linear_model.ElasticNet "(sklref에서)"), L1 + L2 페널티(덜 희소한 모델)
- [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)"), `loss="squared_loss"` 사용

**메인테이너 관점:** 이들은 모두 원칙적으로 같은 일을 하며 부과하는 페널티만 다릅니다. 하지만 이는 내부의 최적화 문제를 푸는 방식에 큰 영향을 줍니다. 결국 선형대수의 서로 다른 방법과 요령을 사용하게 됩니다. 특별한 경우는 이전의 모델 4개를 모두 포함하고 최적화 절차가 다른 [`SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html#sklearn.linear_model.SGDRegressor "(sklref에서)")입니다. 또 다른 부수 효과는 추정기마다 선호하는 데이터 레이아웃이 다르다는 것입니다(C 연속 또는 F 연속인 `X`, 희소 csr 또는 csc). 단순해 보이는 선형 모델의 이런 복잡성이 서로 다른 페널티에 대해 서로 다른 추정기 클래스가 있는 이유입니다.

**사용자 관점:** 첫째, 현재 설계는 과학 문헌에서 영감을 받았습니다. 과학 문헌에서는 규제/페널티가 다른 선형 회귀 모델에 *릿지 회귀*처럼 서로 다른 이름을 붙였습니다. 그에 맞는 이름을 가진 서로 다른 모델 클래스가 있으면 사용자가 이 회귀 모델을 찾기가 더 쉽습니다. 둘째, 위에서 언급한 선형 모델 5개를 모두 단일 클래스로 통합하면 `solver` 매개변수처럼 옵션이 많은 매개변수가 생깁니다. 게다가 서로 다른 매개변수 사이에 배타적인 상호작용이 많이 생깁니다. 예를 들어 `solver`, `precompute`, `selection` 매개변수에 가능한 옵션은 페널티 매개변수 `alpha`와 `l1_ratio`에 선택한 값에 따라 달라집니다.

## [기여하기](#id17)

### [scikit-learn에 어떻게 기여할 수 있나요?](#id18)

[기여하기](https://scikit-learn.org/stable/developers/contributing.html#contributing)를 참고하세요. 보통 규모가 크고 오래 걸리는 작업인 새로운 알고리즘 추가를 원하기 전에 [알려진 이슈](https://scikit-learn.org/stable/developers/contributing.html#new-contributors "(sklref에서)")부터 시작하는 것이 좋습니다. scikit-learn에 기여하는 것과 관련해 scikit-learn 기여자에게 직접 연락하지 마세요.

### [왜 제 풀 리퀘스트가 관심을 받지 못하나요?](#id19)

scikit-learn 리뷰 과정에는 상당한 시간이 걸리며, 기여자는 풀 리퀘스트에 활동이나 리뷰가 없다고 낙담하지 않아야 합니다. 유지 관리와 이후의 변경에는 큰 비용이 들기 때문에, 처음부터 제대로 하는 것을 매우 중요하게 생각합니다. “실험적인” 코드를 거의 릴리스하지 않으므로, 모든 기여는 곧바로 많이 사용되며 처음부터 가능한 한 최고의 품질이어야 합니다.

그 외에도 scikit-learn은 리뷰할 여력이 제한적입니다. 많은 리뷰어와 핵심 개발자가 자신의 개인 시간에 scikit-learn 작업을 하고 있습니다. 풀 리퀘스트의 리뷰가 늦어진다면 리뷰어가 바쁘기 때문일 가능성이 높습니다. 양해를 부탁드리며, 이런 이유만으로 풀 리퀘스트를 닫거나 작업을 중단하지 않기를 요청드립니다.

풀 리퀘스트를 리뷰하기 쉽고 빨리 리뷰받을 가능성이 높게 만드는 팁은 [이슈나 풀 리퀘스트를 어떻게 개선하나요?](#improve-issue-pr)을 참고하세요.

### [이슈나 풀 리퀘스트를 어떻게 개선하나요?](#id20)

이슈가 관심을 받거나 풀 리퀘스트가 리뷰받을 가능성을 높이려면 다음을 시도해 볼 수 있습니다.

- [기여 지침](https://scikit-learn.org/stable/developers/contributing.html#contributing), 특히 [Automated Contributions Policy](https://scikit-learn.org/stable/developers/contributing.html#automated-contributions-policy "(sklref에서)"), [How to make a good bug report](https://scikit-learn.org/stable/developers/contributing.html#filing-bugs "(sklref에서)"), [Stalled pull requests](https://scikit-learn.org/stable/developers/contributing.html#stalled-pull-request "(sklref에서)"), [Stalled and Unclaimed Issues](https://scikit-learn.org/stable/developers/contributing.html#stalled-unclaimed-issues "(sklref에서)")를 따르세요.
- 이슈에 대한 명확한 설명이나 풀 리퀘스트의 동기와 사고 과정을 포함해, GitHub이 제공하는 이슈 템플릿 또는 풀 리퀘스트 템플릿의 모든 섹션을 작성하세요
- 제목이 이슈나 풀 리퀘스트를 명확하게 설명하고 이슈 번호를 포함하지 않도록 하세요.

특히 풀 리퀘스트의 경우 다음을 지키면 리뷰하기가 더 쉬워집니다.

- PR이 해결책에 대해 명확한 합의가 있는 이슈를 다루는지 확인하세요([Issues tagged "Needs Triage"](https://scikit-learn.org/stable/developers/contributing.html#issues-tagged-needs-triage "(sklref에서)") 참고).
- PR이 [풀 리퀘스트 체크리스트](https://scikit-learn.org/stable/developers/contributing.html#pr-checklist "(sklref에서)")의 모든 항목을 충족하는지 확인하세요.
- 변경 사항이 최소한이며 설명된 이슈와 직접 관련이 있는지 확인하세요.

### [이슈나 풀 리퀘스트의 “spam” 레이블은 무엇을 의미하나요?](#id21)

“spam” 레이블은 이슈나 풀 리퀘스트에 생산적인 리뷰를 위한 작성자의 충분한 노력이나 준비가 없었을 수 있음을 리뷰어에게 알리는 표시입니다. 메인테이너는 가치가 낮은 PR과 이슈가 늘어나는 것에 대처하는 방법으로 이 레이블을 사용하고 있습니다.

이슈나 PR에 spam 레이블이 지정되고 동시에 닫혔다면 그 결정은 최종적입니다. 이런 일이 발생하는 흔한 이유는 아직 논의 중인 이슈에 대해 PR을 여는 것입니다. PR을 열기 전에 논의가 수렴될 때까지 기다려 주세요.

이슈나 PR에 spam 레이블이 지정되었지만 닫히지 않았다면, 이슈나 풀 리퀘스트를 개선하고 레이블이 제거될 가능성을 높이는 팁은 [이슈나 풀 리퀘스트를 어떻게 개선하나요?](#improve-issue-pr)을 참고하세요.

### [새로운 알고리즘의 포함 기준은 무엇인가요?](#id22)

잘 확립된 알고리즘만 포함 대상으로 고려합니다. 대략적인 기준은 발표된 지 3년 이상, 200회 이상의 인용, 폭넓은 사용과 유용성입니다. 널리 사용되는 방법을 분명하게 개선하는 기법(예: 개선된 데이터 구조나 더 효율적인 근사 기법)도 포함 대상으로 고려합니다.

위의 기준을 충족하는 알고리즘이나 기법 중에서 scikit-learn의 현재 API, 즉 `fit`, `predict/transform` 인터페이스에 잘 맞고 일반적으로 입력/출력이 numpy 배열이나 희소 행렬인 것만 받아들입니다.

기여자는 연구 논문이나 다른 비슷한 패키지의 구현으로 제안하는 추가 사항의 중요성을 뒷받침하고, 일반적인 용도/애플리케이션으로 유용성을 보여 주고, 성능 개선이 있다면 벤치마크나 그래프로 입증해야 합니다. 제안하는 알고리즘은 적어도 일부 영역에서는 scikit-learn에 이미 구현된 방법보다 뛰어나야 합니다.

자신(또는 가장 친한 친구, 동료, 상사)이 만든 알고리즘은 제안하지 마세요. scikit-learn은 자신의 작업을 홍보하기에 좋은 곳이 아닙니다.

기존 모델의 속도를 높이는 새로운 알고리즘은 다음과 같은 경우 포함하기가 더 쉽습니다.

- 새로운 하이퍼파라미터를 도입하지 않는 경우(라이브러리가 미래의 변화에 더 잘 대비하게 되므로)
- 예를 들어 “`n_features >> n_samples`일 때”처럼 기여가 언제 속도를 개선하고 언제 그렇지 않은지 명확하게 문서화하기 쉬운 경우
- 벤치마크가 속도 향상을 분명하게 보여 주는 경우

또한 scikit-learn 도구와 함께 사용하기 위해 구현이 반드시 scikit-learn 안에 있을 필요는 없다는 점에 유의하세요. 좋아하는 알고리즘을 scikit-learn과 호환되는 방식으로 구현하고 GitHub에 업로드한 다음 알려 주세요. [관련 프로젝트](related_projects.md#related-projects)에 기꺼이 나열하겠습니다. scikit-learn API를 따르는 패키지가 이미 GitHub에 있다면 [scikit-learn-contrib](https://scikit-learn-contrib.github.io)도 살펴보면 좋습니다.

### [왜 scikit-learn에 포함할 알고리즘을 그렇게 까다롭게 선택하나요?](#id23)

코드에는 유지 관리 비용이 따르며, 코드의 양과 팀 규모의 균형을 맞춰야 합니다(복잡도가 기능의 수에 따라 비선형으로 증가한다는 사실도 더해야 합니다). 이 패키지는 핵심 개발자들이 자유 시간을 들여 버그를 수정하고, 코드를 유지 관리하고, 기여를 리뷰하는 데 의존합니다. 추가되는 모든 알고리즘에는 앞으로 개발자의 관심이 필요하며, 그 시점에는 원저자가 오래전에 흥미를 잃었을 수도 있습니다. [새로운 알고리즘의 포함 기준은 무엇인가요?](#new-algorithms-inclusion-criteria)도 참고하세요. 오픈 소스 소프트웨어의 장기적인 유지 관리 문제에 관한 훌륭한 읽을거리로 [Roads and Bridges의 요약](https://www.fordfoundation.org/media/2976/roads-and-bridges-the-unseen-labor-behind-our-digital-infrastructure.pdf#page=8)을 살펴보세요.

## [scikit-learn 사용하기](#id24)

### [scikit-learn을 어떻게 시작하나요?](#id25)

scikit-learn을 처음 사용하거나 이해를 다지고 싶다면 **scikit-learn MOOC(온라인 공개 수업)**를 적극 권장합니다.

자세한 내용은 [외부 자료, 비디오, 발표 페이지](presentations.md#external-resources)를 참고하세요.

### [scikit-learn 사용법에 대해 도움을 받는 가장 좋은 방법은 무엇인가요?](#id26)

- 일반적인 머신러닝 질문: `[machine-learning]` 태그를 붙여 [Cross Validated](https://stats.stackexchange.com/)를 사용하세요.
- scikit-learn 사용법 질문: `[scikit-learn]` 태그와 `[python]` 태그를 붙여 [Stack Overflow](https://stackoverflow.com/questions/tagged/scikit-learn)를 사용하세요. 또는 [메일링 리스트](https://mail.python.org/mailman/listinfo/scikit-learn)를 사용할 수 있습니다.

토이 데이터셋(예: [`sklearn.datasets`](https://scikit-learn.org/stable/api/sklearn.datasets.html#module-sklearn.datasets "(sklref에서)")의 데이터셋 또는 고정된 난수 시드로 `numpy.random`의 함수를 사용해 무작위로 생성한 데이터셋)에서 문제를 드러내는 최소한의 재현 코드 조각(가능하면 10줄 미만)을 포함해 주세요. 문제를 재현하는 데 필요하지 않은 코드 줄은 모두 제거해 주세요.

scikit-learn이 설치된 Python 셸에 코드 조각을 복사해 붙여 넣기만 하면 문제를 재현할 수 있어야 합니다. import 문을 포함하는 것을 잊지 마세요. 좋은 재현 코드 조각을 작성하는 방법에 대한 추가 지침은 다음에서 찾을 수 있습니다: <https://stackoverflow.com/help/mcve>.

(검색해 본 다음에도) 이해할 수 없는 예외가 문제에서 발생하면, 재현 스크립트를 실행할 때 얻는 전체 트레이스백을 포함해 주세요.

버그 보고나 기능 요청에는 [GitHub의 이슈 트래커](https://github.com/scikit-learn/scikit-learn/issues)를 사용해 주세요.

경고

도움을 요청하거나, 버그를 보고하거나, scikit-learn과 관련된 그 밖의 문제로 저자에게 직접 이메일을 보내지 마세요.

### [프로덕션을 위해 추정기를 어떻게 저장하고, 내보내고, 배포해야 하나요?](#id27)

[모델 지속성](model_persistence.md#model-persistence)을 참고하세요.

### [bunch 객체는 어떻게 만드나요?](#id28)

Bunch 객체는 때로 함수와 메서드의 출력으로 사용됩니다. 키 `bunch["value_key"]`나 어트리뷰트 `bunch.value_key`로 값에 접근할 수 있게 해 딕셔너리를 확장합니다.

Bunch 객체를 입력으로 사용해서는 안 됩니다. 따라서 scikit-learn의 API를 확장하는 경우가 아니면 [`Bunch`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.Bunch.html#sklearn.utils.Bunch "(sklref에서)") 객체를 만들 필요가 거의 없습니다.

### [자신의 데이터셋을 scikit-learn에서 사용할 수 있는 형식으로 어떻게 불러오나요?](#id29)

일반적으로 scikit-learn은 numpy 배열이나 scipy 희소 행렬로 저장된 모든 숫자 데이터에서 작동합니다. [`pandas.DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")처럼 숫자 배열로 변환할 수 있는 다른 타입도 사용할 수 있습니다.

데이터 파일을 이런 사용 가능한 데이터 구조로 불러오는 방법에 관한 자세한 내용은 [외부 데이터셋 불러오기](datasets/loading_other_datasets.md#external-datasets)를 참고하세요.

### [문자열 데이터(또는 트리, 그래프…)는 어떻게 다루나요?](#id30)

scikit-learn 추정기는 실수값 특성 벡터를 입력받는다고 가정합니다. 이 가정은 거의 모든 라이브러리에 하드코딩되어 있습니다. 하지만 여러 가지 방법으로 숫자가 아닌 입력을 추정기에 입력할 수 있습니다.

텍스트 문서가 있으면 단어 빈도 특성을 사용할 수 있습니다. 내장 *텍스트 벡터화기*는 [텍스트 특성 추출](modules/feature_extraction.md#text-feature-extraction)을 참고하세요. 모든 종류의 데이터에서 더 일반적으로 특성을 추출하는 방법은 [딕셔너리에서 특성 불러오기](modules/feature_extraction.md#dict-feature-extraction)와 [특성 해싱](modules/feature_extraction.md#feature-hashing)을 참고하세요.

또 다른 흔한 경우는 숫자가 아닌 데이터와 그 데이터에 대한 사용자 정의 거리(또는 유사도) 척도가 있는 경우입니다. 예를 들면 편집 거리(레벤슈타인 거리라고도 함)를 사용하는 DNA나 RNA 서열 같은 문자열이 있습니다. 이들을 숫자로 인코딩할 수 있지만 번거롭고 오류가 발생하기 쉽습니다. 임의의 데이터에서 거리 척도를 사용하는 방법은 두 가지입니다.

첫째, 많은 추정기가 미리 계산된 거리/유사도 행렬을 받으므로, 데이터셋이 너무 크지 않으면 모든 입력 쌍의 거리를 계산할 수 있습니다. 데이터셋이 크면 별도의 데이터 구조에 대한 인덱스인 “특성” 하나만 있는 특성 벡터를 사용하고, 이 데이터 구조에서 실제 데이터를 찾는 사용자 정의 거리 척도 함수를 제공할 수 있습니다. 예를 들어 레벤슈타인 거리와 함께 [`dbscan`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.dbscan.html#sklearn.cluster.dbscan "(sklref에서)")을 사용하려면 다음과 같이 합니다:

```python
>>> import numpy as np
>>> from leven import levenshtein
>>> from sklearn.cluster import dbscan
>>> data = ["ACCTCCTAGAAG", "ACCTACTAGAAGTT", "GAATATTAGGCCGA"]
>>> def lev_metric(x, y):
...     i, j = int(x[0]), int(y[0])  # extract indices
...     return levenshtein(data[i], data[j])
...
>>> X = np.arange(len(data)).reshape(-1, 1)
>>> X
array([[0],
       [1],
       [2]])
>>> # We need to specify algorithm='brute' as the default assumes
>>> # a continuous feature space.
>>> dbscan(X, metric=lev_metric, eps=5, min_samples=2, algorithm='brute')
(array([0, 1]), array([ 0,  0, -1]))
```

위의 예는 서드 파티 편집 거리 패키지인 [leven](https://pypi.org/project/leven/)을 사용한다는 점에 유의하세요. 약간의 주의를 기울이면 트리 커널, 그래프 커널 등에도 비슷한 요령을 사용할 수 있습니다.

### [OSX나 Linux에서 `n_jobs > 1`을 사용할 때 왜 가끔 비정상 종료되거나 멈추나요?](#id31)

[`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)")와 [`cross_val_score`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.cross_val_score.html#sklearn.model_selection.cross_val_score "(sklref에서)") 같은 여러 scikit-learn 도구는 `n_jobs > 1`을 인수로 전달해 여러 Python 프로세스로 실행을 병렬화하기 위해 내부적으로 Python의 [`multiprocessing`](../python/library/multiprocessing.md#module-multiprocessing "(in Python v3.15)") 모듈에 의존합니다.

문제는 Python [`multiprocessing`](../python/library/multiprocessing.md#module-multiprocessing "(in Python v3.15)")이 성능상의 이유로 `exec` 시스템 호출을 뒤따르게 하지 않고 `fork` 시스템 호출을 한다는 것입니다. OSX의 Accelerate나 vecLib(일부 버전), MKL(일부 버전), GCC의 OpenMP 런타임, nvidia의 Cuda 같은 많은 라이브러리(그리고 아마 다른 많은 라이브러리)는 자체 내부 스레드 풀을 관리합니다. `fork`를 호출하면 자식 프로세스의 스레드 풀 상태가 손상됩니다. 스레드 풀은 스레드가 많이 있다고 믿지만 실제로는 메인 스레드의 상태만 포크되었습니다. 포크가 발생하는 시점을 감지하고 그 경우 스레드 풀을 다시 초기화하도록 라이브러리를 변경할 수 있습니다. OpenBLAS에 대해서는 그렇게 했고(0.2.10부터 업스트림 main에 병합됨), GCC의 OpenMP 런타임에는 [패치](https://gcc.gnu.org/bugzilla/show_bug.cgi?id=60035)를 기여했습니다(아직 리뷰되지 않음).

하지만 결국 진짜 원인은 병렬 계산을 위해 새로운 Python 프로세스를 시작하고 사용하는 오버헤드를 줄이려고 `exec` 없이 `fork`를 하는 Python의 [`multiprocessing`](../python/library/multiprocessing.md#module-multiprocessing "(in Python v3.15)")입니다. 불행히도 이는 POSIX 표준을 위반하는 것이며, 따라서 Apple 같은 일부 소프트웨어 개발사는 Accelerate와 vecLib에 포크 안전성이 없는 것을 버그로 간주하기를 거부합니다.

Python 3.4+에서는 이제 (기본값인 `"fork"` 대신) `"forkserver"` 또는 `"spawn"` 시작 방법을 사용해 프로세스 풀을 관리하도록 [`multiprocessing`](../python/library/multiprocessing.md#module-multiprocessing "(in Python v3.15)")을 설정할 수 있습니다. scikit-learn을 사용할 때 이 문제를 우회하려면 `JOBLIB_START_METHOD` 환경 변수를 `"forkserver"`로 설정할 수 있습니다. 하지만 `"forkserver"` 방법을 사용하면 `joblib.Parallel`이 셸 세션에서 대화형으로 정의한 함수를 호출할 수 없게 된다는 점을 알아야 합니다.

`joblib`을 통해 사용하는 대신 [`multiprocessing`](../python/library/multiprocessing.md#module-multiprocessing "(in Python v3.15)")을 직접 사용하는 사용자 정의 코드가 있으면, 프로그램에 `"forkserver"` 모드를 전역으로 활성화할 수 있습니다. 메인 스크립트에 다음 명령을 삽입하세요:

```python
import multiprocessing

# other imports, custom code, load data, define model...

if __name__ == "__main__":
    multiprocessing.set_start_method("forkserver")

    # call scikit-learn utils with n_jobs > 1 here
```

새로운 시작 방법에 관한 자세한 내용은 [multiprocessing 문서](https://docs.python.org/3/library/multiprocessing.html#contexts-and-start-methods)에서 찾을 수 있습니다.

### [왜 제 작업이 `n_jobs`로 지정한 것보다 더 많은 코어를 사용하나요?](#id32)

`n_jobs`는 `joblib`으로 병렬화된 루틴의 작업 수만 제어하지만, 병렬 코드는 다른 출처에서도 올 수 있기 때문입니다.

- 일부 루틴은 OpenMP로 병렬화되어 있을 수 있습니다(C나 Cython으로 작성된 코드의 경우).
- scikit-learn은 numpy에 크게 의존하며, numpy는 다시 병렬 구현을 제공할 수 있는 MKL, OpenBLAS, BLIS 같은 수치 라이브러리에 의존할 수 있습니다.

자세한 내용은 [병렬 처리에 관한 참고 사항](computing/parallelism.md#parallelism)을 참고하세요.

### [전체 실행에 대해 `random_state`를 어떻게 설정하나요?](#id33)

[무작위성 제어하기](common_pitfalls.md#randomness)를 참고하세요.
