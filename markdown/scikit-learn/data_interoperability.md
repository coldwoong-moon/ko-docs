<!-- 원문: https://scikit-learn.org/stable/data_interoperability.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 13. 데이터 상호운용성

Scikit-learn은 `fit(X, y)`, `fit(X)`, `fit_transform(X)`, `transform(X)`에서 사용하는 [X](glossary.md#term-X)와, `transform(X)`와 `fit_transform(X)`가 반환하는 [Xt](glossary.md#term-Xt)에 대해 네 종류의 데이터를 처리합니다.

- [유사 배열](glossary.md#term-array-like) 객체

  `fit(X)`와 `transform(X)`에서 유사 배열 `X`는 `numpy.asarray`를 호출해 numpy ndarray로 변환됩니다. `transform`과 `fit_transform`이 반환하는 `Xt`도 numpy ndarray이거나, 희소 행렬 또는 희소 배열입니다. 다음 항목을 참고하세요.
- [희소 행렬](glossary.md#term-sparse-matrix)과 희소 배열

  많은 추정기가 희소 `X`를 처리할 수 있지만, 일부는 처리할 수 없으며 오류가 발생합니다. 예를 들어 [`linear_model.LogisticRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html#sklearn.linear_model.LogisticRegression "(sklref에서)")은 희소 `X`에서 학습시킬 수 있지만 [`isotonic.IsotonicRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.isotonic.IsotonicRegression.html#sklearn.isotonic.IsotonicRegression "(sklref에서)")은 그럴 수 없습니다.

  일부 변환기는 `transform`과 `fit_transform`에서 희소 `Xt`를 반환합니다. 대부분의 경우 [`preprocessing.SplineTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.SplineTransformer.html#sklearn.preprocessing.SplineTransformer "(sklref에서)")에서처럼 `sparse_output` 매개변수로 이를 제어할 수 있습니다.

  희소 행렬을 반환할지 희소 배열을 반환할지 제어하려면 [`config_context`](https://scikit-learn.org/stable/modules/generated/sklearn.config_context.html#sklearn.config_context "(sklref에서)")나 [`set_config`](https://scikit-learn.org/stable/modules/generated/sklearn.set_config.html#sklearn.set_config "(sklref에서)")의 `sparse_interface`를 사용하세요. 이는 희소 어트리뷰트가 희소 행렬인지 희소 배열인지도 제어합니다.
- 표 형식 데이터: pandas와 polars 데이터프레임

  [set_output API를 사용한 변환기의 Pandas/Polars 출력](modules/df_output_transform.md#df-output-transform)을 참고하세요.
- 배열 API 호환 배열

  매우 중요한 점으로, 여기에는 GPU의 배열이 포함됩니다. [배열 API 지원(실험적)](modules/array_api.md#array-api)을 참고하세요.

- [13.1. `set_output` API를 사용한 변환기의 Pandas/Polars 출력](modules/df_output_transform.md)
  - [13.1.1. 특성 이름 전파](modules/df_output_transform.md#propagation-of-feature-names)
  - [13.1.2. `set_output` API 소개](modules/df_output_transform.md#introducing-the-set-output-api)
- [13.2. 배열 API 지원(실험적)](modules/array_api.md)
  - [13.2.1. 지원하는 배열 라이브러리](modules/array_api.md#supported-array-libraries)
  - [13.2.2. 배열 API 지원 활성화하기](modules/array_api.md#enabling-array-api-support)
  - [13.2.3. 사용 예](modules/array_api.md#example-usage)
  - [13.2.4. 배열 API 호환 입력 지원](modules/array_api.md#support-for-array-api-compatible-inputs)
  - [13.2.5. 입력 및 출력 배열 타입 처리](modules/array_api.md#input-and-output-array-type-handling)
  - [13.2.6. 공통 추정기 검사(개발자용)](modules/array_api.md#common-estimator-checks-for-developers)
  - [13.2.7. 참고](modules/array_api.md#notes)
