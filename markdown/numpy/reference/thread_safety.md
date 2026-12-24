<!-- 원문: https://numpy.org/doc/stable/reference/thread_safety.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 스레드 안전성

NumPy는 표준 라이브러리의 [`threading`](../../python/library/threading.md#module-threading "(in Python v3.15)") 모듈을 통해 멀티스레드 환경에서 사용하는 것을 지원합니다. 많은 NumPy 연산은 [GIL](../../python/glossary.md#term-GIL "(in Python v3.15)")을 해제하므로, Python의 많은 상황과 달리 Python에서 멀티스레드 병렬 처리를 활용해 병렬 성능을 높일 수 있습니다.

가장 쉽게 성능을 높일 수 있는 경우는 각 작업자 스레드가 자체 배열이나 배열 객체 집합을 소유하고 스레드 사이에 직접 공유하는 데이터가 없는 경우입니다. NumPy는 많은 저수준 연산에서 GIL을 해제하므로, 대부분의 시간을 저수준 코드에서 보내는 스레드들은 병렬로 실행됩니다.

스레드 사이에 NumPy 배열을 공유할 수도 있지만, 여러 스레드가 공유하는 배열을 변경할 때는 스레드 안전성 문제가 생기지 않도록 매우 주의해야 합니다. 두 스레드가 같은 배열을 동시에 읽고 쓰면, 아무리 잘해도 경쟁 상태로 인한 일관성 없는 결과가 나오며, 이 결과는 정확하기는커녕 재현조차 할 수 없습니다. 예를 들어 다른 스레드가 ufunc 연산을 계산하려고 배열을 읽고 있는 동안 그 배열의 크기를 조정하면 Python 인터프리터가 비정상 종료될 수도 있습니다.

앞으로 NumPy 배열을 사용하는 멀티스레드 알고리즘을 더 안전하게 작성할 수 있도록 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")에 잠금을 추가할 수도 있습니다. 하지만 지금은 스레드 사이에 공유하는 배열은 읽기 전용으로만 접근하거나, 변경과 멀티스레딩이 필요하면 자체 잠금을 추가하는 것을 권장합니다.

GIL을 해제하지 *않는* 연산은 [`threading`](../../python/library/threading.md#module-threading "(in Python v3.15)") 모듈을 사용해도 성능이 향상되지 않으며, 대신 [`multiprocessing`](../../python/library/multiprocessing.md#module-multiprocessing "(in Python v3.15)")이 더 적합할 수 있습니다. 특히 `dtype=np.object_`인 배열에 대한 연산은 GIL을 해제하지 않습니다.

## 컨텍스트 로컬 상태

NumPy는 ufunc에 대한 일부 상태를 컨텍스트 로컬로 유지합니다. 즉 멀티스레드 프로그램의 각 스레드나 asyncio 프로그램의 각 태스크는 [`numpy.errstate`](https://numpy.org/doc/2.5/reference/generated/numpy.errstate.html#numpy.errstate "(numpyref에서)")([부동소수점 오류 처리](routines.err.md) 참고)와 [텍스트 형식 지정 옵션](routines.io.md#text-formatting-options)에 대해 독립적인 자체 구성을 갖습니다.

컨텍스트 관리자에 진입해 컨텍스트 변수에 저장된 상태를 업데이트할 수 있습니다. 컨텍스트 관리자가 종료되는 즉시 상태는 컨텍스트 관리자에 진입하기 전의 값으로 재설정됩니다.

## 자유 스레드 Python

버전 2.1에 추가.

NumPy 2.1과 CPython 3.13부터 NumPy는 GIL이 비활성화된 python 런타임에 대한 실험적 지원도 제공합니다. 자유 스레드 Python의 설치와 사용, 그리고 NumPy에 의존하는 라이브러리에서 이를 지원하는 방법에 대한 자세한 내용은 <https://py-free-threading.github.io> 를 참고하세요.

자유 스레드 Python에는 Python 객체에 대한 접근을 직렬화하는 전역 인터프리터 잠금이 없으므로, 스레드가 공유 상태를 변경해 스레드 안전성 문제를 일으킬 가능성이 더 많습니다. 위에서 언급한 [`ndarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 객체의 잠금에 관한 제한에 더해, 이는 `dtype=np.object_`인 배열이 GIL로 보호되지 않아 자유 스레드 python이 아니면 발생할 수 없는 python 객체의 데이터 경쟁이 생긴다는 뜻이기도 합니다.

## C-API 스레딩 지원

NumPy와 상호 작용하는 C 확장을 작성하는 개발자를 위해, [C-API 배열 문서](c-api/array.md)의 여러 부분에서 멀티스레딩 고려 사항에 대한 자세한 정보를 제공합니다.

## 함께 보기

- [멀티스레드 생성](random/multithreading.md) - [`concurrent.futures`](../../python/library/concurrent.futures.md#module-concurrent.futures "(in Python v3.15)")를 사용해 멀티스레드 환경에서 NumPy의 난수 생성기를 사용하는 실용적인 예입니다.
