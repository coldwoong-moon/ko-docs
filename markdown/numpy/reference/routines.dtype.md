<!-- 원문: https://numpy.org/doc/stable/reference/routines.dtype.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 데이터 타입 루틴

|  |  |
| --- | --- |
| [`can_cast`](https://numpy.org/doc/2.5/reference/generated/numpy.can_cast.html#numpy.can_cast "(numpyref에서)")(from_, to[, casting]) | 캐스팅 규칙에 따라 데이터 타입 간 캐스팅이 가능하면 True를 반환합니다. |
| [`promote_types`](https://numpy.org/doc/2.5/reference/generated/numpy.promote_types.html#numpy.promote_types "(numpyref에서)")(type1, type2, /) | `type1`과 `type2`를 모두 안전하게 캐스팅할 수 있는, 크기가 가장 작고 스칼라 종류가 가장 작은 데이터 타입을 반환합니다. |
| [`min_scalar_type`](https://numpy.org/doc/2.5/reference/generated/numpy.min_scalar_type.html#numpy.min_scalar_type "(numpyref에서)")(a, /) | 스칼라 `a`에 대해, 그 값을 담을 수 있는 크기가 가장 작고 스칼라 종류가 가장 작은 데이터 타입을 반환합니다. |
| [`result_type`](https://numpy.org/doc/2.5/reference/generated/numpy.result_type.html#numpy.result_type "(numpyref에서)")(*arrays_and_dtypes) | NumPy [타입 승격](arrays.promotion.md#arrays-promotion) 규칙을 인수에 적용한 결과 타입을 반환합니다. |
| [`common_type`](https://numpy.org/doc/2.5/reference/generated/numpy.common_type.html#numpy.common_type "(numpyref에서)")(*arrays) | 입력 배열에 공통인 스칼라 타입을 반환합니다. |

## 데이터 타입 생성

|  |  |
| --- | --- |
| [`dtype`](https://numpy.org/doc/2.5/reference/generated/numpy.dtype.html#numpy.dtype "(numpyref에서)")(dtype[, align, copy]) |  |
| [`rec.format_parser`](https://numpy.org/doc/2.5/reference/generated/numpy.rec.format_parser.html#numpy.rec.format_parser "(numpyref에서)")(formats, names, titles[, ...]) | 형식, 이름, 제목 기술을 dtype으로 변환하는 클래스입니다. |

## 데이터 타입 정보

|  |  |
| --- | --- |
| [`finfo`](https://numpy.org/doc/2.5/reference/generated/numpy.finfo.html#numpy.finfo "(numpyref에서)")(dtype) | 부동소수점 타입의 머신 한계입니다. |
| [`iinfo`](https://numpy.org/doc/2.5/reference/generated/numpy.iinfo.html#numpy.iinfo "(numpyref에서)")(type) | 정수 타입의 머신 한계입니다. |

## 데이터 타입 검사

|  |  |
| --- | --- |
| [`isdtype`](https://numpy.org/doc/2.5/reference/generated/numpy.isdtype.html#numpy.isdtype "(numpyref에서)")(dtype, kind) | 제공된 dtype이 지정한 데이터 타입 `kind`에 속하는지 판별합니다. |
| [`issubdtype`](https://numpy.org/doc/2.5/reference/generated/numpy.issubdtype.html#numpy.issubdtype "(numpyref에서)")(arg1, arg2) | 첫 번째 인수가 타입 계층에서 더 낮거나 같은 타입 코드이면 True를 반환합니다. |

## 기타

|  |  |
| --- | --- |
| [`typename`](https://numpy.org/doc/2.5/reference/generated/numpy.typename.html#numpy.typename "(numpyref에서)")(char) | 주어진 데이터 타입 코드에 대한 설명을 반환합니다. |
| [`mintypecode`](https://numpy.org/doc/2.5/reference/generated/numpy.mintypecode.html#numpy.mintypecode "(numpyref에서)")(typechars[, typeset, default]) | 주어진 타입들을 안전하게 캐스팅할 수 있는 최소 크기 타입의 문자를 반환합니다. |
