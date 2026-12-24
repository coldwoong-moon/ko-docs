<!-- 원문: https://scikit-learn.org/stable/index.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# scikit-learn

*Python으로 하는 머신러닝*

[시작하기](getting_started.md) | [1.10 릴리스 하이라이트](https://scikit-learn.org/stable/auto_examples/release_highlights/plot_release_highlights_1_10_0.html)

- 예측 데이터 분석을 위한 간단하고 효율적인 도구
- 누구나 이용할 수 있고 다양한 맥락에서 재사용 가능
- NumPy, SciPy, matplotlib 기반
- 오픈 소스이며 상업적 사용 가능 - BSD 라이선스

## 분류

객체가 어떤 범주에 속하는지 식별합니다.

**응용 분야:** 스팸 탐지, 이미지 인식.

**알고리즘:** [그레이디언트 부스팅](https://scikit-learn.org/stable/modules/ensemble.html.html#histogram-based-gradient-boosting), [최근접 이웃](https://scikit-learn.org/stable/modules/neighbors.html.html#classification), [랜덤 포레스트](https://scikit-learn.org/stable/modules/ensemble.html.html#forest), [로지스틱 회귀](https://scikit-learn.org/stable/modules/linear_model.html.html#logistic-regression), [더 보기…](supervised_learning.md)

[![분류기 비교](../../scikit-learn/_images/sphx_glr_plot_classifier_comparison_001.png.webp)](https://scikit-learn.org/stable/auto_examples/classification/plot_classifier_comparison.html)

[예제](https://scikit-learn.org/stable/auto_examples/classification/index.html)

## 회귀

객체와 연관된 연속값 속성을 예측합니다.

**응용 분야:** 약물 반응, 주가.

**알고리즘:** [그레이디언트 부스팅](https://scikit-learn.org/stable/modules/ensemble.html.html#histogram-based-gradient-boosting), [최근접 이웃](https://scikit-learn.org/stable/modules/neighbors.html.html#regression), [랜덤 포레스트](https://scikit-learn.org/stable/modules/ensemble.html.html#forest), [릿지](https://scikit-learn.org/stable/modules/linear_model.html.html#ridge-regression-and-classification), [더 보기…](supervised_learning.md)

[그림은 원문에서 보기](https://scikit-learn.org/stable/auto_examples/ensemble/plot_hgbt_regression.html)

[예제](https://scikit-learn.org/stable/auto_examples/index.html)

## 군집화

비슷한 객체를 자동으로 집합으로 묶습니다.

**응용 분야:** 고객 세분화, 실험 결과 그룹화.

**알고리즘:** [k-평균](https://scikit-learn.org/stable/modules/clustering.html.html#k-means), [HDBSCAN](https://scikit-learn.org/stable/modules/clustering.html.html#hdbscan), [계층적 군집화](https://scikit-learn.org/stable/modules/clustering.html.html#hierarchical-clustering), [더 보기…](modules/clustering.md)

[![손글씨 숫자 데이터에 대한 K-평균 군집화 데모](../../scikit-learn/_images/sphx_glr_plot_kmeans_digits_thumb.png.webp)](https://scikit-learn.org/stable/auto_examples/cluster/plot_kmeans_digits.html)

[예제](https://scikit-learn.org/stable/auto_examples/cluster/index.html)

## 차원 축소

고려할 확률 변수의 수를 줄입니다.

**응용 분야:** 시각화, 효율성 향상.

**알고리즘:** [PCA](https://scikit-learn.org/stable/modules/decomposition.html.html#pca), [특성 선택](https://scikit-learn.org/stable/modules/feature_selection.html.html#feature-selection), [비음수 행렬 분해](https://scikit-learn.org/stable/modules/decomposition.html.html#nmf), [더 보기…](modules/decomposition.md)

[![Iris 데이터셋을 사용한 PCA 예제](../../scikit-learn/_images/sphx_glr_plot_pca_iris_thumb.png.webp)](https://scikit-learn.org/stable/auto_examples/decomposition/plot_pca_iris.html)

[예제](https://scikit-learn.org/stable/auto_examples/decomposition/index.html)

## 모델 선택

매개변수와 모델을 비교하고 검증하고 선택합니다.

**응용 분야:** 매개변수 조정을 통한 정확도 향상.

**알고리즘:** [그리드 탐색](https://scikit-learn.org/stable/modules/grid_search.html.html), [교차 검증](https://scikit-learn.org/stable/modules/cross_validation.html.html), [지표](https://scikit-learn.org/stable/modules/model_evaluation.html.html), [더 보기…](model_selection.md)

[![cross_val_score와 GridSearchCV에서의 다중 지표 평가 시연](../../scikit-learn/_images/sphx_glr_plot_multi_metric_evaluation_thumb.png.webp)](https://scikit-learn.org/stable/auto_examples/model_selection/plot_multi_metric_evaluation.html)

[예제](https://scikit-learn.org/stable/auto_examples/model_selection/index.html)

## 전처리

특성 추출과 정규화.

**응용 분야:** 텍스트 같은 입력 데이터를 머신러닝 알고리즘에 사용할 수 있도록 변환.

**알고리즘:** [전처리](https://scikit-learn.org/stable/modules/preprocessing.html.html), [특성 추출](https://scikit-learn.org/stable/modules/feature_extraction.html.html), [더 보기…](modules/preprocessing.md)

[![KBinsDiscretizer의 여러 전략 시연](../../scikit-learn/_images/sphx_glr_plot_discretization_strategies_thumb.png.webp)](https://scikit-learn.org/stable/auto_examples/preprocessing/plot_discretization_strategies.html)

[예제](https://scikit-learn.org/stable/auto_examples/preprocessing/index.html)

scikit-learn은 오픈 소스 머신러닝에 헌신하는 조직과 개인의 지원으로 만들어집니다.

[![Probabl](../../scikit-learn/_images/probabl.svg)](https://probabl.ai/lp/scikit-learn)

scikit-learn을 만든 이들이 세운 표 형식 데이터 AI 회사

![Inria](../../scikit-learn/_images/inria-small.png) ![Intel](../../scikit-learn/_images/intel-small.png) ![Chan Zuckerberg Initiative](../../scikit-learn/_images/czi-small.png.webp) ![Wellcome Trust](../../scikit-learn/_images/wellcome-trust-small.png) ![NVIDIA](../../scikit-learn/_images/nvidia-small.png) ![NASA](../../scikit-learn/_images/nasa-small.png) ![Quansight Labs](../../scikit-learn/_images/quansight-labs-small.png) ![Chanel](../../scikit-learn/_images/chanel-small.png) ![BNP Paribas Group](../../scikit-learn/_images/bnp-paribas-small.png) ![Michelin](../../scikit-learn/_images/michelin-small.png)

[scikit-learn의 재정 지원에 대해 더 알아보기](https://scikit-learn.org/stable/institutional_support.html.html#funding)

## 소식

- **개발 중:** [scikit-learn 1.10 (변경 이력)](https://scikit-learn.org/dev/whats_new/v1.10.html#version-1-10-0).
- **2026년 9월.** scikit-learn 1.9.1을 내려받을 수 있습니다([변경 이력](https://scikit-learn.org/stable/whats_new/v1.9.html#version-1-9-1)).
- **2026년 6월.** scikit-learn 1.9.0을 내려받을 수 있습니다([변경 이력](https://scikit-learn.org/stable/whats_new/v1.9.html#version-1-9-0)).
- **2025년 12월.** scikit-learn 1.8.0을 내려받을 수 있습니다([변경 이력](https://scikit-learn.org/stable/whats_new/v1.8.html#version-1-8-0)).
- **2025년 9월.** scikit-learn 1.7.2를 내려받을 수 있습니다([변경 이력](https://scikit-learn.org/stable/whats_new/v1.7.html#version-1-7-2)).
- **2025년 7월.** scikit-learn 1.7.1을 내려받을 수 있습니다([변경 이력](https://scikit-learn.org/stable/whats_new/v1.7.html#version-1-7-1)).
- **2025년 6월.** scikit-learn 1.7.0을 내려받을 수 있습니다([변경 이력](https://scikit-learn.org/stable/whats_new/v1.7.html#version-1-7-0)).
- **모든 릴리스:** [새로운 기능(변경 이력)](https://scikit-learn.org/dev/whats_new.html).

## 커뮤니티

- **소개:** [사람들](https://scikit-learn.org/stable/about.html.html#the-people-behind-scikit-learn)과 [기여하기](https://scikit-learn.org/dev/developers/contributing.html)를 참고하세요
- **더 많은 머신러닝:** [관련 프로젝트](https://scikit-learn.org/stable/related_projects.html.html) 찾아보기
- **질문이 있나요?** [FAQ](https://scikit-learn.org/stable/faq.html.html), [지원](https://scikit-learn.org/stable/support.html.html), [토론](https://github.com/scikit-learn/scikit-learn/discussions), [Stack Overflow](https://stackoverflow.com/questions/tagged/scikit-learn)를 참고하세요
- [메일링 리스트](https://mail.python.org/mailman/listinfo/scikit-learn) **구독하기**
- **블로그:** [blog.scikit-learn.org](https://blog.scikit-learn.org)
- **로고와 브랜딩:** [로고와 브랜딩](https://github.com/scikit-learn/scikit-learn/tree/main/doc/logos)
- **일정:** [일정](https://blog.scikit-learn.org/calendar/)
- **생태계:** [scikit-learn central](https://scikit-learn-central.probabl.ai)
- **LinkedIn:** [linkedin/scikit-learn](https://www.linkedin.com/company/scikit-learn)
- **Bluesky:** [bluesky/scikit-learn.org](https://bsky.app/profile/scikit-learn.org)
- **Mastodon:** [@sklearn](https://mastodon.social/@sklearn@fosstodon.org)
- **YouTube:** [youtube.com/scikit-learn](https://www.youtube.com/channel/UCJosFjYm0ZYVUARxuOZqnnw/playlists)
- **Facebook:** [@scikitlearnofficial](https://www.facebook.com/scikitlearnofficial/)
- **Instagram:** [@scikitlearnofficial](https://www.instagram.com/scikitlearnofficial/)
- **TikTok:** [@scikit.learn](https://www.tiktok.com/@scikit.learn)
- **Discord:** [@scikit-learn](https://discord.gg/h9qyrK8Jc8)
- 모든 채널에서의 소통은 [행동 강령](https://github.com/scikit-learn/scikit-learn/blob/main/CODE_OF_CONDUCT.md)을 존중해야 합니다.

[기부로 도와주세요!](https://numfocus.org/donate-to-scikit-learn) | [인용해 주세요!](https://scikit-learn.org/stable/about.html.html#citing-scikit-learn)

## 누가 scikit-learn을 사용하나요?

![inria](../../scikit-learn/_images/inria.png.webp)

*“우리는 최첨단 기초 연구를 지원하기 위해 scikit-learn을 사용합니다 […]”*

![spotify](../../scikit-learn/_images/spotify.png.webp)

*“지금까지 본 ML 패키지 가운데 가장 잘 설계된 것 같습니다.”*

change-logo

*“scikit-learn의 사용 편의성, 성능, 구현된 알고리즘의 전반적인 다양성은 매우 귀중한 것으로 입증되었습니다 […]”*

![telecomparistech](../../scikit-learn/_images/telecomparistech.jpg)

*“scikit-learn의 큰 장점은 빠른 학습 곡선입니다 […]”*

![aweber](../../scikit-learn/_images/aweber.png.webp)

*“다른 방법으로는 해낼 수 없었을 AWesome한 일을 할 수 있게 해 줍니다.”*

![yhat](../../scikit-learn/_images/yhat.png)

*“scikit-learn은 누구나 Python으로 고급 분석을 할 수 있게 해 줍니다.”*

[더 많은 추천 글…](https://scikit-learn.org/stable/testimonials/testimonials.html)
