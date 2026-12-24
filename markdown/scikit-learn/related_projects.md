<!-- 원문: https://scikit-learn.org/stable/related_projects.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 관련 프로젝트

scikit-learn 추정기 API를 구현하는 프로젝트에는 추정기의 테스트와 문서화를 위한 모범 사례를 쉽게 따르게 해 주는 [scikit-learn-contrib 템플릿](https://github.com/scikit-learn-contrib/project-template)을 사용하기를 권장합니다. [scikit-learn-contrib GitHub 조직](https://github.com/scikit-learn-contrib/scikit-learn-contrib)도 이 템플릿을 따르는 고품질 저장소 기여를 받습니다.

아래는 자매 프로젝트, 확장, 분야별 패키지의 목록입니다.

## 상호 운용성과 프레임워크 개선

다음 도구들은 scikit-learn을 다른 기술과 함께 사용할 수 있게 하거나, 그 밖의 방식으로 scikit-learn 추정기의 기능을 향상합니다.

**Auto-ML**

- [auto-sklearn](https://github.com/automl/auto-sklearn/) 자동화된 머신러닝 도구 모음이며 scikit-learn 추정기를 그대로 대체할 수 있습니다.
- [autoviml](https://github.com/AutoViML/Auto_ViML/) 코드 한 줄로 여러 머신러닝 모델을 자동으로 만듭니다. 데이터를 전처리하지 않고도 scikit-learn 모델을 더 빠르게 사용하는 방법으로 설계되었습니다.
- [TPOT](https://github.com/rhiever/tpot) 일련의 scikit-learn 연산자를 최적화하여, 추정기뿐 아니라 데이터 및 특성 전처리기까지 포함하는 머신러닝 파이프라인을 설계하는 자동화된 머신러닝 도구 모음입니다. scikit-learn 추정기를 그대로 대체하여 동작합니다.
- [Featuretools](https://github.com/alteryx/featuretools) 자동화된 특성 공학을 수행하는 프레임워크입니다. 시간 데이터셋과 관계형 데이터셋을 머신러닝용 특성 행렬로 변환하는 데 사용할 수 있습니다.
- [EvalML](https://github.com/alteryx/evalml) 분야별 목적 함수를 사용해 머신러닝 파이프라인을 만들고, 최적화하고, 평가하는 AutoML 라이브러리입니다. 여러 모델링 라이브러리를 하나의 API로 통합하며, EvalML이 만드는 객체는 sklearn과 호환되는 API를 사용합니다.
- [MLJAR AutoML](https://github.com/mljar/mljar-supervised) 특성 공학, 하이퍼파라미터 튜닝, 설명, 자동 문서화를 갖춘 표 형식 데이터용 AutoML Python 패키지입니다.

**실험 및 모델 레지스트리 프레임워크**

- [MLFlow](https://mlflow.org/) 실험, 재현성, 배포, 중앙 모델 레지스트리를 포함한 ML 수명 주기를 관리하는 오픈 소스 플랫폼입니다.
- [Neptune](https://neptune.ai/) 많은 실험을 실행하는 팀을 위해 만든 MLOps용 메타데이터 저장소입니다. 모델 구축에 관한 모든 메타데이터를 한곳에서 기록, 저장, 표시, 정리, 비교, 조회할 수 있습니다.
- [Sacred](https://github.com/IDSIA/Sacred) 실험을 구성하고, 정리하고, 기록하고, 재현하도록 돕는 도구입니다.
- [Scikit-Learn Laboratory](https://skll.readthedocs.io/en/latest/index.html) 여러 학습기와 큰 특성 집합으로 머신러닝 실험을 쉽게 실행할 수 있게 하는 scikit-learn용 명령줄 래퍼입니다.

**모델 검사와 시각화**

- [dtreeviz](https://github.com/parrt/dtreeviz/) 결정 트리 시각화와 모델 해석을 위한 Python 라이브러리입니다.
- [model-diagnostics](https://lorentzenchr.github.io/model-diagnostics/) (머신러닝) 모델의 진단과 평가를 위한 도구입니다(Python).
- [yellowbrick](https://github.com/DistrictDataLabs/yellowbrick) 시각적 특성 분석, 모델 선택, 평가, 진단을 지원하는 scikit-learn 추정기용 사용자 정의 matplotlib 시각화 도구 모음입니다.

**프로덕션용 모델 내보내기**

- [sklearn-onnx](https://github.com/onnx/sklearn-onnx) 교환과 예측을 위해 많은 Scikit-learn 파이프라인을 [ONNX](https://onnx.ai/)로 직렬화합니다.
- [skops.io](https://skops.readthedocs.io/en/stable/persistence.html) pickle보다 안전한 저장 모델이며, 대부분의 일반적인 경우에 pickle 대신 사용할 수 있습니다.
- [sklearn2pmml](https://github.com/jpmml/sklearn2pmml) [JPMML-SkLearn](https://github.com/jpmml/jpmml-sklearn) 라이브러리의 도움을 받아 매우 다양한 scikit-learn 추정기와 변환기를 PMML로 직렬화합니다.
- [treelite](https://treelite.readthedocs.io) 예측 지연 시간을 최소화하기 위해 트리 기반 앙상블 모델을 C 코드로 컴파일합니다.
- [emlearn](https://emlearn.org) 임베디드 장치와 마이크로컨트롤러를 위해 scikit-learn 추정기를 C99로 구현합니다. 여러 분류, 회귀, 이상치 탐지 모델을 지원합니다.

**모델 처리량**

- [Intel(R) Extension for scikit-learn](https://github.com/intel/scikit-learn-intelex) 주로 고급 Intel(R) 하드웨어에서, 특정 상황에서 일부 scikit-learn 모델의 훈련과 추론을 가속합니다. 이 프로젝트는 Intel(R)이 유지 관리하며 scikit-learn의 메인테이너는 이 프로젝트의 개발에 관여하지 않습니다. 또한 경우에 따라 `scikit-learn-intelex`의 도구와 추정기를 사용하면 `scikit-learn` 자체와 다른 결과가 나올 수 있다는 점에 유의하세요. 이 프로젝트를 사용하다 문제가 생기면 해당 프로젝트의 저장소에 보고하세요.

**유전체학 응용을 위한 R 인터페이스**

- [BiocSklearn](https://bioconductor.org/packages/BiocSklearn) Python과 R을 연결하는 basilisk 프로토콜의 예시로 몇 가지 차원 축소 기능을 제공합니다. 더 완전한 상호 운용을 위한 발판으로 만들어졌습니다.

## 그 밖의 추정기와 작업

모든 것이 중심 scikit-learn 프로젝트에 속하거나 그럴 만큼 성숙한 것은 아닙니다. 다음은 추가 학습 알고리즘, 인프라, 작업에 대해 scikit-learn과 비슷한 인터페이스를 제공하는 프로젝트입니다.

**시계열과 예측**

- [aeon](https://github.com/aeon-toolkit/aeon) scikit-learn과 호환되는 시계열 머신러닝 도구 상자입니다([sktime](https://github.com/sktime/sktime)의 포크).
- [Darts](https://unit8co.github.io/darts/) 시계열의 예측과 이상 탐지를 위한 사용하기 쉬운 Python 라이브러리입니다. ARIMA 같은 고전적인 모델부터 심층 신경망까지 다양한 모델을 담고 있습니다. 예측 모델은 모두 scikit-learn과 비슷하게 fit()과 predict() 함수를 사용해 같은 방식으로 사용할 수 있습니다.
- [sktime](https://github.com/sktime/sktime) 시계열 분류/회귀와 (지도/패널) 예측을 포함한 시계열 머신러닝을 위한 scikit-learn 호환 도구 상자입니다.
- [skforecast](https://github.com/JoaquinAmatRodrigo/skforecast) scikit-learn 회귀기를 다단계 예측기로 쉽게 사용하게 해 주는 Python 라이브러리입니다. scikit-learn API와 호환되는 모든 회귀기에서도 동작합니다.
- [tslearn](https://github.com/tslearn-team/tslearn) 전처리와 특성 추출 도구, 그리고 군집화, 분류, 회귀 전용 모델을 제공하는 시계열용 머신러닝 라이브러리입니다.

**그레이디언트 (트리) 부스팅**

scikit-learn 자체의 최신 그레이디언트 부스팅 추정기인 [`HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")와 [`HistGradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingRegressor.html#sklearn.ensemble.HistGradientBoostingRegressor "(sklref에서)")도 참고하세요.

- [XGBoost](https://github.com/dmlc/xgboost) XGBoost는 매우 효율적이고 유연하며 이식성이 높도록 설계된 최적화된 분산 그레이디언트 부스팅 라이브러리입니다.
- [LightGBM](https://lightgbm.readthedocs.io) LightGBM은 트리 기반 학습 알고리즘을 사용하는 그레이디언트 부스팅 프레임워크입니다. 분산 처리가 가능하고 효율적이도록 설계되었습니다.

**구조화 학습**

- [HMMLearn](https://github.com/hmmlearn/hmmlearn) 이전에 scikit-learn의 일부였던 은닉 마르코프 모델의 구현입니다.
- [pomegranate](https://github.com/jmschrei/pomegranate) 은닉 마르코프 모델에 중점을 둔 Python용 확률 모델링입니다.

**심층 신경망 등**

- [skorch](https://github.com/dnouri/skorch) PyTorch를 감싸는 scikit-learn 호환 신경망 라이브러리입니다.
- [scikeras](https://github.com/adriangb/scikeras) Keras를 감싸는 래퍼를 제공하여 scikit-learn과 연결합니다. SciKeras는 `tf.keras.wrappers.scikit_learn`의 후속입니다.

**연합 학습**

- [Flower](https://flower.dev/) 어떤 작업 부하, 어떤 ML 프레임워크, 어떤 프로그래밍 언어든 연합할 수 있는 통합된 접근 방식을 갖춘 친숙한 연합 학습 프레임워크입니다.

**개인 정보 보호 머신러닝**

- [Concrete ML](https://github.com/zama-ai/concrete-ml/) [Concrete](https://github.com/zama-ai/concrete) 위에 구축된 개인 정보 보호 ML 프레임워크로, 완전 동형 암호 덕분에 전통적인 ML 프레임워크와의 바인딩을 제공합니다. 이른바 Concrete ML 내장 모델의 API는 scikit-learn API와 매우 비슷합니다.

**폭넓은 범위**

- [mlxtend](https://github.com/rasbt/mlxtend) 여러 추가 추정기와 모델 시각화 유틸리티를 포함합니다.
- [scikit-lego](https://github.com/koaning/scikit-lego) 실용적인 산업 과제 해결에 중점을 둔 여러 scikit-learn 호환 사용자 정의 변환기, 모델, 지표입니다.

**그 밖의 회귀와 분류**

- [gplearn](https://github.com/trevorstephens/gplearn) 기호 회귀 작업을 위한 유전 프로그래밍입니다.
- [scikit-multilearn](https://github.com/scikit-multilearn/scikit-multilearn) 레이블 공간 조작에 중점을 둔 다중 레이블 분류입니다.

**분해와 군집화**

- [lda](https://github.com/lda-project/lda/): Cython으로 만든 잠재 디리클레 할당의 빠른 구현으로, [깁스 샘플링](https://en.wikipedia.org/wiki/Gibbs_sampling)을 사용해 실제 사후 분포에서 샘플링합니다. (scikit-learn의 [`LatentDirichletAllocation`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.LatentDirichletAllocation.html#sklearn.decomposition.LatentDirichletAllocation "(sklref에서)") 구현은 [변분 추론](https://en.wikipedia.org/wiki/Variational_Bayesian_methods)을 사용해 토픽 모델의 사후 분포를 다루기 쉽게 근사한 분포에서 샘플링합니다.)
- [kmodes](https://github.com/nicodv/kmodes) 범주형 데이터를 위한 k-modes 군집화 알고리즘과 그 여러 변형입니다.
- [hdbscan](https://github.com/scikit-learn-contrib/hdbscan) 밀도가 다양한 데이터를 강건하게 군집화하는 HDBSCAN과 Robust Single Linkage 군집화 알고리즘입니다. scikit-learn 버전 1.3.0부터 [`HDBSCAN`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.HDBSCAN.html#sklearn.cluster.HDBSCAN "(sklref에서)")이 있습니다.

**전처리**

- [categorical-encoding](https://github.com/scikit-learn-contrib/categorical-encoding) sklearn과 호환되는 범주형 변수 인코더 라이브러리입니다. scikit-learn 버전 1.3.0부터 [`TargetEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.TargetEncoder.html#sklearn.preprocessing.TargetEncoder "(sklref에서)")가 있습니다.
- [skrub](https://skrub-data.org) : (범주, 날짜, 문자열의) sklearn 호환 인코더 등으로 데이터프레임에서의 학습을 쉽게 합니다.
- [imbalanced-learn](https://github.com/scikit-learn-contrib/imbalanced-learn) 데이터셋을 언더샘플링하고 오버샘플링하는 여러 방법입니다.
- [Feature-engine](https://github.com/solegalli/feature_engine) 결측 데이터 대치, 범주형 인코딩, 변수 변환, 이산화, 이상치 처리 등을 위한 sklearn 호환 변환기 라이브러리입니다. Feature-engine을 사용하면 선택한 변수 그룹에 전처리 단계를 적용할 수 있으며, Scikit-learn Pipeline과 완전히 호환됩니다.

**위상 데이터 분석**

- [giotto-tda](https://github.com/giotto-ai/giotto-tda) scikit-learn과 호환되는 API를 제공하는 것을 목표로 하는 [위상 데이터 분석](https://en.wikipedia.org/wiki/Topological_data_analysis) 라이브러리입니다. 데이터 입력(점 구름, 그래프, 시계열, 이미지)을 위상 요약 계산에 적합한 형태로 변환하는 도구와, 위상에서 비롯한 스칼라 특성 집합을 추출하는 전용 구성 요소를 제공하며, 이러한 특성은 scikit-learn의 다른 특성 추출 방법과 함께 사용할 수 있습니다.

## Python을 사용한 통계적 학습

데이터 분석과 머신러닝에 유용한 그 밖의 패키지입니다.

- [Pandas](https://pandas.pydata.org/) 이질적인 열 형식 데이터, 관계형 쿼리, 시계열, 기초 통계를 다루는 도구입니다.
- [statsmodels](https://www.statsmodels.org) 통계 모델을 추정하고 분석합니다. scikit-learn보다 통계 검정에 더 중점을 두고 예측에는 덜 중점을 둡니다.
- [PyMC](https://www.pymc.io/) 베이즈 통계 모델과 적합 알고리즘입니다.
- [Seaborn](https://stanford.edu/~mwaskom/software/seaborn/) matplotlib 기반의 시각화 라이브러리입니다. 매력적인 통계 그래픽을 그리기 위한 고수준 인터페이스를 제공합니다.
- [scikit-survival](https://scikit-survival.readthedocs.io/) 중도 절단된 사건 발생 시간 데이터에서 학습하는 모델을 구현한 라이브러리입니다(생존 분석이라고도 합니다). 모델은 scikit-learn과 완전히 호환됩니다.

## 추천 엔진 패키지

- [implicit](https://github.com/benfred/implicit), 암시적 피드백 데이터셋을 위한 라이브러리입니다.
- [lightfm](https://github.com/lyst/lightfm) 하이브리드 추천 시스템의 Python/Cython 구현입니다.
- [Surprise Lib](https://surpriselib.com/) 명시적 피드백 데이터셋을 위한 라이브러리입니다.

## 분야별 패키지

- [scikit-network](https://scikit-network.readthedocs.io/) 그래프에 대한 머신러닝입니다.
- [scikit-image](https://scikit-image.org/) Python을 사용한 이미지 처리와 컴퓨터 비전입니다.
- [Natural language toolkit (nltk)](https://www.nltk.org/) 자연어 처리와 일부 머신러닝입니다.
- [gensim](https://radimrehurek.com/gensim/) 토픽 모델링, 문서 색인, 유사도 검색을 위한 라이브러리입니다.
- [NiLearn](https://nilearn.github.io/) 신경 영상을 위한 머신러닝입니다.
- [AstroML](https://www.astroml.org/) 천문학을 위한 머신러닝입니다.

## scikit-learn 문서의 번역

번역의 목적은 영어 이외의 언어로 쉽게 읽고 이해하게 하는 것입니다. 번역은 영어를 이해하지 못하거나 그 해석에 의문이 있는 사람들을 돕는 것을 목표로 합니다. 또한 모국어로 문서를 읽는 것을 선호하는 사람도 있지만, 유일한 공식 문서는 영어 문서라는 점을 유념하세요 [[1]](#f1).

이러한 번역 작업은 커뮤니티가 주도하는 활동이며 저희에게는 이에 대한 통제권이 없습니다. 번역에 기여하거나 번역의 문제를 보고하려면 해당 번역의 작성자에게 연락하세요. 번역을 널리 알리고 커뮤니티의 노력을 장려하기 위해 이용 가능한 번역 일부를 여기에 링크합니다.

- [Chinese translation](https://sklearn.apachecn.org/)
  ([source](https://github.com/apachecn/sklearn-doc-zh))
- [Persian translation](https://sklearn.ir/)
  ([source](https://github.com/mehrdad-dev/scikit-learn))
- [Spanish translation](https://qu4nt.github.io/sklearn-doc-es/)
  ([source](https://github.com/qu4nt/sklearn-doc-es))
- [Korean translation](https://panda5176.github.io/scikit-learn-korean/)
  ([source](https://github.com/panda5176/scikit-learn-korean))

각주

[[1](#id2)]

[linux 문서의 면책 조항](https://www.kernel.org/doc/html/latest/translations/index.html#disclaimer)을 따릅니다.
