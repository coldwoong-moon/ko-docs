<!-- 원문: https://docs.python.org/3.15/builtins/index.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 파이썬 내장 객체 레퍼런스

파이썬에는 많은 내장 함수와 클래스가 함께 제공됩니다.

내장 클래스에는 숫자와 리스트처럼 일반적으로 언어의 “핵심” 일부로 간주되는 데이터형이 포함됩니다. 이러한 형에 대해, 파이썬 언어 핵심은 리터럴의 형태를 정의하고 의미에 몇 가지 제약을 두지만, 의미를 완전히 정의하지는 않습니다.

내장 객체에는 함수와 예외도 포함됩니다. 이들은 [`import`](../reference/simple_stmts.md#import) 문 없이도 모든 파이썬 코드에서 사용할 수 있는 객체입니다. 이 중 일부는 핵심 언어가 정의하지만, 많은 것들은 핵심 의미에 필수적이지 않으며 여기에서만 설명됩니다.

더 보기

내장 객체 외에도, 파이썬은 임포트 할 수 있는 광범위한 표준 라이브러리를 제공합니다. [파이썬 표준 라이브러리](../library/index.md#library-index)를 참조하세요.

- [내장형](stdtypes.md)
  - [논리값 검사](stdtypes.md#truth-value-testing)
  - [논리 연산 — `and`, `or`, `not`](stdtypes.md#boolean-operations-and-or-not)
  - [비교](stdtypes.md#comparisons)
  - [숫자 형 — `int`, `float`, `complex`](stdtypes.md#numeric-types-int-float-complex)
  - [불리언 형 - `bool`](stdtypes.md#boolean-type-bool)
  - [이터레이션 관련 형](stdtypes.md#iteration-related-types)
  - [시퀀스 형 — `list`, `tuple`, `range`](stdtypes.md#sequence-types-list-tuple-range)
  - [텍스트와 바이너리 시퀀스 형 메서드 요약](stdtypes.md#text-and-binary-sequence-type-methods-summary)
  - [텍스트 시퀀스 형 — `str`](stdtypes.md#text-sequence-type-str)
  - [바이너리 시퀀스 형 — `bytes`, `bytearray`, `memoryview`](stdtypes.md#binary-sequence-types-bytes-bytearray-memoryview)
  - [집합 형 — `set`, `frozenset`](stdtypes.md#set-types-set-frozenset)
  - [매핑 형: `dict`, `frozendict`](stdtypes.md#mapping-types-dict-frozendict)
  - [컨텍스트 관리자 형](stdtypes.md#context-manager-types)
  - [형 어노테이션 형: 제네릭 에일리어스, 유니언](stdtypes.md#type-annotation-types-generic-alias-union)
  - [기타 내장형](stdtypes.md#other-built-in-types)
  - [특수 어트리뷰트](stdtypes.md#special-attributes)
  - [정수 문자열 변환 길이 제한](stdtypes.md#integer-string-conversion-length-limitation)
- [내장 상수](constants.md)
  - [`site` 모듈에 의해 추가된 상수들](constants.md#constants-added-by-the-site-module)
- [내장 함수(Built-in functions)](functions.md)
- [내장 예외](exceptions.md)
  - [예외 컨텍스트](exceptions.md#exception-context)
  - [내장 예외를 상속받기](exceptions.md#inheriting-from-built-in-exceptions)
  - [베이스 클래스](exceptions.md#base-classes)
  - [구체적인 예외](exceptions.md#concrete-exceptions)
  - [경고](exceptions.md#warnings)
  - [예외 그룹](exceptions.md#exception-groups)
  - [예외 계층 구조](exceptions.md#exception-hierarchy)
- [스레드 안전 보장](threadsafety.md)
  - [스레드 안전 수준](threadsafety.md#thread-safety-levels)
  - [리스트 객체의 스레드 안전](threadsafety.md#thread-safety-for-list-objects)
  - [딕셔너리 객체의 스레드 안전](threadsafety.md#thread-safety-for-dict-objects)
  - [집합 객체의 스레드 안전](threadsafety.md#thread-safety-for-set-objects)
  - [bytearray 객체의 스레드 안전](threadsafety.md#thread-safety-for-bytearray-objects)
  - [memoryview 객체의 스레드 안전](threadsafety.md#thread-safety-for-memoryview-objects)
- [내장형에 대한 연산의 시간 복잡도](time-complexity.md)
  - [`list`](time-complexity.md#list)
  - [`tuple`](time-complexity.md#tuple)
  - [`dict`, `frozendict`](time-complexity.md#dict-frozendict)
  - [`set`, `frozenset`](time-complexity.md#set-frozenset)
  - [`str`, `bytes`, `bytearray`](time-complexity.md#str-bytes-bytearray)
  - [`memoryview`](time-complexity.md#memoryview)
  - [`range`](time-complexity.md#range)
  - [노트](time-complexity.md#notes)
