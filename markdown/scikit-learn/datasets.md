<!-- 원문: https://scikit-learn.org/stable/datasets.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 9. 데이터셋 불러오기 유틸리티

`sklearn.datasets` 패키지는 몇 가지 작은 토이 데이터셋을 포함하고 있으며, 머신러닝 커뮤니티에서 ‘실제 세계’에서 온 데이터로 알고리즘을 벤치마크하는 데 흔히 사용하는 더 큰 데이터셋을 가져오는 도우미를 제공합니다.

데이터의 통계적 성질(보통 특성의 상관관계와 유용한 정보의 정도)을 제어하면서 데이터셋 규모(`n_samples`와 `n_features`)의 영향을 평가하기 위해 합성 데이터를 생성할 수도 있습니다.

**일반 데이터셋 API.** 원하는 데이터셋의 유형에 따라 데이터셋을 얻는 데 사용할 수 있는 세 가지 주요 데이터셋 인터페이스가 있습니다.

**데이터셋 로더.** [토이 데이터셋](datasets/toy_dataset.md#toy-datasets) 절에서 설명하는 작은 표준 데이터셋을 불러오는 데 사용할 수 있습니다.

**데이터셋 페처.** [실제 데이터셋](datasets/real_world.md#real-world-datasets) 절에서 설명하는 더 큰 데이터셋을 다운로드하고 불러오는 데 사용할 수 있습니다.

로더 함수와 페처 함수는 모두 항목이 두 개 이상 들어 있는 [`Bunch`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.Bunch.html#sklearn.utils.Bunch "(sklref에서)") 객체를 반환합니다. 하나는 키가 `data`이고 형상이 `n_samples` * `n_features`인 배열이고(20newsgroups 제외), 다른 하나는 키가 `target`이고 타깃값이 들어 있는, 길이가 `n_samples`인 numpy 배열입니다.

Bunch 객체는 키를 어트리뷰트로 제공하는 딕셔너리입니다. Bunch 객체에 관한 자세한 내용은 [`Bunch`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.Bunch.html#sklearn.utils.Bunch "(sklref에서)")를 참고하세요.

이 함수들 거의 모두에서 `return_X_y` 매개변수를 `True`로 설정하면, 출력을 데이터와 타깃만 들어 있는 튜플로 제한할 수도 있습니다.

데이터셋의 `DESCR` 어트리뷰트에는 전체 설명이 들어 있으며, 일부에는 `feature_names`와 `target_names`도 있습니다. 자세한 내용은 아래의 데이터셋 설명을 참고하세요.

**데이터셋 생성 함수.** [생성된 데이터셋](datasets/sample_generators.md#sample-generators) 절에서 설명하는 제어된 합성 데이터셋을 생성하는 데 사용할 수 있습니다.

이 함수들은 `n_samples` * `n_features` numpy 배열 `X`와, 타깃 `y`가 들어 있는 길이 `n_samples`의 배열로 이루어진 튜플 `(X, y)`를 반환합니다.

또한 [다른 데이터셋 불러오기](datasets/loading_other_datasets.md#loading-other-datasets) 절에서 설명하는, 다른 형식이나 다른 위치의 데이터셋을 불러오는 여러 가지 도구도 있습니다.

- [9.1. 토이 데이터셋](datasets/toy_dataset.md)
  - [9.1.1. 붓꽃 데이터셋](datasets/toy_dataset.md#iris-plants-dataset)
  - [9.1.2. 당뇨병 데이터셋](datasets/toy_dataset.md#diabetes-dataset)
  - [9.1.3. 손글씨 숫자의 광학 인식 데이터셋](datasets/toy_dataset.md#optical-recognition-of-handwritten-digits-dataset)
  - [9.1.4. Linnerrud 데이터셋](datasets/toy_dataset.md#linnerrud-dataset)
  - [9.1.5. 와인 인식 데이터셋](datasets/toy_dataset.md#wine-recognition-dataset)
  - [9.1.6. 위스콘신 유방암(진단) 데이터셋](datasets/toy_dataset.md#breast-cancer-wisconsin-diagnostic-dataset)
- [9.2. 실제 데이터셋](datasets/real_world.md)
  - [9.2.1. Olivetti faces 데이터셋](datasets/real_world.md#the-olivetti-faces-dataset)
  - [9.2.2. 20 newsgroups 텍스트 데이터셋](datasets/real_world.md#the-20-newsgroups-text-dataset)
  - [9.2.3. Labeled Faces in the Wild 얼굴 인식 데이터셋](datasets/real_world.md#the-labeled-faces-in-the-wild-face-recognition-dataset)
  - [9.2.4. 산림 피복 유형](datasets/real_world.md#forest-covertypes)
  - [9.2.5. RCV1 데이터셋](datasets/real_world.md#rcv1-dataset)
  - [9.2.6. Kddcup 99 데이터셋](datasets/real_world.md#kddcup-99-dataset)
  - [9.2.7. 캘리포니아 주택 데이터셋](datasets/real_world.md#california-housing-dataset)
  - [9.2.8. 종 분포 데이터셋](datasets/real_world.md#species-distribution-dataset)
- [9.3. 생성된 데이터셋](datasets/sample_generators.md)
  - [9.3.1. 분류와 군집화를 위한 생성기](datasets/sample_generators.md#generators-for-classification-and-clustering)
  - [9.3.2. 회귀를 위한 생성기](datasets/sample_generators.md#generators-for-regression)
  - [9.3.3. 매니폴드 학습을 위한 생성기](datasets/sample_generators.md#generators-for-manifold-learning)
  - [9.3.4. 분해를 위한 생성기](datasets/sample_generators.md#generators-for-decomposition)
- [9.4. 다른 데이터셋 불러오기](datasets/loading_other_datasets.md)
  - [9.4.1. 샘플 이미지](datasets/loading_other_datasets.md#sample-images)
  - [9.4.2. svmlight/libsvm 형식의 데이터셋](datasets/loading_other_datasets.md#datasets-in-svmlight-libsvm-format)
  - [9.4.3. openml.org 저장소에서 데이터셋 다운로드하기](datasets/loading_other_datasets.md#downloading-datasets-from-the-openml-org-repository)
  - [9.4.4. 외부 데이터셋에서 불러오기](datasets/loading_other_datasets.md#loading-from-external-datasets)
