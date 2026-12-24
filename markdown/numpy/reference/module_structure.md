<!-- 원문: https://numpy.org/doc/stable/reference/module_structure.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy의 모듈 구조

NumPy에는 많은 서브모듈이 있습니다. NumPy의 일반적인 사용에는 대부분 메인 네임스페이스와 소수의 서브모듈만 필요합니다. 나머지는 특수 목적이거나 틈새 용도의 네임스페이스입니다.

## 메인 네임스페이스

일반 용도로 권장하는 정규 사용자용 네임스페이스는 다음과 같습니다.

- [numpy](routines.md#routines)
- [numpy.exceptions](routines.exceptions.md#routines-exceptions)
- [numpy.fft](routines.fft.md#routines-fft)
- [numpy.linalg](routines.linalg.md#routines-linalg)
- [numpy.polynomial](routines.polynomials-package.md#numpy-polynomial)
- [numpy.random](random/index.md#numpyrandom)
- [numpy.strings](routines.strings.md#routines-strings)
- [numpy.testing](routines.testing.md#routines-testing)
- [numpy.typing](typing.md#typing)

## 특수 목적 네임스페이스

- [numpy.ctypeslib](routines.ctypeslib.md#routines-ctypeslib) - [`ctypes`](../../python/library/ctypes.md#module-ctypes "(in Python v3.15)")로 NumPy 객체와 상호 작용
- [numpy.dtypes](routines.dtypes.md#routines-dtypes) - dtype 클래스(일반적으로 최종 사용자가 직접 사용하지 않음)
- [numpy.emath](routines.emath.md#routines-emath) - 정의역을 자동으로 처리하는 수학 함수
- [numpy.lib](routines.lib.md#routines-lib) - 메인 네임스페이스에 맞지 않는 유틸리티와 기능
- [numpy.rec](routines.rec.md#routines-rec) - 레코드 배열(대부분 데이터프레임 라이브러리로 대체됨)
- [numpy.version](routines.version.md#routines-version) - 더 자세한 버전 정보를 담은 작은 모듈

## 레거시 네임스페이스

새 코드에는 이 네임스페이스를 사용하지 않는 것이 좋습니다. 더 나은 대안이 있거나, 이 코드가 사용 중단되었거나 신뢰할 수 없습니다.

- [numpy.char](routines.char.md#routines-char) - 레거시 문자열 기능, 고정 너비 문자열 전용
- [numpy.f2py](../f2py/usage.md#python-module-numpy-f2py) - Fortran 바인딩 생성(보통 명령줄에서만 사용)
- [numpy.ma](routines.ma.md#routines-ma) - 마스크드 배열(신뢰성이 그다지 높지 않으며 전면 개편이 필요함)
- [numpy.matlib](routines.matlib.md#routines-matlib)(사용 중단 예정) - `matrix` 인스턴스를 지원하는 함수
