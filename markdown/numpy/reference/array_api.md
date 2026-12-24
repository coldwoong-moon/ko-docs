<!-- 원문: https://numpy.org/doc/stable/reference/array_api.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 배열 API 표준 호환성

NumPy 2.3.0의 메인 네임스페이스와 [`numpy.fft`](routines.fft.md#module-numpy.fft "numpy.fft"), [`numpy.linalg`](routines.linalg.md#module-numpy.linalg "numpy.linalg") 네임스페이스는 Python 배열 API 표준의 [2024.12 버전](https://data-apis.org/array-api/2024.12/index.html)과 호환됩니다.

NumPy는 표준의 향후 버전에 대한 지원도 구현하는 것을 목표로 합니다. 단, NumPy의 하위 호환성 정책에 비추어 그 향후 버전으로 업그레이드할 수 있다는 것을 전제로 합니다.

NumPy와 다른 배열 라이브러리 모두에서 동작하는 코드를 작성하려는 다운스트림 라이브러리와 최종 사용자를 위한 사용 지침은 배열 API 표준 자체의 문서와 SciPy 및 scikit-learn의 코드와 개발자용 문서를 참고하세요.

표준을 준수하는 코드를 이전 NumPy 버전(< 2.0)에서 사용하려면 [array-api-compat](https://github.com/data-apis/array-api-compat) 패키지가 유용할 수 있습니다. NumPy를 사용하는 코드가 NumPy 고유의 기능 없이 표준을 준수하는 기능만 사용하는지 테스트하려면 [array-api-strict](https://github.com/data-apis/array-api-strict) 패키지를 사용할 수 있습니다.

이력

NumPy 1.22.0은 별도의 `numpy.array_api` 서브모듈을 통해 배열 API 표준에 대한 지원을 처음으로 포함한 버전입니다. 이 모듈은 실험적인 것으로 표시되었고(임포트할 때 경고를 냈습니다), 메인 네임스페이스에 완전한 지원(2022.12 버전 [[1]](#id3))이 포함되면서 NumPy 2.0에서 제거되었습니다. NEP 47과 NEP 56에서 NumPy에 배열 API 표준을 구현하는 동기와 범위를 설명합니다.

## 진입점

NumPy는 탐색 용도로 사용할 수 있는 [진입점(entry point)](https://packaging.python.org/en/latest/specifications/entry-points/)을 설치합니다:

```python
>>> from importlib.metadata import entry_points
>>> entry_points(group='array_api', name='numpy')
[EntryPoint(name='numpy', value='numpy', group='array_api')]
```

`name='numpy'`를 생략하면 진입점을 설치한, 배열 API 표준과 호환되는 모든 구현의 진입점 목록이 반환됩니다.

각주

[[1](#id2)]

NEP 56에 문서화된 몇 가지 아주 사소한 예외가 있습니다. `sum`, `prod`, `trace`의 동작은 함수 시그니처와 마찬가지로 2023.12 버전을 따릅니다. 남아 있을 수 있는 유일한 알려진 비호환성은, 표준은 제자리 연산자에 대해 안전하지 않은 캐스팅을 금지하지만 NumPy는 이를 지원한다는 것입니다.

## 검사

NumPy는 [배열 API 검사 유틸리티](https://data-apis.org/array-api/latest/API_specification/inspection.html)를 구현합니다. 이 함수들은 검사 유틸리티가 들어 있는 네임스페이스를 반환하는 `__array_namespace_info__()` 함수를 통해 접근할 수 있습니다.

|  |  |
| --- | --- |
| [`__array_namespace_info__`](https://numpy.org/doc/2.5/reference/generated/numpy.__array_namespace_info__.html#numpy.__array_namespace_info__ "(numpyref에서)")() | NumPy의 배열 API 검사 네임스페이스를 가져옵니다. |
