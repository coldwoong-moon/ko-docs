<!-- 원문: https://scikit-learn.org/stable/modules/df_output_transform.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 13.1. `set_output` API를 사용한 변환기의 Pandas/Polars 출력

사용자 안내서의 이 부분에서는 scikit-learn이 표 형식 데이터를 지원하는 방법을 설명합니다.

## 13.1.1. 특성 이름 전파

기본적으로 scikit-learn [변환기](../glossary.md#term-transformers)(`transform` 메서드가 있는 추정기)는 numpy 배열(때로는 희소 배열)을 반환합니다. numpy 배열은 축/차원의 인덱스에 이름을 제공하지 않으므로, 버전 1.0 이전에는 [`pipeline.Pipeline`](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html#sklearn.pipeline.Pipeline "(sklref에서)")이 특성 이름을 전파하는 방법을 알지 못했습니다.

- 단일 단계 추정기는 들어오는 특성 이름을 처리하는 방법을 알지 못했습니다.
- 파이프라인은 단계에서 단계로 특성 이름을 전달하는 방법을 알지 못했습니다.

실제로 많은 용도는 열/특성 이름이 있는 [pandas 데이터프레임](https://pandas.pydata.org/docs/user_guide/dsintro.html#dataframe)이나 [polars 데이터프레임](https://docs.pola.rs/api/python/stable/reference/dataframe/index.html) 같은 표 형식 데이터로 시작합니다.

이 중요한 용도를 지원하기 위한 첫 번째 단계는 [버전 0.20](https://scikit-learn.org/stable/whats_new/v0.20.html#changes-0-20 "(sklref에서)")에서 [`compose.ColumnTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.compose.ColumnTransformer.html#sklearn.compose.ColumnTransformer "(sklref에서)")를 추가한 것입니다. 이는 서로 다른 특성에 서로 다른 추정기를 적용하는 관문 역할을 합니다. 가장 주목할 점은 들어오는 특성 이름을 이해한다는 것입니다.

그 후 [SLEP007: Feature names, their generation and the API](https://scikit-learn-enhancement-proposals.readthedocs.io/en/latest/slep007/proposal.html)로 제대로 해결되었고 [버전 1.1](https://scikit-learn.org/stable/whats_new/v1.1.html#release-notes-1-1)에서 완전히 구현되었습니다. [릴리스 하이라이트 1.0](https://scikit-learn.org/stable/auto_examples/release_highlights/plot_release_highlights_1_0_0.html#feature-names-in-release-highlights-1-0-0 "(sklref에서)")과 [릴리스 하이라이트 1.1](https://scikit-learn.org/stable/auto_examples/release_highlights/plot_release_highlights_1_1_0.html#get-feature-names-out-release-highlights-1-1-0 "(sklref에서)")을 참고하세요. [fit](../glossary.md#term-fit) 중에 추정기에 데이터프레임을 전달하면 추정기는 특성 이름이 들어 있는 `feature_names_in_` 어트리뷰트를 설정합니다. 추정기는 pandas 데이터프레임뿐 아니라 [Python 데이터프레임 교환 프로토콜](https://data-apis.org/dataframe-protocol/latest/index.html) `__dataframe__`을 사용하는 데이터프레임도 이해합니다. 또한 학습된 추정기에는 `get_feature_names_out` 메서드가 있습니다. 변환기의 `get_feature_names_out`은 짐작한 대로 `transform`이 반환하는 것의 특성 이름을 반환합니다.

## 13.1.2. `set_output` API 소개

“데이터프레임을 넣으면 데이터프레임이 나오는” 방식으로 데이터프레임을 지원하기 위한 또 다른 주요 단계는 [SLEP018](https://scikit-learn-enhancement-proposals.readthedocs.io/en/latest/slep018/proposal.html)로, pandas 데이터프레임에 대해서는 [버전 1.2](https://scikit-learn.org/stable/whats_new/v1.2.html#release-notes-1-2)에서, polars 데이터프레임에 대해서는 [버전 1.4](https://scikit-learn.org/stable/whats_new/v1.4.html#release-notes-1-4)에서 구현되었습니다. 이는 변환기가 pandas 또는 polars DataFrame을 출력하도록 설정하는 `set_output` API를 도입했습니다. 변환기의 출력은 `set_output` 메서드를 호출해 추정기별로 설정하거나, `set_config(transform_output="pandas")`를 설정해 전역으로 설정할 수 있습니다. 같은 동작을 polars DataFrame으로 원하면 `"pandas"` 대신 `"polars"`로 설정하세요.

사용법은 기본적으로 다음과 같습니다:

```python
>>> import numpy as np
>>> import pandas as pd
>>> from sklearn.compose import ColumnTransformer
>>> from sklearn.pipeline import make_pipeline
>>> from sklearn.preprocessing import OneHotEncoder
>>> from sklearn.linear_model import LinearRegression

>>> X = pd.DataFrame(
...     {"animals": ["cat", "cat", "dog", "dog"], "numeric": np.linspace(-1, 1, 4)}
... )
>>> y = np.array([-1.5, 0, 0.1, 1.0])
>>> ct = ColumnTransformer(
...     [("categorical", OneHotEncoder(sparse_output=False), ["animals"])],
...     remainder="passthrough",
... )
>>> model = make_pipeline(ct, LinearRegression()).fit(X, y)
>>> model.feature_names_in_
array(['animals', 'numeric'], dtype=object)
>>> model[0].get_feature_names_out()
array(['categorical__animals_cat', 'categorical__animals_dog',
   'remainder__numeric'], dtype=object)
>>> model[0].transform(X)
array([[ 1.        ,  0.        , -1.        ],
       [ 1.        ,  0.        , -0.33333333],
       [ 0.        ,  1.        ,  0.33333333],
       [ 0.        ,  1.        ,  1.        ]])
```

이제 같은 작업을 하되 pandas를 출력으로 설정합니다:

```python
>>> from sklearn import set_config
>>> set_config(transform_output="pandas")
>>> model[0].transform(X)
       c...
```

|  | categorical__animals_cat | categorical__animals_dog | remainder__numeric |
| --- | --- | --- | --- |
| 0 | 1.0 | 0.0 | -1.000000 |
| 1 | 1.0 | 0.0 | -0.333333 |
| 2 | 0.0 | 1.0 | 0.333333 |
| 3 | 0.0 | 1.0 | 1.000000 |

기본값으로 돌아가려면 다음을 실행하면 됩니다:

```python
>>> set_config(transform_output="default")
```

더 자세한 예는 [Introducing the set_output API](https://scikit-learn.org/stable/auto_examples/miscellaneous/plot_set_output.html#sphx-glr-auto-examples-miscellaneous-plot-set-output-py "(sklref에서)")에서 찾을 수 있습니다.
