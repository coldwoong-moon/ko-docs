<!-- 원문: https://numpy.org/doc/stable/reference/routines.other.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 기타 루틴

## 성능 튜닝

|  |  |
| --- | --- |
| [`setbufsize`](https://numpy.org/doc/2.5/reference/generated/numpy.setbufsize.html#numpy.setbufsize "(numpyref에서)")(size) | ufunc에서 사용하는 버퍼의 크기를 설정합니다. |
| [`getbufsize`](https://numpy.org/doc/2.5/reference/generated/numpy.getbufsize.html#numpy.getbufsize "(numpyref에서)")() | ufunc에서 사용하는 버퍼의 크기를 반환합니다. |

## 메모리 범위

|  |  |
| --- | --- |
| [`shares_memory`](https://numpy.org/doc/2.5/reference/generated/numpy.shares_memory.html#numpy.shares_memory "(numpyref에서)")(a, b, /[, max_work]) | 두 배열이 메모리를 공유하는지 판별합니다. |
| [`may_share_memory`](https://numpy.org/doc/2.5/reference/generated/numpy.may_share_memory.html#numpy.may_share_memory "(numpyref에서)")(a, b, /[, max_work]) | 두 배열이 메모리를 공유할 가능성이 있는지 판별합니다 |

## 유틸리티

|  |  |
| --- | --- |
| [`get_include`](https://numpy.org/doc/2.5/reference/generated/numpy.get_include.html#numpy.get_include "(numpyref에서)")() | NumPy *.h 헤더 파일이 있는 디렉터리를 반환합니다. |
| [`show_config`](https://numpy.org/doc/2.5/reference/generated/numpy.show_config.html#numpy.show_config "(numpyref에서)")([mode]) | NumPy를 빌드할 때 쓰였고 현재 사용 중인 라이브러리와 시스템 정보를 표시합니다 |
| [`show_runtime`](https://numpy.org/doc/2.5/reference/generated/numpy.show_runtime.html#numpy.show_runtime "(numpyref에서)")() | 사용 가능한 인트린식 지원과 사용 중인 BLAS/LAPACK 라이브러리를 포함하여 시스템의 여러 리소스에 대한 정보를 출력합니다 |
| [`broadcast_shapes`](https://numpy.org/doc/2.5/reference/generated/numpy.broadcast_shapes.html#numpy.broadcast_shapes "(numpyref에서)")(*args) | 입력 형상들을 하나의 형상으로 브로드캐스팅합니다. |

## NumPy 전용 도움말 함수

|  |  |
| --- | --- |
| [`info`](https://numpy.org/doc/2.5/reference/generated/numpy.info.html#numpy.info "(numpyref에서)")([object, maxwidth, output, toplevel]) | 배열, 함수, 클래스 또는 모듈에 대한 도움말 정보를 가져옵니다. |
