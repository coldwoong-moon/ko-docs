<!-- 원문: https://scikit-learn.org/stable/modules/unsupervised_reduction.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 8.5. 비지도 차원 축소

특성의 수가 많으면 지도 단계 전에 비지도 단계로 특성을 줄이는 것이 유용할 수 있습니다. 많은 [비지도 학습](../unsupervised_learning.md#unsupervised-learning) 방법은 차원 수를 줄이는 데 사용할 수 있는 `transform` 메서드를 구현합니다. 아래에서는 매우 많이 사용되는 이 패턴의 구체적인 예 두 가지를 다룹니다.

**파이프라인으로 연결하기**

비지도 데이터 축소와 지도 추정기를 한 단계로 연결할 수 있습니다. [Pipeline: 추정기 연결하기](compose.md#pipeline)를 참고하세요.

## 8.5.1. PCA: 주성분 분석

[`decomposition.PCA`](https://scikit-learn.org/stable/modules/generated/sklearn.decomposition.PCA.html#sklearn.decomposition.PCA "(sklref에서)")는 원래 특성의 분산을 잘 포착하는 특성의 조합을 찾습니다. [신호를 성분으로 분해하기(행렬 분해 문제)](decomposition.md#decompositions)를 참고하세요.

예제

- [Faces recognition example using eigenfaces and kernel approximation](https://scikit-learn.org/stable/auto_examples/applications/plot_face_recognition.html#sphx-glr-auto-examples-applications-plot-face-recognition-py "(sklref에서)")

## 8.5.2. 무작위 투영

[`random_projection`](https://scikit-learn.org/stable/api/sklearn.random_projection.html#module-sklearn.random_projection "(sklref에서)") 모듈은 무작위 투영으로 데이터를 축소하는 여러 도구를 제공합니다. 문서의 관련 절 [무작위 투영](random_projection.md#random-projection)을 참고하세요.

예제

- [The Johnson-Lindenstrauss bound for embedding with random projections](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_johnson_lindenstrauss_bound.html#sphx-glr-auto-examples-miscellaneous-plot-johnson-lindenstrauss-bound-py "(sklref에서)")

## 8.5.3. 특성 응집

[`cluster.FeatureAgglomeration`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.FeatureAgglomeration.html#sklearn.cluster.FeatureAgglomeration "(sklref에서)")은 [계층적 군집화](clustering.md#hierarchical-clustering)를 적용해 비슷하게 동작하는 특성을 함께 묶습니다.

예제

- [Feature agglomeration vs. univariate selection](https://scikit-learn.org/stable/auto_examples/cluster/plot_feature_agglomeration_vs_univariate_selection.html#sphx-glr-auto-examples-cluster-plot-feature-agglomeration-vs-univariate-selection-py "(sklref에서)")
- [Feature agglomeration](https://scikit-learn.org/stable/auto_examples/cluster/plot_digits_agglomeration.html#sphx-glr-auto-examples-cluster-plot-digits-agglomeration-py "(sklref에서)")

**특성 스케일링**

특성의 스케일이나 통계적 성질이 매우 다르면 [`cluster.FeatureAgglomeration`](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.FeatureAgglomeration.html#sklearn.cluster.FeatureAgglomeration "(sklref에서)")이 관련 특성 사이의 연결을 포착하지 못할 수 있다는 점에 유의하세요. 이런 설정에서는 [`preprocessing.StandardScaler`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.StandardScaler.html#sklearn.preprocessing.StandardScaler "(sklref에서)")를 사용하는 것이 유용할 수 있습니다.
