<!-- 원문: https://scikit-learn.org/stable/whats_new/older_versions.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 이전 버전

## 버전 0.12.1

**2012년 10월 8일**

0.12.1 릴리스는 추가 기능이 없는 버그 수정 릴리스이며, 버그 수정만 모은 것입니다

### 변경 이력

- 스펙트럼 임베딩의 수치 안정성을 개선했습니다. 기여: [Gael Varoquaux](https://gael-varoquaux.info)
- Windows 64비트에서의 doctest. 기여: [Gael Varoquaux](https://gael-varoquaux.info)
- 엘라스틱넷 문서를 수정했습니다. 기여: [Andreas Müller](https://amueller.github.io/), [Alexandre Gramfort](https://alexandre.gramfort.net)
- 포트란 순서 NumPy 배열에서 올바르게 동작합니다. 기여: [Gael Varoquaux](https://gael-varoquaux.info)
- GridSearchCV가 CSR이 아닌 희소 행렬에서도 작동하도록 했습니다. 기여: [Lars Buitinck](https://github.com/larsmans)
- MDS의 병렬 계산을 수정했습니다. 기여: [Gael Varoquaux](https://gael-varoquaux.info)
- 카운트 벡터화기의 유니코드 지원을 수정했습니다. 기여: [Andreas Müller](https://amueller.github.io/)
- X.shape = (3, 1)일 때 MinCovDet이 깨지는 문제를 수정했습니다. 기여: [Virgile Fritsch](https://github.com/VirgileFritsch)
- SGD 객체의 복제를 수정했습니다. 기여: [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/)
- GMM을 안정화했습니다. 기여: [Virgile Fritsch](https://github.com/VirgileFritsch)

### 참여한 사람들

- 14 [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/)
- 12 [Gael Varoquaux](https://gael-varoquaux.info)
- 10 [Andreas Müller](https://amueller.github.io/)
- 5 [Lars Buitinck](https://github.com/larsmans)
- 3 [Virgile Fritsch](https://github.com/VirgileFritsch)
- 1 [Alexandre Gramfort](https://alexandre.gramfort.net)
- 1 [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/)
- 1 [Mathieu Blondel](http://www.mblondel.org)

## 버전 0.12

**2012년 9월 4일**

### 변경 이력

- [결정 트리](../modules/tree.md#tree) 모듈의 속도를 여러 가지로 개선했습니다. 기여: [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/).
- 이제 [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")와 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")가 `max_features` 인수를 통한 특성 부분 샘플링을 지원합니다. 기여: [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/).
- [`GradientBoostingRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingRegressor.html#sklearn.ensemble.GradientBoostingRegressor "(sklref에서)")에 Huber 손실 함수와 분위수 손실 함수를 추가했습니다. 기여: [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/).
- 이제 [결정 트리](../modules/tree.md#tree)와 [무작위 트리의 포레스트](../modules/ensemble.md#forest)가 다중 출력 분류 및 회귀 문제를 지원합니다. 기여: [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/).
- 레이블을 정규화하거나 숫자가 아닌 레이블을 변환하는 간단한 유틸리티 클래스인 [`LabelEncoder`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.LabelEncoder.html#sklearn.preprocessing.LabelEncoder "(sklref에서)")를 추가했습니다. 기여: [Mathieu Blondel](http://www.mblondel.org).
- [확률적 경사 하강법](../modules/sgd.md#sgd)에 엡실론 둔감 손실과, 수정된 Huber 손실로 확률적 예측을 하는 기능을 추가했습니다. 기여: [Mathieu Blondel](http://www.mblondel.org).
- [다차원 척도법(MDS)](../modules/manifold.md#multidimensional-scaling)을 추가했습니다. 기여: Nelle Varoquaux.
- 이제 SVMlight 파일 형식 로더가 압축된(gzip/bzip2) 파일을 감지하여 즉석에서 압축을 풉니다. 기여: [Lars Buitinck](https://github.com/larsmans).
- 이제 SVMlight 파일 형식 직렬화기가 배정밀도 부동소수점 값을 보존합니다. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social).
- 모든 추정기를 위한 공통 테스트 프레임워크를 추가했습니다. 기여: [Andreas Müller](https://amueller.github.io/).
- 희소 입력을 받지 않는 추정기에 이해하기 쉬운 오류 메시지를 제공합니다. 기여: [Gael Varoquaux](https://gael-varoquaux.info)
- 계층적 군집화의 속도를 높였습니다. 특히 이제 트리 구축이 조기 종료를 지원합니다. 이는 군집 수가 샘플 수에 비해 작지 않을 때 유용합니다. 기여: [Gael Varoquaux](https://gael-varoquaux.info).
- 결합 특성 선택을 위한 MultiTaskLasso와 MultiTaskElasticNet을 추가했습니다. 기여: [Alexandre Gramfort](https://alexandre.gramfort.net).
- 편의 함수 `metrics.auc_score`와 [`metrics.average_precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html#sklearn.metrics.average_precision_score "(sklref에서)")를 추가했습니다. 기여: [Andreas Müller](https://amueller.github.io/).
- [특성 선택](../modules/feature_selection.md#feature-selection) 모듈의 희소 행렬 지원을 개선했습니다. 기여: [Andreas Müller](https://amueller.github.io/).
- [텍스트 특성 추출](../modules/feature_extraction.md#text-feature-extraction) 모듈에 단어 경계를 인식하는 새로운 문자 n-그램 분석기를 추가했습니다. 기여: [@kernc](https://github.com/kernc).
- 스펙트럼 군집화에서 점 하나짜리 군집이 생기던 버그를 수정했습니다. 기여: [Andreas Müller](https://amueller.github.io/).
- [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")에 드물게 나오는 단어를 무시하는 옵션 `min_df`를 추가했습니다. 기여: [Andreas Müller](https://amueller.github.io/).
- 일부 선형 모델(ElasticNet, Lasso, OrthogonalMatchingPursuit)에 다중 타깃 지원을 추가했습니다. 기여: [Vlad Niculae](https://vene.ro/), [Alexandre Gramfort](https://alexandre.gramfort.net).
- `decomposition.ProbabilisticPCA`의 score 함수를 수정했습니다. 기여: Wei Li.
- [그레이디언트 부스팅 트리](../modules/ensemble.md#gradient-boosting)의 특성 중요도 계산을 수정했습니다.

### API 변경 사항 요약

- 기존 `scikits.learn` 패키지가 사라졌습니다. 모든 코드는 대신 0.9에서 도입된 `sklearn`에서 임포트해야 합니다.
- [`metrics.roc_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_curve.html#sklearn.metrics.roc_curve "(sklref에서)")에서 이제 `thresholds` 배열이 역순으로 반환됩니다. 반환되는 `fpr`과 `tpr`의 순서와 일관성을 유지하기 위해서입니다.
- `hmm.GaussianHMM`, `hmm.MultinomialHMM` 등의 `hmm` 객체에서 모든 매개변수는 `fit`이 아니라 객체를 초기화할 때 전달해야 합니다. 이제 `fit`은 입력 매개변수로 데이터만 받습니다.
- 모든 SVM 클래스에서 `gamma`의 잘못된 동작을 수정했습니다. 이전에는 기본 gamma 값이 `fit`을 처음 호출할 때만 계산된 뒤 저장되었습니다. 이제 `fit`을 호출할 때마다 다시 계산됩니다.
- 이제 모든 `Base` 클래스는 인스턴스화할 수 없도록 추상 메타 클래스입니다.
- 이제 [`cluster.ward_tree`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.ward_tree.html#sklearn.cluster.ward_tree "(sklref에서)")가 부모 배열도 반환합니다. 이는 조기 종료에 필요하며, 이 경우 트리는 완전히 구축되지 않습니다.
- [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")에서 매개변수 `min_n`과 `max_n`을 매개변수 `n_gram_range`로 합쳐 둘을 한꺼번에 그리드 탐색할 수 있게 했습니다.
- [`CountVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.text.CountVectorizer.html#sklearn.feature_extraction.text.CountVectorizer "(sklref에서)")에서 이제 문서 하나에만 나타나는 단어는 기본적으로 무시됩니다. 이전 동작을 재현하려면 `min_df=1`로 설정하세요.
- API 불일치를 수정했습니다. 이제 [`linear_model.SGDClassifier.predict_proba`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDClassifier.html#sklearn.linear_model.SGDClassifier.predict_proba "(sklref에서)")는 두 클래스로 적합했을 때 2차원 배열을 반환합니다.
- API 불일치를 수정했습니다. 이제 [`discriminant_analysis.QuadraticDiscriminantAnalysis.decision_function`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis.html#sklearn.discriminant_analysis.QuadraticDiscriminantAnalysis.decision_function "(sklref에서)")과 [`discriminant_analysis.LinearDiscriminantAnalysis.decision_function`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis.decision_function "(sklref에서)")은 두 클래스로 적합했을 때 1차원 배열을 반환합니다.
- [`LassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoCV.html#sklearn.linear_model.LassoCV "(sklref에서)")와 [`ElasticNetCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNetCV.html#sklearn.linear_model.ElasticNetCV "(sklref에서)")의 적합에 사용하는 alpha의 그리드가 이제 초기화 매개변수 `alphas`를 덮어쓰지 않고 속성 `alphas_`에 저장됩니다.
- 선형 모델에서 alpha를 교차 검증으로 추정할 때, 추정한 값을 단순히 `alpha`나 `best_alpha`가 아니라 `alpha_` 속성에 저장합니다.
- 이제 [`GradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier "(sklref에서)")가 [`staged_predict_proba`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier.staged_predict_proba "(sklref에서)")와 [`staged_predict`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.GradientBoostingClassifier.html#sklearn.ensemble.GradientBoostingClassifier.staged_predict "(sklref에서)")를 지원합니다.
- `svm.sparse.SVC`와 그 밖의 희소 SVM 클래스는 이제 사용 중단되었습니다. 이제 [서포트 벡터 머신](../modules/svm.md#svm) 모듈의 모든 클래스가 입력에 따라 희소 표현이나 밀집 표현을 자동으로 선택합니다.
- 이제 모든 군집화 알고리즘은 `fit`에 주어진 배열 `X`를 입력 데이터로 해석합니다. 특히 이전에 친화도 행렬을 기대하던 [`SpectralClustering`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.SpectralClustering.html#sklearn.cluster.SpectralClustering "(sklref에서)")과 [`AffinityPropagation`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.AffinityPropagation.html#sklearn.cluster.AffinityPropagation "(sklref에서)")이 그렇습니다.
- 원하는 군집 수를 매개변수로 받는 군집화 알고리즘에서 이 매개변수의 이름은 이제 `n_clusters`입니다.

### 참여한 사람들

- 267 [Andreas Müller](https://amueller.github.io/)
- 94 [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/)
- 89 [Gael Varoquaux](https://gael-varoquaux.info)
- 79 [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/)
- 60 [Mathieu Blondel](http://www.mblondel.org)
- 57 [Alexandre Gramfort](https://alexandre.gramfort.net)
- 52 [Vlad Niculae](https://vene.ro/)
- 45 [Lars Buitinck](https://github.com/larsmans)
- 44 Nelle Varoquaux
- 37 [Jaques Grobler](https://github.com/jaquesgrobler)
- 30 Alexis Mignon
- 30 Immanuel Bayer
- 27 [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- 16 Subhodeep Moitra
- 13 Yannick Schwartz
- 12 [@kernc](https://github.com/kernc)
- 11 [Virgile Fritsch](https://github.com/VirgileFritsch)
- 9 Daniel Duckworth
- 9 [Fabian Pedregosa](https://fa.bianp.net)
- 9 [Robert Layton](https://twitter.com/robertlayton)
- 8 John Benediktsson
- 7 Marko Burjek
- 5 [Nicolas Pinto](https://twitter.com/npinto)
- 4 Alexandre Abraham
- 4 [Jake Vanderplas](https://staff.washington.edu/jakevdp/)
- 3 [Brian Holt](http://personal.ee.surrey.ac.uk/Personal/B.Holt)
- 3 [Edouard Duchesnay](https://duchesnay.github.io/)
- 3 Florian Hoenig
- 3 flyingimmidev
- 2 Francois Savard
- 2 Hannes Schulz
- 2 Peter Welinder
- 2 [Yaroslav Halchenko](http://www.onerussian.com/)
- 2 Wei Li
- 1 Alex Companioni
- 1 Brandyn A. White
- 1 Bussonnier Matthias
- 1 Charles-Pierre Astolfi
- 1 Dan O’Huiginn
- 1 David Cournapeau
- 1 Keith Goodman
- 1 Ludwig Schwardt
- 1 Olivier Hervieu
- 1 Sergio Medina
- 1 Shiqiao Du
- 1 Tim Sheerman-Chase
- 1 buguen

## 버전 0.11

**2012년 5월 7일**

### 변경 이력

#### 주요 내용

- 분류와 회귀를 위한 그레이디언트 부스팅 회귀 트리([그레이디언트 부스팅 트리](../modules/ensemble.md#gradient-boosting)). 기여: [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/), [Scott White](https://twitter.com/scottblanc) .
- 범주형 변수를 지원하는 간단한 딕셔너리 기반 특성 로더([`DictVectorizer`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_extraction.DictVectorizer.html#sklearn.feature_extraction.DictVectorizer "(sklref에서)")). 기여: [Lars Buitinck](https://github.com/larsmans).
- 매튜스 상관계수([`metrics.matthews_corrcoef`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.matthews_corrcoef.html#sklearn.metrics.matthews_corrcoef "(sklref에서)"))를 추가하고, [`precision_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_score.html#sklearn.metrics.precision_score "(sklref에서)"), [`metrics.recall_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.recall_score.html#sklearn.metrics.recall_score "(sklref에서)"), [`f1_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html#sklearn.metrics.f1_score "(sklref에서)")에 매크로 평균과 마이크로 평균 옵션을 추가했습니다. 기여: [Satrajit Ghosh](https://www.mit.edu/~satra/).
- [앙상블: 그레이디언트 부스팅, 랜덤 포레스트, 배깅, 투표, 스태킹](../modules/ensemble.md#ensemble)의 일반화 오차에 대한 [OOB(Out of Bag) 추정값](../modules/grid_search.md#out-of-bag). 기여: [Andreas Müller](https://amueller.github.io/).
- 특성 선택을 위한 무작위 희소 선형 모델. 기여: [Alexandre Gramfort](https://alexandre.gramfort.net), [Gael Varoquaux](https://gael-varoquaux.info)
- 준지도 학습을 위한 [레이블 전파](../modules/semi_supervised.md#label-propagation). **참고** 준지도 API는 아직 작업 중이며 변경될 수 있습니다. 기여: Clay Woolam.
- 기본 [가우스 혼합 모델](../modules/mixture.md#gmm)에 BIC/AIC 모델 선택을 추가하고 API를 scikit-learn의 나머지 부분과 통일했습니다. 기여: [Bertrand Thirion](https://team.inria.fr/parietal/bertrand-thirions-page)
- 균형 잡힌 분할을 만드는 `sklearn.cross_validation.ShuffleSplit`인 `sklearn.cross_validation.StratifiedShuffleSplit`을 추가했습니다. 기여: Yannick Schwartz.
- [`NearestCentroid`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.NearestCentroid.html#sklearn.neighbors.NearestCentroid "(sklref에서)") 분류기를 추가했으며, **축소 중심점 분류**를 구현하는 `shrink_threshold` 매개변수도 함께 추가했습니다. 기여: [Robert Layton](https://twitter.com/robertlayton).

#### 기타 변경 사항

- [확률적 경사 하강법](../modules/sgd.md#sgd) 모듈의 밀집 구현과 희소 구현을 병합하고, 순차 데이터셋 `seq_dataset`과 가중치 벡터 `weight_vector`를 위한 유틸리티 확장 타입을 공개했습니다. 기여: [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/).
- [확률적 경사 하강법](../modules/sgd.md#sgd) 모듈에 `partial_fit`(온라인/미니배치 학습 지원)과 warm_start를 추가했습니다. 기여: [Mathieu Blondel](http://www.mblondel.org).
- [서포트 벡터 머신](../modules/svm.md#svm) 클래스와 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")의 밀집 구현과 희소 구현을 병합했습니다. 기여: [Lars Buitinck](https://github.com/larsmans).
- 이제 [다중 클래스와 다중 출력 알고리즘](../modules/multiclass.md#multiclass) 모듈에서 회귀기를 기본 추정기로 사용할 수 있습니다. 기여: [Mathieu Blondel](http://www.mblondel.org).
- 병렬 계산을 위해 [`metrics.pairwise_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise_distances.html#sklearn.metrics.pairwise_distances "(sklref에서)")와 [`metrics.pairwise.pairwise_kernels`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.pairwise_kernels.html#sklearn.metrics.pairwise.pairwise_kernels "(sklref에서)")에 n_jobs 옵션을 추가했습니다. 기여: [Mathieu Blondel](http://www.mblondel.org).
- 이제 [K-평균](../modules/clustering.md#k-means)나 [`cluster.KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")의 `n_jobs` 인수를 사용해 [K-평균](../modules/clustering.md#k-means)을 병렬로 실행할 수 있습니다. 기여: [Robert Layton](https://twitter.com/robertlayton).
- [교차 검증: 추정기 성능 평가하기](../modules/cross_validation.md#cross-validation)와 [추정기의 하이퍼파라미터 튜닝하기](../modules/grid_search.md#grid-search) 문서를 개선하고 새로운 헬퍼 함수 `cross_validation.train_test_split`을 도입했습니다. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- `decision_function`과의 일관성을 위해 [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)")의 멤버 `coef_`와 `intercept_`의 부호가 바뀌었습니다. `kernel==linear`인 경우 일대일(one-vs-one)에서의 `coef_`를 수정했습니다. 기여: [Andreas Müller](https://amueller.github.io/).
- [`RidgeCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeCV.html#sklearn.linear_model.RidgeCV "(sklref에서)")에서 효율적인 리브-원-아웃 교차 검증 릿지 회귀의 성능을 개선했습니다. 특히 `n_samples > n_features`인 경우에 해당합니다. 기여: Reuben Fletcher-Costin.
- [텍스트 특성 추출](../modules/feature_extraction.md#text-feature-extraction) API를 리팩터링하고 단순화했으며, IDF가 음수가 될 수 있던 버그를 수정했습니다. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social).
- `_BaseHMM` 모듈의 빔 가지치기 옵션은 Cython으로 옮기기 어려워 제거했습니다. Cython 버전을 기여하는 데 관심이 있다면 git 기록에 있는 파이썬 버전을 참고할 수 있습니다.
- 이제 [최근접 이웃](../modules/neighbors.md#neighbors)의 클래스가 최근접 이웃 탐색에 임의의 민코프스키 거리 척도를 지원합니다. 거리 척도는 인수 `p`로 지정할 수 있습니다.

### API 변경 사항 요약

- `covariance.EllipticEnvelop`은 이제 사용 중단되었습니다. 대신 [`EllipticEnvelope`](https://scikit-learn.org/stable/modules/generated/sklearn.covariance.EllipticEnvelope.html#sklearn.covariance.EllipticEnvelope "(sklref에서)")를 사용하세요.
- [최근접 이웃](../modules/neighbors.md#neighbors) 모듈에서 `NeighborsClassifier`와 `NeighborsRegressor`가 사라졌습니다. 대신 [`KNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsClassifier.html#sklearn.neighbors.KNeighborsClassifier "(sklref에서)"), [`RadiusNeighborsClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.RadiusNeighborsClassifier.html#sklearn.neighbors.RadiusNeighborsClassifier "(sklref에서)"), [`KNeighborsRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.KNeighborsRegressor.html#sklearn.neighbors.KNeighborsRegressor "(sklref에서)"), [`RadiusNeighborsRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.RadiusNeighborsRegressor.html#sklearn.neighbors.RadiusNeighborsRegressor "(sklref에서)") 클래스를 사용하세요.
- [확률적 경사 하강법](../modules/sgd.md#sgd) 모듈의 희소 클래스는 이제 사용 중단되었습니다.
- `mixture.GMM`, `mixture.DPGMM`, `mixture.VBGMM`에서 매개변수는 `fit`이 아니라 객체를 초기화할 때 전달해야 합니다. 이제 `fit`은 입력 매개변수로 데이터만 받습니다.
- `GMM` 모듈의 메서드 `rvs`와 `decode`는 이제 사용 중단되었습니다. 대신 `sample`과, `score` 또는 `predict`를 사용해야 합니다.
- 단변량 특성 선택 객체의 속성 `_scores`와 `_pvalues`는 이제 사용 중단되었습니다. 대신 `scores_`나 `pvalues_`를 사용해야 합니다.
- [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)"), [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)"), [`SVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.SVC.html#sklearn.svm.SVC "(sklref에서)"), [`NuSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.NuSVC.html#sklearn.svm.NuSVC "(sklref에서)")에서 `class_weight` 매개변수는 이제 fit의 매개변수가 아니라 초기화 매개변수입니다. 이에 따라 이 매개변수에 대한 그리드 탐색이 가능해집니다.
- Olivetti 얼굴 데이터셋과의 일관성을 위해 LFW `data`의 형상은 이제 항상 `(n_samples, n_features)`입니다. 원래 이미지 형상에 접근하려면 대신 `images`와 `pairs` 속성을 사용하세요.
- [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")에서 `multi_class` 매개변수의 의미가 바뀌었습니다. 이제 옵션은 `'ovr'`과 `'crammer_singer'`이며 `'ovr'`이 기본값입니다. 기본 동작은 바뀌지 않지만 혼란이 줄어들기를 바랍니다.
- `feature_selection.text.Vectorizer` 클래스는 사용 중단되었으며 `feature_selection.text.TfidfVectorizer`로 대체되었습니다.
- 텍스트 특성 추출을 위한 전처리기/분석기 중첩 구조를 제거했습니다. 이제 이 모든 기능은 `feature_selection.text.TfidfVectorizer`와 `feature_selection.text.CountVectorizer`에 평탄한 생성자 인수로 직접 전달됩니다. 특히 이제 다음 매개변수를 사용합니다:
- `analyzer`는 기본 분석 방식을 전환하는 `'word'` 또는 `'char'`이거나, (이전처럼) 특정 파이썬 호출 가능 객체일 수 있습니다.
- 새 API에서도 해당 단계를 계속 사용자 정의할 수 있도록 `tokenizer`와 `preprocessor`를 도입했습니다.
- `input`은 `fit`과 `predict`에 전달된 시퀀스를 파일 이름, 파일 객체, 직접적인 (바이트 또는 유니코드) 문자열 중 무엇으로 해석할지 명시적으로 제어합니다.
- 문자 집합 디코딩은 명시적이며 기본적으로 엄격합니다.
- 프로젝트 관례와 일관되도록 `vocabulary`는 적합 여부와 관계없이 이제 `vocabulary_` 속성에 저장됩니다.
- 그리드 탐색이 매우 쉬워지도록 이제 `feature_selection.text.TfidfVectorizer` 클래스가 `feature_selection.text.CountVectorizer`에서 직접 파생됩니다.
- `_BaseHMM` 모듈의 메서드 `rvs`는 이제 사용 중단되었습니다. 대신 `sample`을 사용해야 합니다.
- `_BaseHMM` 모듈의 빔 가지치기 옵션은 Cython으로 옮기기 어려워 제거했습니다. 관심이 있다면 git으로 과거 코드를 살펴볼 수 있습니다.
- 이제 SVMlight 형식 로더가 0부터 시작하는 열 인덱스와 1부터 시작하는 열 인덱스를 사용하는 파일을 모두 지원합니다. 둘 다 “실제로” 존재하기 때문입니다.
- 이제 [`ShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.ShuffleSplit.html#sklearn.model_selection.ShuffleSplit "(sklref에서)") 클래스의 인수가 [`StratifiedShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedShuffleSplit.html#sklearn.model_selection.StratifiedShuffleSplit "(sklref에서)")과 일관됩니다. 인수 `test_fraction`과 `train_fraction`은 사용 중단되어 `test_size`와 `train_size`로 이름이 바뀌었으며, `float`와 `int`를 모두 받을 수 있습니다.
- 이제 `Bootstrap` 클래스의 인수가 [`StratifiedShuffleSplit`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedShuffleSplit.html#sklearn.model_selection.StratifiedShuffleSplit "(sklref에서)")과 일관됩니다. 인수 `n_test`와 `n_train`은 사용 중단되어 `test_size`와 `train_size`로 이름이 바뀌었으며, `float`와 `int`를 모두 받을 수 있습니다.
- 최근접 이웃 탐색에 임의의 민코프스키 거리 척도를 지정할 수 있도록 [최근접 이웃](../modules/neighbors.md#neighbors)의 클래스에 인수 `p`를 추가했습니다.

### 참여한 사람들

- 282 [Andreas Müller](https://amueller.github.io/)
- 239 [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/)
- 198 [Gael Varoquaux](https://gael-varoquaux.info)
- 129 [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- 114 [Mathieu Blondel](http://www.mblondel.org)
- 103 Clay Woolam
- 96 [Lars Buitinck](https://github.com/larsmans)
- 88 [Jaques Grobler](https://github.com/jaquesgrobler)
- 82 [Alexandre Gramfort](https://alexandre.gramfort.net)
- 50 [Bertrand Thirion](https://team.inria.fr/parietal/bertrand-thirions-page)
- 42 [Robert Layton](https://twitter.com/robertlayton)
- 28 flyingimmidev
- 26 [Jake Vanderplas](https://staff.washington.edu/jakevdp/)
- 26 Shiqiao Du
- 21 [Satrajit Ghosh](https://www.mit.edu/~satra/)
- 17 [David Marek](https://davidmarek.cz/)
- 17 [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/)
- 14 [Vlad Niculae](https://vene.ro/)
- 11 Yannick Schwartz
- 10 [Fabian Pedregosa](https://fa.bianp.net)
- 9 fcostin
- 7 Nick Wilson
- 5 Adrien Gaidon
- 5 [Nicolas Pinto](https://twitter.com/npinto)
- 4 [David Warde-Farley](http://www-etud.iro.umontreal.ca/~wardefar/)
- 5 Nelle Varoquaux
- 5 Emmanuelle Gouillart
- 3 Joonas Sillanpää
- 3 Paolo Losi
- 2 Charles McCarthy
- 2 Roy Hyunjin Han
- 2 Scott White
- 2 ibayer
- 1 Brandyn White
- 1 Carlos Scheidegger
- 1 Claire Revillet
- 1 Conrad Lee
- 1 [Edouard Duchesnay](https://duchesnay.github.io/)
- 1 Jan Hendrik Metzen
- 1 Meng Xinfan
- 1 [Rob Zinkov](https://www.zinkov.com/)
- 1 Shiqiao
- 1 Udi Weinsberg
- 1 Virgile Fritsch
- 1 Xinfan Meng
- 1 Yaroslav Halchenko
- 1 jansoe
- 1 Leon Palafox

## 버전 0.10

**2012년 1월 11일**

### 변경 이력

- 파이썬 2.5 호환성을 중단했습니다. 이제 scikit-learn을 사용하는 데 필요한 최소 파이썬 버전은 2.6입니다.
- 그래프 Lasso를 사용하는 [희소 역공분산](../modules/covariance.md#sparse-inverse-covariance) 추정과 그에 딸린 교차 검증 추정기. 기여: [Gael Varoquaux](https://gael-varoquaux.info)
- 새로운 [트리](../modules/tree.md#tree) 모듈. 이 모듈에는 완전한 문서와 예제가 함께 제공됩니다. 기여: [Brian Holt](http://personal.ee.surrey.ac.uk/Personal/B.Holt), [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/), [Satrajit Ghosh](https://www.mit.edu/~satra/), [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/).
- RFE 모듈의 버그를 수정했습니다(이슈 #378). 기여: [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/).
- [서포트 벡터 머신](../modules/svm.md#svm) 모듈의 메모리 누수를 수정했습니다(이슈 #367). 기여: [Brian Holt](http://personal.ee.surrey.ac.uk/Personal/B.Holt).
- 테스트가 더 빨라졌습니다. 기여: [Fabian Pedregosa](https://fa.bianp.net) 외.
- 실루엣 계수 군집 분석 평가 지표를 [`silhouette_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.silhouette_score.html#sklearn.metrics.silhouette_score "(sklref에서)")로 추가했습니다. 기여: Robert Layton.
- [K-평균](../modules/clustering.md#k-means)에서 `n_init` 매개변수를 처리할 때의 버그를 수정했습니다. 군집화 알고리즘을 `n_init`번 실행하면서도 가장 좋은 해가 아니라 마지막 해를 유지했습니다. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social).
- [확률적 경사 하강법](../modules/sgd.md#sgd) 모듈을 소폭 리팩터링했습니다. 밀집 예측 메서드와 희소 예측 메서드를 통합하고, 적합 후 모델 매개변수를 포트란 방식 배열로 변환하여 테스트 시점의 성능을 향상했습니다(다중 클래스만 해당).
- 조정된 상호 정보량 지표를 [`adjusted_mutual_info_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.adjusted_mutual_info_score.html#sklearn.metrics.adjusted_mutual_info_score "(sklref에서)")로 추가했습니다. 기여: Robert Layton.
- 이제 SVC/SVR/LinearSVC/LogisticRegression처럼 libsvm/liblinear에서 온 모델이 샘플 수에 따른 C 규제 매개변수의 스케일링을 지원합니다. 기여: [Alexandre Gramfort](https://alexandre.gramfort.net).
- 새로운 [앙상블 방법](../modules/ensemble.md#ensemble) 모듈. 이 모듈에는 랜덤 포레스트 알고리즘과 엑스트라 트리 방법이 문서 및 예제와 함께 제공됩니다. 기여: [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/), [Brian Holt](http://personal.ee.surrey.ac.uk/Personal/B.Holt).
- [새로운 것(novelty) 탐지와 이상치 탐지](../modules/outlier_detection.md#outlier-detection): 이상치 탐지와 새로운 것(novelty) 탐지. 기여: [Virgile Fritsch](https://github.com/VirgileFritsch).
- [커널 근사](../modules/kernel_approximation.md#kernel-approximation): 비선형 커널에서 빠른 SGD를 위해 커널 근사를 구현하는 변환. 기여: [Andreas Müller](https://amueller.github.io/).
- [직교 매칭 퍼슈트(OMP)](../modules/linear_model.md#omp)에서 원자 교환 때문에 생기던 버그를 수정했습니다. 기여: [Vlad Niculae](https://vene.ro/).
- [미리 계산된 사전을 사용한 희소 코딩](../modules/decomposition.md#sparsecoder). 기여: [Vlad Niculae](https://vene.ro/).
- [미니배치 K-평균](../modules/clustering.md#mini-batch-kmeans)의 성능을 개선했습니다. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social).
- [K-평균](../modules/clustering.md#k-means)이 희소 행렬을 지원합니다. 기여: [Mathieu Blondel](http://www.mblondel.org).
- 개발자용 문서와 [`sklearn.utils`](https://scikit-learn.org/stable/api/sklearn.utils.html#module-sklearn.utils "(sklref에서)") 모듈의 문서를 개선했습니다. 기여: [Jake Vanderplas](https://staff.washington.edu/jakevdp/).
- 벡터화된 20newsgroups 데이터셋 로더([`fetch_20newsgroups_vectorized`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_20newsgroups_vectorized.html#sklearn.datasets.fetch_20newsgroups_vectorized "(sklref에서)")). 기여: [Mathieu Blondel](http://www.mblondel.org).
- [다중 클래스와 다중 출력 알고리즘](../modules/multiclass.md#multiclass). 기여: [Lars Buitinck](https://github.com/larsmans).
- 희소 행렬의 평균과 분산을 빠르게 계산하는 유틸리티. 기여: [Mathieu Blondel](http://www.mblondel.org).
- [`scale`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.scale.html#sklearn.preprocessing.scale "(sklref에서)")과 `sklearn.preprocessing.Scaler`가 희소 행렬에서 작동하도록 했습니다. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- 결정 트리나 트리의 포레스트를 사용한 특성 중요도. 기여: [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/).
- 무작위 트리의 포레스트의 병렬 구현. 기여: [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/).
- `sklearn.cross_validation.ShuffleSplit`이 테스트 세트뿐 아니라 훈련 세트도 부분 샘플링할 수 있습니다. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social).
- 문서 빌드의 오류를 수정했습니다. 기여: [Andreas Müller](https://amueller.github.io/).

### API 변경 사항 요약

다음은 scikit-learn 버전 0.9에서 업그레이드할 때의 코드 이전 안내입니다:

- 메모리를 절약하려고 입력을 덮어쓸 수 있는 일부 추정기에는 이전에 `overwrite_` 매개변수가 있었습니다. 이는 의미가 정확히 반대인 `copy_` 매개변수로 대체되었습니다.

  이는 특히 [`linear_model`](https://scikit-learn.org/stable/api/sklearn.linear_model.html#module-sklearn.linear_model "(sklref에서)")의 일부 추정기에 영향을 줍니다. 기본 동작은 여전히 전달된 모든 것을 복사하는 것입니다.
- SVMlight 데이터셋 로더 [`load_svmlight_file`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_svmlight_file.html#sklearn.datasets.load_svmlight_file "(sklref에서)")은 더 이상 파일 두 개를 한꺼번에 불러오는 것을 지원하지 않습니다. 대신 `load_svmlight_files`를 사용하세요. 또한 (사용되지 않던) `buffer_mb` 매개변수가 사라졌습니다.
- [확률적 경사 하강법](../modules/sgd.md#sgd) 모듈의 희소 추정기는 `sparse_coef_` 대신 밀집 매개변수 벡터 `coef_`를 사용합니다. 이는 테스트 시점의 성능을 크게 개선합니다.
- 이제 [공분산 추정](../modules/covariance.md#covariance) 모듈에 강건한 공분산 추정기인 최소 공분산 행렬식(Minimum Covariance Determinant) 추정기가 있습니다.
- [`cluster`](https://scikit-learn.org/stable/api/sklearn.metrics.html "(sklref에서)")의 군집 평가 지표를 리팩터링했지만 변경 사항은 하위 호환됩니다. 이들은 실루엣 계수를 담은 `metrics.cluster.unsupervised`와 함께 `metrics.cluster.supervised`로 옮겨졌습니다.
- 이제 `permutation_test_score` 함수가 `cross_val_score`와 같은 방식으로 동작합니다(즉, 폴드 전체의 평균 점수를 사용합니다).
- 이제 교차 검증 생성기는 기본적으로 불리언 마스크 대신 정수 인덱스(`indices=True`)를 사용합니다. 이렇게 하면 희소 행렬 데이터와 함께 사용하기가 더 직관적입니다.
- 희소 코딩에 사용하는 함수 `sparse_encode`와 `sparse_encode_parallel`을 [`sparse_encode`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.sparse_encode.html#sklearn.decomposition.sparse_encode "(sklref에서)")로 합쳤으며, 회귀 설정이 아닌 행렬 분해 설정과 일관되도록 배열의 형상을 전치했습니다.
- SVMlight/LibSVM 파일 형식 처리의 off-by-one 오류를 수정했습니다. [`dump_svmlight_file`](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.dump_svmlight_file.html#sklearn.datasets.dump_svmlight_file "(sklref에서)")로 생성한 파일은 다시 생성해야 합니다. (계속 작동하겠지만, 실수로 0으로 된 열 하나가 앞에 추가되어 있었습니다.)
- `BaseDictionaryLearning` 클래스가 `SparseCodingMixin`으로 대체되었습니다.
- `sklearn.utils.extmath.fast_svd`의 이름이 [`randomized_svd`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.extmath.randomized_svd.html#sklearn.utils.extmath.randomized_svd "(sklref에서)")로 바뀌었으며, 기본 오버샘플링은 이제 추출할 성분 수를 두 배로 늘리는 대신 추가 무작위 벡터 10개로 고정됩니다. 새 동작은 참고 논문을 따릅니다.

### 참여한 사람들

지난 릴리스 이후 다음 분들이 scikit-learn에 기여했습니다:

- 246 [Andreas Müller](https://amueller.github.io/)
- 242 [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- 220 [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/)
- 183 [Brian Holt](http://personal.ee.surrey.ac.uk/Personal/B.Holt)
- 166 [Gael Varoquaux](https://gael-varoquaux.info)
- 144 [Lars Buitinck](https://github.com/larsmans)
- 73 [Vlad Niculae](https://vene.ro/)
- 65 [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/)
- 64 [Fabian Pedregosa](https://fa.bianp.net)
- 60 Robert Layton
- 55 [Mathieu Blondel](http://www.mblondel.org)
- 52 [Jake Vanderplas](https://staff.washington.edu/jakevdp/)
- 44 Noel Dawe
- 38 [Alexandre Gramfort](https://alexandre.gramfort.net)
- 24 [Virgile Fritsch](https://github.com/VirgileFritsch)
- 23 [Satrajit Ghosh](https://www.mit.edu/~satra/)
- 3 Jan Hendrik Metzen
- 3 Kenneth C. Arnold
- 3 Shiqiao Du
- 3 Tim Sheerman-Chase
- 3 [Yaroslav Halchenko](http://www.onerussian.com/)
- 2 Bala Subrahmanyam Varanasi
- 2 DraXus
- 2 Michael Eickenberg
- 1 Bogdan Trach
- 1 Félix-Antoine Fortin
- 1 Juan Manuel Caicedo Carvajal
- 1 Nelle Varoquaux
- 1 [Nicolas Pinto](https://twitter.com/npinto)
- 1 Tiziano Zito
- 1 Xinfan Meng

## 버전 0.9

**2011년 9월 21일**

scikit-learn 0.9는 0.8 릴리스 3개월 뒤인 2011년 9월에 릴리스되었으며, 새로운 모듈 [매니폴드 학습](../modules/manifold.md#manifold), [디리클레 과정](../modules/mixture.md#dirichlet-process)과 여러 새로운 알고리즘 및 문서 개선을 포함합니다.

이 릴리스에는 [Vlad Niculae](https://vene.ro/)가 [Google Summer of Code](https://developers.google.com/open-source/gsoc) 프로그램의 일부로 개발한 딕셔너리 학습 작업도 포함됩니다.

[그림은 원문에서 보기](https://scikit-learn.org/stable/_images/sphx_glr_plot_omp_thumb.png) [![banner1](../../../scikit-learn/_images/sphx_glr_plot_compare_methods_thumb.png.webp)](https://scikit-learn.org/stable/auto_examples/manifold/plot_compare_methods.html) [![banner3](../../../scikit-learn/_images/sphx_glr_plot_kernel_pca_thumb.png.webp)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_kernel_pca.html)

### 변경 이력

- 새로운 [매니폴드 학습](../modules/manifold.md#manifold) 모듈. 기여: [Jake Vanderplas](https://staff.washington.edu/jakevdp/), [Fabian Pedregosa](https://fa.bianp.net).
- 새로운 [디리클레 과정](../modules/mixture.md#dirichlet-process) 가우스 혼합 모델. 기여: [Alexandre Passos](https://atpassos.me)
- [최근접 이웃](../modules/neighbors.md#neighbors) 모듈 리팩터링: 전반적인 리팩터링, 입력의 희소 행렬 지원, 속도 및 문서 개선. API 변경 사항의 전체 목록은 다음 절을 참고하세요. 기여: [Jake Vanderplas](https://staff.washington.edu/jakevdp/).
- [특성 선택](../modules/feature_selection.md#feature-selection) 모듈 개선: RFE 클래스 리팩터링, 문서 재작성, 효율 향상과 사소한 API 변경. 기여: [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/).
- [희소 주성분 분석(SparsePCA와 MiniBatchSparsePCA)](../modules/decomposition.md#sparsepca). 기여: [Vlad Niculae](https://vene.ro/), [Gael Varoquaux](https://gael-varoquaux.info), [Alexandre Gramfort](https://alexandre.gramfort.net)
- 이제 추정기 출력이 아키텍처 및 파이썬 버전과 무관하게 동작합니다. 기여: [Jean Kossaifi](https://github.com/JeanKossaifi).
- [libsvm/svmlight 형식 로더](../datasets/loading_other_datasets.md#libsvm-loader). 기여: [Mathieu Blondel](http://www.mblondel.org), [Lars Buitinck](https://github.com/larsmans)
- 문서 개선: 예제 갤러리의 섬네일. 기여: [Fabian Pedregosa](https://fa.bianp.net).
- [서포트 벡터 머신](../modules/svm.md#svm) 모듈의 중요한 버그(세그폴트, 나쁜 성능)를 수정했습니다. 기여: [Fabian Pedregosa](https://fa.bianp.net).
- [다항 나이브 베이즈](../modules/naive_bayes.md#multinomial-naive-bayes)와 [베르누이 나이브 베이즈](../modules/naive_bayes.md#bernoulli-naive-bayes)를 추가했습니다. 기여: [Lars Buitinck](https://github.com/larsmans)
- 텍스트 특성 추출 최적화. 기여: Lars Buitinck
- 카이제곱 특성 선택([`feature_selection.chi2`](https://scikit-learn.org/stable/modules/generated/sklearn.feature_selection.chi2.html#sklearn.feature_selection.chi2 "(sklref에서)")). 기여: [Lars Buitinck](https://github.com/larsmans).
- [생성된 데이터셋](../datasets/sample_generators.md#sample-generators) 모듈 리팩터링. 기여: [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/)
- [다중 클래스와 다중 출력 알고리즘](../modules/multiclass.md#multiclass). 기여: [Mathieu Blondel](http://www.mblondel.org)
- 볼 트리 재작성. 기여: [Jake Vanderplas](https://staff.washington.edu/jakevdp/)
- [DBSCAN](../modules/clustering.md#dbscan) 알고리즘 구현. 기여: Robert Layton
- Kmeans의 predict와 transform. 기여: Robert Layton
- 전처리 모듈 리팩터링. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- 더 빠른 평균 이동. 기여: Conrad Lee
- 새로운 `Bootstrap`, [무작위 순열 교차 검증(Shuffle & Split)](../modules/cross_validation.md#shufflesplit)과 교차 검증 방식의 여러 가지 개선. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social), [Gael Varoquaux](https://gael-varoquaux.info)
- 조정된 랜드 지수와 V-측도 군집화 평가 지표. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- [`직교 정합 추구`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.OrthogonalMatchingPursuit.html#sklearn.linear_model.OrthogonalMatchingPursuit "(sklref에서)")를 추가했습니다. 기여: [Vlad Niculae](https://vene.ro/)
- [특성 추출](../modules/feature_extraction.md#feature-extraction) 모듈에 2D 패치 추출기 유틸리티를 추가했습니다. 기여: [Vlad Niculae](https://vene.ro/)
- [`LassoLarsCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsCV.html#sklearn.linear_model.LassoLarsCV "(sklref에서)")(Lars 알고리즘을 사용하는 교차 검증 Lasso 솔버)와 [`LassoLarsIC`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLarsIC.html#sklearn.linear_model.LassoLarsIC "(sklref에서)")(Lars의 BIC/AIC 모델 선택)를 구현했습니다. 기여: [Gael Varoquaux](https://gael-varoquaux.info), [Alexandre Gramfort](https://alexandre.gramfort.net)
- [`metrics.roc_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_curve.html#sklearn.metrics.roc_curve "(sklref에서)")의 확장성을 개선했습니다. 기여: Olivier Hervieu
- 거리 헬퍼 함수 [`metrics.pairwise_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise_distances.html#sklearn.metrics.pairwise_distances "(sklref에서)")와 [`metrics.pairwise.pairwise_kernels`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.pairwise_kernels.html#sklearn.metrics.pairwise.pairwise_kernels "(sklref에서)"). 기여: Robert Layton
- [`미니배치 K-평균`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.MiniBatchKMeans.html#sklearn.cluster.MiniBatchKMeans "(sklref에서)"). 기여: Nelle Varoquaux, Peter Prettenhofer.
- mldata 유틸리티. 기여: Pietro Berkes.
- [Olivetti faces 데이터셋](../datasets/real_world.md#olivetti-faces-dataset). 기여: [David Warde-Farley](http://www-etud.iro.umontreal.ca/~wardefar/).

### API 변경 사항 요약

다음은 scikit-learn 버전 0.8에서 업그레이드할 때의 코드 이전 안내입니다:

- `scikits.learn` 패키지의 이름이 `sklearn`으로 바뀌었습니다. 하위 호환성을 위해 `scikits.learn` 패키지 별칭은 여전히 있습니다.

  scikit-learn 0.9 이상에 의존하는 서드파티 프로젝트는 코드베이스를 업그레이드해야 합니다. 예를 들어 Linux / MacOSX에서는 다음을 실행하기만 하면 됩니다(먼저 백업하세요!):

  ```python
  find -name "*.py" | xargs sed -i 's/\bscikits.learn\b/sklearn/g'
  ```
- 추정기는 더 이상 모델 매개변수를 `fit` 인수로 받지 않습니다. 대신 모든 매개변수는 생성자 인수로만 전달하거나, [`BaseEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.base.BaseEstimator.html#sklearn.base.BaseEstimator "(sklref에서)")에서 상속한 이제 공개된 `set_params` 메서드를 사용해 전달해야 합니다.

  일부 추정기는 여전히 `fit`에서 키워드 인수를 받을 수 있지만, 이는 데이터에 의존하는 값(예: `X` 데이터 행렬에서 미리 계산한 그람 행렬이나 친화도 행렬)으로 제한됩니다.
- `cross_val` 패키지의 이름이 `cross_validation`으로 바뀌었습니다. 다만 하위 호환성을 위해 `cross_val` 패키지 별칭도 있습니다.

  scikit-learn 0.9 이상에 의존하는 서드파티 프로젝트는 코드베이스를 업그레이드해야 합니다. 예를 들어 Linux / MacOSX에서는 다음을 실행하기만 하면 됩니다(먼저 백업하세요!):

  ```python
  find -name "*.py" | xargs sed -i 's/\bcross_val\b/cross_validation/g'
  ```
- 이제 `sklearn.cross_validation.cross_val_score` 함수의 `score_func` 인수는 분류와 회귀 작업에서는 `y_test`와 `y_predicted`만, 비지도 추정기에서는 `X_test`만 인수로 받아야 합니다.
- 서포트 벡터 머신 알고리즘의 `gamma` 매개변수는 기본적으로 `1 / n_samples` 대신 `1 / n_features`로 설정됩니다.
- `sklearn.hmm`은 관리자가 없는 것으로 표시되었습니다. 누군가 나서서 문서와 예제를 기여하고 잠재된 수치 안정성 문제를 수정하지 않으면 버전 0.11에서 scikit-learn에서 제거됩니다.
- `sklearn.neighbors`가 하위 모듈이 되었습니다. 이전에 사용할 수 있던 두 추정기 `NeighborsClassifier`와 `NeighborsRegressor`는 사용 중단으로 표시되었습니다. 그 기능은 새로운 클래스 다섯 개로 나뉘었습니다. 비지도 이웃 탐색에는 `NearestNeighbors`, 지도 분류 문제에는 `KNeighborsClassifier`와 `RadiusNeighborsClassifier`, 지도 회귀 문제에는 `KNeighborsRegressor`와 `RadiusNeighborsRegressor`가 있습니다.
- `sklearn.ball_tree.BallTree`가 `sklearn.neighbors.BallTree`로 옮겨졌습니다. 전자를 사용하면 경고가 발생합니다.
- `sklearn.linear_model.LARS()`와 관련 클래스(LassoLARS, LassoLARSCV 등)의 이름이 `sklearn.linear_model.Lars()`로 바뀌었습니다.
- 이제 `sklearn.metrics.pairwise`의 모든 거리 척도와 커널에는 기본값이 None인 Y 매개변수가 있습니다. 지정하지 않으면 결과는 Y의 각 샘플 사이의 거리(또는 커널 유사도)입니다. 지정하면 결과는 X의 샘플과 Y 사이의 쌍별 거리(또는 커널 유사도)입니다.
- `sklearn.metrics.pairwise.l1_distance`의 이름은 이제 `manhattan_distance`이며, 기본적으로 쌍별 거리를 반환합니다. 성분별 거리를 구하려면 매개변수 `sum_over_features`를 `False`로 설정하세요.

하위 호환성을 위한 패키지 별칭과 그 밖의 사용 중단된 클래스 및 함수는 버전 0.11에서 제거됩니다.

### 참여한 사람들

38명이 이 릴리스에 기여했습니다.

- 387 [Vlad Niculae](https://vene.ro/)
- 320 [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- 192 [Lars Buitinck](https://github.com/larsmans)
- 179 [Gael Varoquaux](https://gael-varoquaux.info)
- 168 [Fabian Pedregosa](https://fa.bianp.net) ([INRIA](https://www.inria.fr/), [Parietal Team](http://parietal.saclay.inria.fr/))
- 127 [Jake Vanderplas](https://staff.washington.edu/jakevdp/)
- 120 [Mathieu Blondel](http://www.mblondel.org)
- 85 [Alexandre Passos](https://atpassos.me)
- 67 [Alexandre Gramfort](https://alexandre.gramfort.net)
- 57 [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/)
- 56 [Gilles Louppe](https://www.montefiore.ulg.ac.be/~glouppe/)
- 42 Robert Layton
- 38 Nelle Varoquaux
- 32 [Jean Kossaifi](https://github.com/JeanKossaifi)
- 30 Conrad Lee
- 22 Pietro Berkes
- 18 andy
- 17 David Warde-Farley
- 12 Brian Holt
- 11 Robert
- 8 Amit Aides
- 8 [Virgile Fritsch](https://github.com/VirgileFritsch)
- 7 [Yaroslav Halchenko](http://www.onerussian.com/)
- 6 Salvatore Masecchia
- 5 Paolo Losi
- 4 Vincent Schut
- 3 Alexis Metaireau
- 3 Bryan Silverthorn
- 3 [Andreas Müller](https://amueller.github.io/)
- 2 Minwoo Jake Lee
- 1 Emmanuelle Gouillart
- 1 Keith Goodman
- 1 Lucas Wiman
- 1 [Nicolas Pinto](https://twitter.com/npinto)
- 1 Thouis (Ray) Jones
- 1 Tim Sheerman-Chase

## 버전 0.8

**2011년 5월 11일**

scikit-learn 0.8은 첫 “국제” [scikit-learn 코딩 스프린트](https://github.com/scikit-learn/scikit-learn/wiki/Upcoming-events) 한 달 뒤인 2011년 5월에 릴리스되었습니다. 중요한 모듈인 [계층적 군집화](../modules/clustering.md#hierarchical-clustering), [교차 분해](../modules/cross_decomposition.md#cross-decomposition), [비음수 행렬 분해(NMF 또는 NNMF)](../modules/decomposition.md#nmf)의 포함, 파이썬 3의 초기 지원, 중요한 개선과 버그 수정이 특징입니다.

### 변경 이력

이 릴리스에서 새로운 모듈 여러 개가 도입되었습니다:

- 새로운 [계층적 군집화](../modules/clustering.md#hierarchical-clustering) 모듈. 기여: Vincent Michel, [Bertrand Thirion](https://team.inria.fr/parietal/bertrand-thirions-page), [Alexandre Gramfort](https://alexandre.gramfort.net), [Gael Varoquaux](https://gael-varoquaux.info).
- [커널 주성분 분석(kPCA)](../modules/decomposition.md#kernel-pca) 구현. 기여: [Mathieu Blondel](http://www.mblondel.org)
- [Labeled Faces in the Wild 얼굴 인식 데이터셋](../datasets/real_world.md#labeled-faces-in-the-wild-dataset). 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social).
- 새로운 [교차 분해](../modules/cross_decomposition.md#cross-decomposition) 모듈. 기여: [Edouard Duchesnay](https://duchesnay.github.io/).
- [비음수 행렬 분해(NMF 또는 NNMF)](../modules/decomposition.md#nmf) 모듈. 기여: [Vlad Niculae](https://vene.ro/)
- [공분산 추정](../modules/covariance.md#covariance) 모듈에 [오라클 근사 축소](../modules/covariance.md#oracle-approximating-shrinkage) 알고리즘을 구현했습니다. 기여: [Virgile Fritsch](https://github.com/VirgileFritsch).

다른 일부 모듈도 크게 개선되거나 정리되었습니다.

- 파이썬 3 초기 지원: 문제없이 빌드되고 임포트되며, 일부 모듈은 사용할 수 있지만 다른 모듈은 실패하는 테스트가 있습니다. 기여: [Fabian Pedregosa](https://fa.bianp.net).
- 이제 Pipeline 객체에서 [`PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")를 사용할 수 있습니다. 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social).
- 안내서 [속도를 최적화하는 방법](../developers/performance.md#performance-howto). 기여: [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social).
- libsvm 바인딩의 메모리 누수를 수정하고 BallTree를 64비트에서 더 안전하게 만들었습니다. 기여: Lars Buitinck.
- [K-평균](../modules/clustering.md#k-means) 알고리즘의 버그와 스타일을 수정했습니다. 기여: Jan Schlüter.
- 가우스 혼합 모델에 converged 속성을 추가했습니다. 기여: Vincent Schut.
- [`LinearDiscriminantAnalysis`](https://scikit-learn.org/stable/modules/generated/sklearn.discriminant_analysis.LinearDiscriminantAnalysis.html#sklearn.discriminant_analysis.LinearDiscriminantAnalysis "(sklref에서)")에 `transform`, `predict_log_proba`를 구현했습니다. 기여: [Mathieu Blondel](http://www.mblondel.org).
- [서포트 벡터 머신](../modules/svm.md#svm) 모듈을 리팩터링하고 버그를 수정했습니다. 기여: [Fabian Pedregosa](https://fa.bianp.net), [Gael Varoquaux](https://gael-varoquaux.info), Amit Aides.
- SGD 모듈을 리팩터링하고(코드 중복 제거, 변수 이름 개선) 샘플 가중치 인터페이스를 추가했습니다. 기여: [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/).
- BallTree를 Cython으로 래핑했습니다. 기여: Thouis (Ray) Jones.
- 함수 [`svm.l1_min_c`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.l1_min_c.html#sklearn.svm.l1_min_c "(sklref에서)")를 추가했습니다. 기여: Paolo Losi.
- 오탈자, 문서 스타일 등. 기여: [Yaroslav Halchenko](http://www.onerussian.com/), [Gael Varoquaux](https://gael-varoquaux.info), [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social), Yann Malet, [Nicolas Pinto](https://twitter.com/npinto), Lars Buitinck, [Fabian Pedregosa](https://fa.bianp.net).

### 참여한 사람들

이 릴리스를 가능하게 한 사람들과 그 앞에 표시한 커밋 수:

- 159 [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- 96 [Gael Varoquaux](https://gael-varoquaux.info)
- 96 [Vlad Niculae](https://vene.ro/)
- 94 [Fabian Pedregosa](https://fa.bianp.net)
- 36 [Alexandre Gramfort](https://alexandre.gramfort.net)
- 32 Paolo Losi
- 31 [Edouard Duchesnay](https://duchesnay.github.io/)
- 30 [Mathieu Blondel](http://www.mblondel.org)
- 25 [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/)
- 22 [Nicolas Pinto](https://twitter.com/npinto)
- 11 [Virgile Fritsch](https://github.com/VirgileFritsch)
- 7 Lars Buitinck
- 6 Vincent Michel
- 5 [Bertrand Thirion](https://team.inria.fr/parietal/bertrand-thirions-page)
- 4 Thouis (Ray) Jones
- 4 Vincent Schut
- 3 Jan Schlüter
- 2 Julien Miotte
- 2 [Matthieu Perrot](http://brainvisa.info/biblio/lnao/en/Author/PERROT-M.html)
- 2 Yann Malet
- 2 [Yaroslav Halchenko](http://www.onerussian.com/)
- 1 Amit Aides
- 1 [Andreas Müller](https://amueller.github.io/)
- 1 Feth Arezki
- 1 Meng Xinfan

## 버전 0.7

**2011년 3월 2일**

scikit-learn 0.7은 0.6 릴리스로부터 약 3개월 뒤인 2011년 3월에 릴리스되었습니다. 이 릴리스는 k-최근접 이웃과 K-평균 알고리즘 같은 기존 알고리즘의 속도 개선과, 릿지 일반화 교차 검증 해를 계산하는 효율적인 알고리즘의 포함이 특징입니다. 이전 릴리스와 달리 이 릴리스에는 새로운 모듈이 추가되지 않았습니다.

### 변경 이력

- 가우스 혼합 모델 샘플링의 성능을 개선했습니다 [Jan Schlüter].
- [`RidgeCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.RidgeCV.html#sklearn.linear_model.RidgeCV "(sklref에서)")에 효율적인 리브-원-아웃 교차 검증 릿지를 구현했습니다 [[Mathieu Blondel](http://www.mblondel.org)]
- [`linear_model.lars_path`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.lars_path.html#sklearn.linear_model.lars_path "(sklref에서)")에서 공선성과 조기 종료를 더 잘 처리합니다 [[Alexandre Gramfort](https://alexandre.gramfort.net), [Fabian Pedregosa](https://fa.bianp.net)].
- liblinear의 레이블 순서와 계수의 부호를 수정했습니다 [Dan Yamins, Paolo Losi, [Mathieu Blondel](http://www.mblondel.org), [Fabian Pedregosa](https://fa.bianp.net)].
- 고차원 공간에서 최근접 이웃 알고리즘의 성능을 개선했습니다 [[Fabian Pedregosa](https://fa.bianp.net)].
- [`KMeans`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html#sklearn.cluster.KMeans "(sklref에서)")의 성능을 개선했습니다 [[Gael Varoquaux](https://gael-varoquaux.info), [James Bergstra](http://www-etud.iro.umontreal.ca/~bergstrj/)].
- SVM 기반 클래스에 온전성 검사를 추가했습니다 [[Mathieu Blondel](http://www.mblondel.org)].
- `neighbors.NeighborsClassifier`와 [`neighbors.kneighbors_graph`](https://scikit-learn.org/stable/modules/generated/sklearn.neighbors.kneighbors_graph.html#sklearn.neighbors.kneighbors_graph "(sklref에서)")를 리팩터링했습니다. k-최근접 이웃 탐색을 위한 여러 알고리즘을 추가하고, 무게중심 가중치를 찾는 더 안정적인 알고리즘을 구현했습니다. 이 모듈의 개발자 문서도 일부 추가했습니다. 자세한 내용은 [notes_neighbors](https://github.com/scikit-learn/scikit-learn/wiki/Neighbors-working-notes) 문서를 참고하세요 [[Fabian Pedregosa](https://fa.bianp.net)].
- 문서 개선: 클래스 참조에 `pca.RandomizedPCA`와 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")을 추가했습니다. 군집화에 사용하는 행렬의 참고 자료를 추가하고 그 밖의 수정도 했습니다 [[Gael Varoquaux](https://gael-varoquaux.info), [Fabian Pedregosa](https://fa.bianp.net), [Mathieu Blondel](http://www.mblondel.org), [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social), Virgile Fritsch, Emmanuelle Gouillart]
- [`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")나 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")처럼 [liblinear](https://www.csie.ntu.edu.tw/~cjlin/liblinear/) 라이브러리를 사용하는 클래스의 밀집 변형과 희소 변형에 decision_function을 바인딩했습니다 [[Fabian Pedregosa](https://fa.bianp.net)].
- [`metrics.pairwise.euclidean_distances`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.euclidean_distances.html#sklearn.metrics.pairwise.euclidean_distances "(sklref에서)")와 `pca.RandomizedPCA`의 성능과 API를 개선했습니다 [[James Bergstra](http://www-etud.iro.umontreal.ca/~bergstrj/)].
- NetBSD에서의 컴파일 문제를 수정했습니다 [Kamel Ibn Hassen Derouiche]
- `hmm.GaussianHMM`에서 길이가 서로 다른 입력 시퀀스를 허용합니다 [[Ron Weiss](https://www.ee.columbia.edu/~ronw/)].
- 잘못된 인덱싱으로 생기던 친화도 전파의 버그를 수정했습니다 [Xinfan Meng]

### 참여한 사람들

이 릴리스를 가능하게 한 사람들과 그 앞에 표시한 커밋 수:

- 85 [Fabian Pedregosa](https://fa.bianp.net)
- 67 [Mathieu Blondel](http://www.mblondel.org)
- 20 [Alexandre Gramfort](https://alexandre.gramfort.net)
- 19 [James Bergstra](http://www-etud.iro.umontreal.ca/~bergstrj/)
- 14 Dan Yamins
- 13 [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- 12 [Gael Varoquaux](https://gael-varoquaux.info)
- 4 [Edouard Duchesnay](https://duchesnay.github.io/)
- 4 [Ron Weiss](https://www.ee.columbia.edu/~ronw/)
- 2 Satrajit Ghosh
- 2 Vincent Dubourg
- 1 Emmanuelle Gouillart
- 1 Kamel Ibn Hassen Derouiche
- 1 Paolo Losi
- 1 VirgileFritsch
- 1 [Yaroslav Halchenko](http://www.onerussian.com/)
- 1 Xinfan Meng

## 버전 0.6

**2010년 12월 21일**

scikit-learn 0.6은 2010년 12월에 릴리스되었습니다. 새로운 모듈 여러 개의 포함과 기존 모듈의 전반적인 이름 변경이 특징입니다. 실제 데이터셋에 대한 응용을 비롯한 새로운 예제의 포함도 특징입니다.

### 변경 이력

- 새로운 [확률적 경사](https://scikit-learn.org/stable/modules/sgd.html) 하강법 모듈. 이 모듈에는 완전한 문서와 예제가 함께 제공됩니다. 기여: Peter Prettenhofer.
- svm 모듈 개선: 메모리 사용량을 50% 줄였고, 클래스 가중치를 자동으로 설정하는 휴리스틱과 샘플에 가중치를 부여하는 기능을 추가했습니다(예제는 [SVM: Weighted samples](https://scikit-learn.org/stable/auto_examples/svm/plot_weighted_samples.html#sphx-glr-auto-examples-svm-plot-weighted-samples-py "(sklref에서)") 참고).
- 새로운 [가우스 과정](../modules/gaussian_process.md#gaussian-process) 모듈. 이 모듈에도 훌륭한 문서와 아주 멋진 예제가 있습니다. 무엇을 할 수 있는지 맛보려면 example_gaussian_process_plot_gp_regression.py나 example_gaussian_process_plot_gp_probabilistic_classification_after_regression.py를 참고하세요. 기여: Vincent Dubourg.
- 이제 liblinear의 다중 클래스 SVC를 사용할 수 있습니다([`LinearSVC`](https://scikit-learn.org/stable/modules/generated/sklearn.svm.LinearSVC.html#sklearn.svm.LinearSVC "(sklref에서)")의 multi_class 옵션)
- 텍스트 특성 추출의 새로운 기능과 성능 개선.
- 주요 클래스([`GridSearchCV`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GridSearchCV.html#sklearn.model_selection.GridSearchCV "(sklref에서)"))와 sklearn.svm.sparse 및 sklearn.linear_model.sparse 모듈 모두에서 희소 행렬 지원을 개선했습니다.
- 멋진 새 예제가 많이 추가되었고 실제 데이터셋을 사용하는 새로운 절이 만들어졌습니다. 여기에는 [Faces recognition example using eigenfaces and kernel approximation](https://scikit-learn.org/stable/auto_examples/applications/plot_face_recognition.html#sphx-glr-auto-examples-applications-plot-face-recognition-py "(sklref에서)"), [Species distribution modeling](https://scikit-learn.org/stable/auto_examples/applications/plot_species_distribution_modeling.html#sphx-glr-auto-examples-applications-plot-species-distribution-modeling-py "(sklref에서)"), [Wikipedia principal eigenvector](https://scikit-learn.org/stable/auto_examples/applications/plot_wikipedia_principal_eigenvector.html#sphx-glr-auto-examples-applications-plot-wikipedia-principal-eigenvector-py "(sklref에서)") 등이 포함됩니다.
- 더 빠른 [최소각 회귀](../modules/linear_model.md#least-angle-regression) 알고리즘. 이제 최악의 경우에도 R 버전보다 2배 빠르며, 일부 경우에는 최대 10배 빠릅니다.
- 더 빠른 좌표 하강법 알고리즘. 특히 lasso의 전체 경로 버전([`linear_model.lasso_path`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.lasso_path.html#sklearn.linear_model.lasso_path "(sklref에서)"))은 이전보다 200배 넘게 빠릅니다.
- 이제 [`LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)") 모델에서 확률 추정값을 얻을 수 있습니다.
- 모듈 이름 변경: glm 모듈의 이름이 linear_model로 바뀌었고, gmm 모듈은 더 일반적인 혼합 모델에 포함되었으며, sgd 모듈은 linear_model에 포함되었습니다.
- 많은 버그 수정과 문서 개선.

### 참여한 사람들

이 릴리스를 가능하게 한 사람들과 그 앞에 표시한 커밋 수:

- 207 [Olivier Grisel](https://bsky.app/profile/ogrisel.bsky.social)
- 167 [Fabian Pedregosa](https://fa.bianp.net)
- 97 [Peter Prettenhofer](https://sites.google.com/site/peterprettenhofer/)
- 68 [Alexandre Gramfort](https://alexandre.gramfort.net)
- 59 [Mathieu Blondel](http://www.mblondel.org)
- 55 [Gael Varoquaux](https://gael-varoquaux.info)
- 33 Vincent Dubourg
- 21 [Ron Weiss](https://www.ee.columbia.edu/~ronw/)
- 9 Bertrand Thirion
- 3 [Alexandre Passos](https://atpassos.me)
- 3 Anne-Laure Fouque
- 2 Ronan Amicel
- 1 [Christian Osendorfer](https://osdf.github.io)

## 버전 0.5

**2010년 10월 11일**

### 변경 이력

### 새 클래스

- `svm`과 `linear_model` 모듈의 일부 분류기에서 희소 행렬 지원(`svm.sparse.SVC`, `svm.sparse.SVR`, `svm.sparse.LinearSVC`, `linear_model.sparse.Lasso`, `linear_model.sparse.ElasticNet` 참고)
- 서로 다른 추정기를 조합하는 새로운 [`Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)") 객체.
- [특성 선택](../modules/feature_selection.md#feature-selection) 모듈의 재귀적 특성 제거 루틴.
- linear_model 모듈에 교차 검증이 가능한 여러 클래스 추가([`LassoCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoCV.html#sklearn.linear_model.LassoCV "(sklref에서)"), [`ElasticNetCV`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.ElasticNetCV.html#sklearn.linear_model.ElasticNetCV "(sklref에서)") 등).
- 새롭고 더 효율적인 LARS 알고리즘 구현. 이 알고리즘의 Lasso 변형도 구현했습니다. [`lars_path`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.lars_path.html#sklearn.linear_model.lars_path "(sklref에서)"), [`Lars`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Lars.html#sklearn.linear_model.Lars "(sklref에서)"), [`LassoLars`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LassoLars.html#sklearn.linear_model.LassoLars "(sklref에서)")를 참고하세요.
- 새로운 은닉 마르코프 모델 모듈(`hmm.GaussianHMM`, `hmm.MultinomialHMM`, `hmm.GMMHMM` 클래스 참고)
- 새로운 feature_extraction 모듈([클래스 참조](https://scikit-learn.org/stable/api/sklearn.feature_extraction.html#feature-extraction-ref "(sklref에서)") 참고)
- sklearn.fastica 모듈의 새로운 FastICA 알고리즘

### 문서

- 많은 모듈의 문서를 개선했으며, 이제 서술형 문서를 클래스 참조와 분리합니다. 예로 [SVM 모듈 문서](https://scikit-learn.org/stable/modules/svm.html) 및 전체 [클래스 참조](https://scikit-learn.org/stable/modules/classes.html) 페이지를 참고하세요.

### 수정 사항

- API 변경: 변수 이름을 PEP-8에 맞추고 더 의미 있는 이름을 부여했습니다.
- 공유 메모리 환경(멀티프로세싱)에서 실행되도록 svm 모듈을 수정했습니다.
- sphinx 문서에서 다시 latex(그리고 그에 따라 PDF)를 생성할 수 있습니다.

### 예제

- mlcomp 데이터셋 일부를 사용하는 새 예제: `sphx_glr_auto_examples_mlcomp_sparse_document_classification.py`(이후 제거됨)와 [Classification of text documents using sparse features](https://scikit-learn.org/stable/auto_examples/text/plot_document_classification_20newsgroups.html#sphx-glr-auto-examples-text-plot-document-classification-20newsgroups-py "(sklref에서)")
- 더 많은 예제. 예제의 전체 목록은 [여기](https://scikit-learn.org/stable/auto_examples/index.html)에서 볼 수 있습니다.

### 외부 의존성

- 이제 Joblib은 이 패키지의 의존성이지만, 패키지에 함께 포함되어 배포됩니다(sklearn.externals.joblib).

### 제거된 모듈

- ann(인공 신경망) 모듈이 배포판에서 제거되었습니다. 이런 종류의 알고리즘을 원하는 사용자는 pybrain을 살펴보세요.

### 기타

- 웹 페이지의 새로운 sphinx 테마.

### 저자

다음은 이 릴리스의 저자 목록이며, 앞에 커밋 수를 표시했습니다:

- 262 Fabian Pedregosa
- 240 Gael Varoquaux
- 149 Alexandre Gramfort
- 116 Olivier Grisel
- 40 Vincent Michel
- 38 Ron Weiss
- 23 Matthieu Perrot
- 10 Bertrand Thirion
- 7 Yaroslav Halchenko
- 9 VirgileFritsch
- 6 Edouard Duchesnay
- 4 Mathieu Blondel
- 1 Ariel Rokem
- 1 Matthieu Brucher

## 버전 0.4

**2010년 8월 26일**

### 변경 이력

이 릴리스의 주요 변경 사항은 다음과 같습니다:

- 좌표 하강법 알고리즘(Lasso, ElasticNet) 리팩터링과 속도 개선(약 100배 빨라짐).
- R의 GLMNET 패키지와의 일관성을 위한 좌표 하강법 리팩터링(및 버그 수정).
- 새로운 metrics 모듈.
- 새로운 GMM 모듈. 기여: Ron Weiss.
- LARS 알고리즘 구현(현재는 Lasso 변형 없음).
- feature_selection 모듈 재설계.
- 버전 관리 시스템을 GIT으로 이전.
- 쓸모없어진 attrselect 모듈 제거.
- 비공개 컴파일 확장의 이름 변경(밑줄 추가).
- 유지 관리되지 않는 레거시 코드 제거.
- 문서 개선(독스트링과 rst 모두).
- (선택적으로) MKL과 링크하도록 빌드 시스템 개선. 또한 시스템 전역 BLAS를 찾지 못한 경우를 위해 경량 BLAS 구현을 제공합니다.
- 많은 새 예제.
- 아주 많은 버그 수정 …

### 저자

이 릴리스의 커미터 목록은 다음과 같습니다(앞에 커밋 수를 표시함):

- 143 Fabian Pedregosa
- 35 Alexandre Gramfort
- 34 Olivier Grisel
- 11 Gael Varoquaux
- 5 Yaroslav Halchenko
- 2 Vincent Michel
- 1 Chris Filo Gorgolewski

## 더 이전 버전

더 이전 버전에는 다음 분들의 기여가 포함되었습니다: Fred Mailhot, David Cooke, David Huard, Dave Morrill, Ed Schofield, Travis Oliphant, Pearu Peterson.
