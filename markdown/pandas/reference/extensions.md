<!-- 원문: https://pandas.pydata.org/docs/reference/extensions.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 확장

이들은 주로 pandas 객체를 확장하려는 라이브러리 작성자를 위한 것입니다.

|  |  |
| --- | --- |
| [`api.extensions.register_extension_dtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.register_extension_dtype.html#pandas.api.extensions.register_extension_dtype "(pandasref에서)")(cls) | 클래스 데코레이터로 ExtensionType을 pandas에 등록합니다. |
| [`api.extensions.register_dataframe_accessor`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.register_dataframe_accessor.html#pandas.api.extensions.register_dataframe_accessor "(pandasref에서)")(name) | DataFrame 객체에 사용자 정의 접근자를 등록합니다. |
| [`api.extensions.register_series_accessor`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.register_series_accessor.html#pandas.api.extensions.register_series_accessor "(pandasref에서)")(name) | Series 객체에 사용자 정의 접근자를 등록합니다. |
| [`api.extensions.register_index_accessor`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.register_index_accessor.html#pandas.api.extensions.register_index_accessor "(pandasref에서)")(name) | Index 객체에 사용자 정의 접근자를 등록합니다. |

|  |  |
| --- | --- |
| [`api.extensions.ExtensionDtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionDtype.html#pandas.api.extensions.ExtensionDtype "(pandasref에서)")() | ExtensionArray와 짝을 이루는 사용자 정의 데이터 타입입니다. |
| [`api.extensions.ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")() | 사용자 정의 1차원 배열 타입을 위한 추상 기본 클래스입니다. |
| [`arrays.NumpyExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.NumpyExtensionArray.html#pandas.arrays.NumpyExtensionArray "(pandasref에서)")(values[, copy]) | NumPy 데이터를 위한 pandas ExtensionArray입니다. |

또한 객체가 올바르게 동작하도록 보장하기 위한 유틸리티 메서드도 몇 가지 있습니다.

|  |  |
| --- | --- |
| [`api.indexers.check_array_indexer`](https://pandas.pydata.org/docs/reference/api/pandas.api.indexers.check_array_indexer.html#pandas.api.indexers.check_array_indexer "(pandasref에서)")(array, indexer) | indexer가 array에 유효한 배열 인덱서인지 확인합니다. |

센티널 `pandas.api.extensions.no_default`는 일부 메서드에서 기본값으로 사용됩니다. 사용자가 기본값이 아닌 값을 제공했는지 확인하려면 `is` 비교를 사용하세요.
