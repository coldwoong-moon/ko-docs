<!-- 원문: https://docs.python.org/3.15/library/tomllib.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `tomllib`: TOML 파일 구문 분석

**소스 코드:** [Lib/tomllib](https://github.com/python/cpython/tree/3.15/Lib/tomllib)

---

이 모듈은 TOML 1.1.0(Tom’s Obvious Minimal Language, [https://toml.io](https://toml.io/en/))을 구문 분석하기 위한 인터페이스를 제공합니다. 이 모듈은 TOML 쓰기를 지원하지 않습니다.

버전 3.11에 추가: TOML 1.0.0을 지원하는 모듈이 추가되었습니다.

버전 3.15에서 변경: TOML 1.1.0 지원이 추가되었습니다. 자세한 내용은 [새로운 기능](https://docs.python.org/3.15/whatsnew/3.15.html#whatsnew315-tomllib-1-1-0)을 참조하세요.

경고

신뢰할 수 없는 소스의 데이터를 구문 분석할 때는 주의하세요. 악의적인 TOML 문자열로 인해 디코더가 상당한 CPU와 메모리 자원을 소비할 수 있습니다. 구문 분석할 데이터의 크기를 제한하는 것이 좋습니다.

더 보기

[Tomli-W 패키지](https://pypi.org/project/tomli-w/)는 이 모듈과 함께 사용할 수 있는 TOML 기록기이며, 표준 라이브러리 [`marshal`](marshal.md#module-marshal "marshal: Convert Python objects to streams of bytes and back (with different constraints).")과 [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.") 모듈의 사용자에게 익숙한 쓰기 API를 제공합니다.

더 보기

[TOML Kit 패키지](https://pypi.org/project/tomlkit/)는 읽기와 쓰기 기능을 모두 갖춘, 스타일을 보존하는 TOML 라이브러리입니다. 이미 존재하는 TOML 파일을 편집하는 경우 이 모듈을 대체하는 것으로 권장됩니다.

이 모듈은 다음 함수를 정의합니다:

**tomllib.load(*fp*, */*, *, *parse_float=float*)**
  TOML 파일을 읽습니다. 첫 번째 인자는 읽을 수 있는 바이너리 파일 객체여야 합니다. [`dict`](../builtins/stdtypes.md#dict "dict")를 반환합니다. 이 [변환 표](#toml-to-py-table)를 사용하여 TOML 형을 파이썬으로 변환합니다.

  *parse_float*는 디코딩될 모든 TOML 실수의 문자열로 호출됩니다. 기본적으로, 이것은 `float(num_str)`과 동등합니다. TOML 실수에 다른 데이터형이나 구문 분석기(예를 들어, [`decimal.Decimal`](decimal.md#decimal.Decimal "decimal.Decimal"))를 사용하는 데 이용할 수 있습니다. 콜러블은 [`dict`](../builtins/stdtypes.md#dict "dict")나 [`list`](../builtins/stdtypes.md#list "list")를 반환해서는 안 되며, 그렇지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  유효하지 않은 TOML 문서에 대해서는 [`TOMLDecodeError`](#tomllib.TOMLDecodeError "tomllib.TOMLDecodeError")가 발생합니다.

**tomllib.loads(*s*, */*, *, *parse_float=float*)**
  [`str`](../builtins/stdtypes.md#str "str") 객체에서 TOML을 로드합니다. [`dict`](../builtins/stdtypes.md#dict "dict")를 반환합니다. 이 [변환 표](#toml-to-py-table)를 사용하여 TOML 형을 파이썬으로 변환합니다. *parse_float* 인자는 [`load()`](#tomllib.load "tomllib.load")에서와 같은 의미입니다.

  유효하지 않은 TOML 문서에 대해서는 [`TOMLDecodeError`](#tomllib.TOMLDecodeError "tomllib.TOMLDecodeError")가 발생합니다.

다음 예외를 사용할 수 있습니다:

**exception tomllib.TOMLDecodeError(*msg*, *doc*, *pos*)**
  다음 추가 어트리뷰트가 있는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")의 서브 클래스:

  **msg**
    형식 없는 에러 메시지.

  **doc**
    구문 분석 중인 TOML 문서.

  **pos**
    구문 분석에 실패한 *doc*의 인덱스.

  **lineno**
    *pos*에 해당하는 줄.

  **colno**
    *pos*에 해당하는 열.

  버전 3.14에서 변경: *msg*, *doc*, *pos* 매개변수를 추가했습니다. [`msg`](#tomllib.TOMLDecodeError.msg "tomllib.TOMLDecodeError.msg"), [`doc`](#tomllib.TOMLDecodeError.doc "tomllib.TOMLDecodeError.doc"), [`pos`](#tomllib.TOMLDecodeError.pos "tomllib.TOMLDecodeError.pos"), [`lineno`](#tomllib.TOMLDecodeError.lineno "tomllib.TOMLDecodeError.lineno"), [`colno`](#tomllib.TOMLDecodeError.colno "tomllib.TOMLDecodeError.colno") 어트리뷰트를 추가했습니다.

  버전 3.14부터 폐지됨: 자유 형식의 위치 인자를 전달하는 것은 폐지되었습니다.

## 예

TOML 파일 구문 분석하기:

```python
import tomllib

with open("pyproject.toml", "rb") as f:
    data = tomllib.load(f)
```

TOML 문자열 구문 분석하기:

```python
import tomllib

toml_str = """
python-version = "3.11.0"
python-implementation = "CPython"
"""

data = tomllib.loads(toml_str)
```

## 변환 표

| TOML | 파이썬 |
| --- | --- |
| TOML 문서 | dict |
| 문자열 | str |
| 정수 | int |
| float | float (*parse_float*로 구성할 수 있습니다) |
| boolean | bool |
| 오프셋 날짜-시간 | datetime.datetime (`tzinfo` 어트리뷰트가 `datetime.timezone`의 인스턴스로 설정됩니다) |
| 지역 날짜-시간 | datetime.datetime (`tzinfo` 어트리뷰트가 `None`으로 설정됩니다) |
| 지역 날짜 | datetime.date |
| 지역 시간 | datetime.time |
| array | 리스트 |
| 테이블 | dict |
| 인라인 테이블 | dict |
| 테이블의 배열 | 딕셔너리의 리스트 |

## 제한 및 상호 운용성 고려 사항

`tomllib`는 처리할 수 있는 문서에 몇 가지 제한을 두며, 다른 TOML 구문 분석기가 무시해도 되는 세부 사항을 보존합니다. 이식성 있는 TOML 파일을 작성할 때는, 표준에서 보장하거나 권장하는 기능만 사용하세요.

여기에 나열된 구현 세부 사항은 파이썬의 향후 버전에서 변경될 수 있습니다.

**테이블/딕셔너리**
  TOML 명세는 TOML 문서와 테이블의 키/값 쌍이 특정 순서로 되어 있다고 보장하지 않습니다.

  `tomllib`는 딕셔너리 항목을 소스에 나타나는 순서대로 로드합니다.

**정수**
  TOML은 `range(-2**63, 2**63)`의 정수를 지원할 것을 권장합니다.

  `tomllib`는 [파이썬의 정수 문자열 변환 제한](../builtins/stdtypes.md#int-max-str-digits)(기본적으로 4300자리)을 사용합니다.

**실수**
  TOML은 적어도 IEEE 754 binary64 값을 지원할 것을 권장하며, 이는 유효 숫자가 십진 15자리를 넘는 수는 자리 올림 될 가능성이 높음을 의미합니다.

  `tomllib`는 기본적으로 파이썬 [`float`](../builtins/functions.md#float "float")를 사용합니다. 많은 일반적인 플랫폼에서 이것은 권장되는 binary64입니다. 자세한 내용은 [`sys.float_info`](sys.md#sys.float_info "sys.float_info")를 참조하세요.

**중첩 제한**
  TOML 1.1.0은 배열과 테이블이 서로 얼마나 깊이 중첩될 수 있는지에 대한 제한을 권장하지 않습니다. (TOML의 향후 버전에 대해 100의 제한이 제안되었습니다.)

  `tomllib`에서, 중첩 수준은 주로 파이썬의 [`재귀 제한`](sys.md#sys.getrecursionlimit "sys.getrecursionlimit")으로 제한됩니다. `tomllib`를 호출하는 코드도 이 제한에 영향을 줄 수 있다는 점에 유의하세요.
