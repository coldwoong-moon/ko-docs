<!-- 원문: https://docs.python.org/3.15/library/custominterp.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 사용자 정의 파이썬 인터프리터

이 장에서 설명하는 모듈은 파이썬의 대화형 인터프리터와 비슷한 인터페이스를 작성할 수 있도록 합니다. 파이썬 언어 외에도 몇 가지 특별한 기능을 지원하는 파이썬 인터프리터를 원한다면, [`code`](code.md#module-code "code: Facilities to implement read-eval-print loops.") 모듈을 살펴보아야 합니다. ([`codeop`](codeop.md#module-codeop "codeop: Compile (possibly incomplete) Python code.") 모듈은 더 저수준이며, 불완전할 수도 있는 파이썬 코드 조각의 컴파일을 지원하는 데 사용됩니다.)

이 장에서 설명하는 모듈의 전체 목록은 다음과 같습니다:

- [`code` — 인터프리터 베이스 클래스](code.md)
  - [대화형 인터프리터 객체](code.md#interactive-interpreter-objects)
  - [대화형 콘솔 객체](code.md#interactive-console-objects)
- [`codeop` — 파이썬 코드 컴파일](codeop.md)
