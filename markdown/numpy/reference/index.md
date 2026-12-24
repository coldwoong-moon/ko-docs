<!-- 원문: https://numpy.org/doc/stable/reference/index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy 레퍼런스

**릴리스:**
  2.5

**날짜:**
  12월 24, 2026

이 레퍼런스 매뉴얼은 NumPy에 포함된 함수, 모듈, 객체를 자세히 다루며, 그것이 무엇이고 무엇을 하는지 설명합니다. NumPy 사용법을 배우려면 [전체 문서](../index.md#numpy-docs-mainpage)를 참고하세요.

## Python API

- [NumPy의 모듈 구조](module_structure.md)

- [배열 객체](arrays.md)
  - [N차원 배열(`ndarray`)](arrays.ndarray.md)
  - [스칼라](arrays.scalars.md)
  - [데이터 타입 객체(`dtype`)](arrays.dtypes.md)
  - [NumPy의 데이터 타입 승격](arrays.promotion.md)
  - [배열 순회하기](arrays.nditer.md)
  - [표준 배열 서브클래스](arrays.classes.md)
  - [마스크드 배열](maskedarray.md)
  - [배열 인터페이스 프로토콜](arrays.interface.md)
  - [날짜/시간과 시간 간격](arrays.datetime.md)

- [유니버설 함수(`ufunc`)](ufuncs.md)

- [주제별 루틴과 객체](routines.md)
  - [상수](constants.md)
  - [배열 생성 루틴](routines.array-creation.md)
  - [배열 조작 루틴](routines.array-manipulation.md)
  - [비트 단위 연산](routines.bitwise.md)
  - [문자열 기능](routines.strings.md)
  - [날짜/시간 지원 함수](routines.datetime.md)
  - [데이터 타입 루틴](routines.dtype.md)
  - [정의역을 자동으로 처리하는 수학 함수](routines.emath.md)
  - [부동소수점 오류 처리](routines.err.md)
  - [예외와 경고](routines.exceptions.md)
  - [이산 푸리에 변환](routines.fft.md)
  - [함수형 프로그래밍](routines.functional.md)
  - [입력과 출력](routines.io.md)
  - [인덱싱 루틴](routines.indexing.md)
  - [선형대수](routines.linalg.md)
  - [논리 함수](routines.logic.md)
  - [마스크드 배열 연산](routines.ma.md)
  - [수학 함수](routines.math.md)
  - [기타 루틴](routines.other.md)
  - [다항식](routines.polynomials.md)
  - [무작위 표본 추출](random/index.md)
  - [집합 루틴](routines.set.md)
  - [정렬, 검색, 개수 세기](routines.sort.md)
  - [통계](routines.statistics.md)
  - [테스트 지원](routines.testing.md)
  - [창 함수](routines.window.md)

- [타입 지정(`numpy.typing`)](typing.md)

## C API

- [NumPy C-API](c-api/index.md)
  - [Python 타입과 C 구조체](c-api/types-and-structures.md)
  - [시스템 구성](c-api/config.md)
  - [데이터 타입 API](c-api/dtype.md)
  - [배열 API](c-api/array.md)
  - [배열 이터레이터 API](c-api/iterator.md)
  - [ufunc API](c-api/ufunc.md)
  - [일반화된 유니버설 함수 API](c-api/generalized-ufuncs.md)
  - [NpyString API](c-api/strings.md)
  - [NumPy 핵심 수학 라이브러리](c-api/coremath.md)
  - [Datetime API](c-api/datetimes.md)
  - [C API 사용 중단](c-api/deprecations.md)
  - [NumPy의 메모리 관리](c-api/data_memory.md)

## 기타 주제

- [배열 API 표준 호환성](array_api.md)
- [CPU/SIMD 최적화](simd/index.md)
- [스레드 안전성](thread_safety.md)
- [전역 구성 옵션](global_state.md)
- [NumPy 보안](security.md)
- [테스트 지침](testing.md)
- [`numpy.distutils`의 상태와 마이그레이션 조언](distutils_status_migration.md)
- [NumPy와 SWIG](swig.md)

## 감사의 말

이 매뉴얼의 상당 부분은 Travis E. Oliphant의 저서 [Guide to NumPy](https://archive.org/details/NumPyBook)에서 유래했습니다(이 책은 2008년 8월에 너그럽게도 퍼블릭 도메인이 되었습니다). 많은 함수의 레퍼런스 문서는 NumPy의 수많은 기여자와 개발자가 작성했습니다.
