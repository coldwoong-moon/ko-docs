<!-- 원문: https://numpy.org/doc/stable/user/basics.dispatch.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 사용자 정의 배열 컨테이너 작성하기

numpy 버전 v1.16에서 도입된 Numpy의 디스패치 메커니즘은, numpy API와 호환되고 numpy 기능의 사용자 정의 구현을 제공하는 사용자 정의 N차원 배열 컨테이너를 작성할 때 권장되는 방식입니다. 적용 사례로는 여러 노드에 분산된 N차원 배열인 [dask](https://docs.dask.org/en/stable/) 배열과 GPU에 있는 N차원 배열인 [cupy](https://docs-cupy.chainer.org/en/stable/) 배열이 있습니다.

사용자 정의 배열 컨테이너 작성에 대한 종합적인 문서는 다음을 참고하세요.

- [NumPy와의 상호 운용성](basics.interoperability.md#basics-interoperability) - `__array_ufunc__`와 `__array_function__` 프로토콜을 다루는 주요 안내서
- [특수 어트리뷰트와 메서드](https://numpy.org/doc/2.5/reference/arrays.classes.html#special-attributes-and-methods "(numpyref에서)") - `__array__()` 메서드에 대한 문서와 이를 구현하는 예제는 `class.__array__()`를 참고하세요

Numpy는 `__array_ufunc__`와 `__array_function__` 프로토콜을 구현하는 사용자 정의 배열 컨테이너의 테스트를 돕는 몇 가지 유틸리티를 `numpy.testing.overrides` 네임스페이스에서 제공합니다.

Numpy 함수를 `__array_ufunc__`를 통해 재정의할 수 있는지 확인하려면 [`allows_array_ufunc_override`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.overrides.allows_array_ufunc_override.html#numpy.testing.overrides.allows_array_ufunc_override "(numpyref에서)")를 사용할 수 있습니다.

```python
>>> from numpy.testing.overrides import allows_array_ufunc_override
>>> allows_array_ufunc_override(np.add)
True
```

마찬가지로 [`allows_array_function_override`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.overrides.allows_array_function_override.html#numpy.testing.overrides.allows_array_function_override "(numpyref에서)")를 사용하면 함수를 `__array_function__`을 통해 재정의할 수 있는지 확인할 수 있습니다.

Numpy API에서 재정의할 수 있는 모든 함수의 목록도 얻을 수 있습니다. `__array_function__` 프로토콜을 지원하는 함수는 [`get_overridable_numpy_array_functions`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.overrides.get_overridable_numpy_array_functions.html#numpy.testing.overrides.get_overridable_numpy_array_functions "(numpyref에서)")로, `__array_ufunc__` 프로토콜을 지원하는 함수는 [`get_overridable_numpy_ufuncs`](https://numpy.org/doc/2.5/reference/generated/numpy.testing.overrides.get_overridable_numpy_ufuncs.html#numpy.testing.overrides.get_overridable_numpy_ufuncs "(numpyref에서)")로 얻습니다. 두 함수 모두 Numpy 공개 API에 있는 함수의 집합을 반환합니다. 사용자 정의 ufunc이나 Numpy에 의존하는 다른 라이브러리에 정의된 ufunc은 이 집합에 포함되지 않습니다.

더 완전하게 작성된 사용자 정의 배열 컨테이너의 예는 [dask 소스 코드](https://github.com/dask/dask)와 [cupy 소스 코드](https://github.com/cupy/cupy)를 참고하세요.

[NEP 18](https://numpy.org/neps/nep-0018-array-function-protocol.html)도 참고하세요.
