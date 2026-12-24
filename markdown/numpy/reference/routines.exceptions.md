<!-- 원문: https://numpy.org/doc/stable/reference/routines.exceptions.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 예외와 경고

NumPy가 사용하는 일반적인 예외입니다. 선형대수 오류처럼 일부 예외는 특정 모듈에만 해당할 수 있습니다.

버전 NumPy에 추가: 1.25

exceptions 모듈은 NumPy 1.25에 새로 추가되었습니다.

## 경고

|  |  |
| --- | --- |
| [`ComplexWarning`](https://numpy.org/doc/2.5/reference/generated/numpy.exceptions.ComplexWarning.html) | 복소수 dtype을 실수 dtype으로 캐스팅할 때 발생하는 경고입니다. |
| [`VisibleDeprecationWarning`](https://numpy.org/doc/2.5/reference/generated/numpy.exceptions.VisibleDeprecationWarning.html) | 눈에 보이는(visible) 사용 중단 경고입니다. |
| [`RankWarning`](https://numpy.org/doc/2.5/reference/generated/numpy.exceptions.RankWarning.html) | 행렬 랭크 경고입니다. |

## 예외

|  |  |
| --- | --- |
| [`AxisError`](https://numpy.org/doc/2.5/reference/generated/numpy.exceptions.AxisError.html)(axis[, ndim, msg_prefix]) | 제공된 축이 유효하지 않았습니다. |
| [`DTypePromotionError`](https://numpy.org/doc/2.5/reference/generated/numpy.exceptions.DTypePromotionError.html) | 여러 DType을 공통 DType으로 변환할 수 없었습니다. |
| [`TooHardError`](https://numpy.org/doc/2.5/reference/generated/numpy.exceptions.TooHardError.html) | `max_work`를 초과했습니다. |
