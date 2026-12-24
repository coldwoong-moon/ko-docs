<!-- 원문: https://docs.python.org/3.15/library/plistlib.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `plistlib` — 애플 `.plist` 파일 생성과 구문 분석

**소스 코드:** [Lib/plistlib.py](https://github.com/python/cpython/tree/3.15/Lib/plistlib.py)

---

이 모듈은 애플, 주로 macOS와 iOS에서 사용되는 “프로퍼티 리스트(property list)” 파일을 읽고 쓰는 인터페이스를 제공합니다. 이 모듈은 바이너리와 XML plist 파일을 모두 지원합니다.

프로퍼티 목록(`.plist`) 파일 형식은 딕셔너리, 리스트, 숫자 및 문자열과 같은 기본 객체 형을 지원하는 간단한 직렬화입니다. 일반적으로 최상위 객체는 딕셔너리나 고정 딕셔너리입니다.

plist 파일을 쓰고 구문 분석하려면, [`dump()`](#plistlib.dump "plistlib.dump")와 [`load()`](#plistlib.load "plistlib.load") 함수를 사용하십시오.

plist 데이터를 바이트열이나 문자열 객체로 작업하려면, [`dumps()`](#plistlib.dumps "plistlib.dumps")와 [`loads()`](#plistlib.loads "plistlib.loads")를 사용하십시오.

값은 문자열, 정수, 부동 소수점, 논릿값, 튜플, 리스트, 딕셔너리 (단, 문자열 키만 가능), [`bytes`](../builtins/stdtypes.md#bytes "bytes"), [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray") 또는 [`datetime.datetime`](datetime.md#datetime.datetime "datetime.datetime") 객체일 수 있습니다.

버전 3.4에서 변경: 새 API, 이전 API는 폐지되었습니다. 바이너리 형식 plist에 대한 지원이 추가되었습니다.

버전 3.8에서 변경: NSKeyedArchiver 와 NSKeyedUnarchiver 에서 사용되듯이 바이너리 plist에서 [`UID`](#plistlib.UID "plistlib.UID") 토큰을 읽고 쓰는 것에 대한 지원이 추가되었습니다.

버전 3.9에서 변경: 낡은 API가 제거되었습니다.

더 보기

**[PList 매뉴얼 페이지](https://developer.apple.com/library/archive/documentation/Cocoa/Conceptual/PropertyLists/)**
  애플의 파일 형식 설명서.

이 모듈은 다음 함수를 정의합니다:

**plistlib.load(*fp*, *, *fmt=None*, *dict_type=dict*, *aware_datetime=False*)**
  plist 파일을 읽습니다. *fp*는 읽을 수 있는 바이너리 파일 객체여야 합니다. 해독된 루트 객체를 반환합니다 (일반적으로 딕셔너리입니다).

  *fmt*는 파일의 형식이며 다음 값이 유효합니다:

  - [`None`](../builtins/constants.md#None "None"): 파일 형식을 자동 감지
  - [`FMT_XML`](#plistlib.FMT_XML "plistlib.FMT_XML"): XML 파일 형식
  - [`FMT_BINARY`](#plistlib.FMT_BINARY "plistlib.FMT_BINARY"): 바이너리 plist 형식

  *dict_type*은 plist 파일에서 읽은 딕셔너리에 사용되는 형입니다.

  *aware_datetime*이 참이면, `datetime.datetime` 형의 필드는 `tzinfo`가 [`datetime.UTC`](datetime.md#datetime.UTC "datetime.UTC")인 [어웨어 객체](datetime.md#datetime-naive-aware)로 만들어집니다.

  [`FMT_XML`](#plistlib.FMT_XML "plistlib.FMT_XML") 형식의 XML 데이터는 [`xml.parsers.expat`](pyexpat.md#module-xml.parsers.expat "xml.parsers.expat: An interface to the Expat non-validating XML parser.") 의 Expat 구문 분석기로 구문 분석됩니다 – 잘못된 형식의 XML로 인한 예외에 대해서는 해당 설명서를 참조하십시오. 알 수 없는 엘리먼트는 plist 구문분석기에서 단순히 무시됩니다.

  구문 분석기는 파일을 구문 분석할 수 없을 때 [`InvalidFileException`](#plistlib.InvalidFileException "plistlib.InvalidFileException")를 발생시킵니다.

  버전 3.4에 추가.

  버전 3.13에서 변경: 키워드 전용 매개 변수 *aware_datetime*이 추가되었습니다.

**plistlib.loads(*data*, *, *fmt=None*, *dict_type=dict*, *aware_datetime=False*)**
  바이트열이나 문자열 객체에서 plist를 로드합니다. 키워드 인자에 대한 설명은 [`load()`](#plistlib.load "plistlib.load")를 참조하십시오.

  버전 3.4에 추가.

  버전 3.13에서 변경: *fmt*가 [`FMT_XML`](#plistlib.FMT_XML "plistlib.FMT_XML")과 같으면 *data*는 문자열일 수 있습니다.

**plistlib.dump(*value*, *fp*, *, *fmt=FMT_XML*, *sort_keys=True*, *skipkeys=False*, *aware_datetime=False*)**
  plist 파일에 *value*를 씁니다. *fp*는 쓰기 가능한 바이너리 파일 객체여야 합니다.

  *fmt* 인자는 plist 파일의 형식을 지정하며 다음 값 중 하나일 수 있습니다:

  - [`FMT_XML`](#plistlib.FMT_XML "plistlib.FMT_XML"): XML 형식의 plist 파일
  - [`FMT_BINARY`](#plistlib.FMT_BINARY "plistlib.FMT_BINARY"): 바이너리 형식의 plist 파일

  *sort_keys*가 참(기본값)이면 딕셔너리의 키가 정렬된 순서로 plist에 기록되고, 그렇지 않으면 딕셔너리의 이터레이션 순서로 기록됩니다.

  *skipkeys*가 거짓(기본값)일 때, 딕셔너리의 키가 문자열이 아니면 함수는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")를 발생시킵니다. 그렇지 않으면 해당 키를 건너뜁니다.

  *aware_datetime*이 참이고 `datetime.datetime` 형의 필드가 [어웨어 객체](datetime.md#datetime-naive-aware)로 설정되어 있으면, 기록하기 전에 UTC 시간대로 변환합니다.

  객체가 지원되지 않는 형이거나 지원되지 않는 형의 객체를 포함하는 컨테이너면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  (바이너리) plist 파일에서 표현할 수 없는 정숫값은 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError")를 발생시킵니다.

  버전 3.4에 추가.

  버전 3.13에서 변경: 키워드 전용 매개 변수 *aware_datetime*이 추가되었습니다.

**plistlib.dumps(*value*, *, *fmt=FMT_XML*, *sort_keys=True*, *skipkeys=False*, *aware_datetime=False*)**
  plist 형식의 바이트열 객체로 *value*를 반환합니다. 이 함수의 키워드 인자에 대한 설명은 [`dump()`](#plistlib.dump "plistlib.dump") 설명서를 참조하십시오.

  버전 3.4에 추가.

다음 클래스를 사용할 수 있습니다:

**class plistlib.UID(*data*)**
  [`int`](../builtins/functions.md#int "int")를 감쌉니다. 이것은 UID를 포함하는 NSKeyedArchiver 인코딩된 데이터를 읽거나 쓸 때 사용됩니다 (PList 매뉴얼을 참조하십시오).

  **data**
    UID의 int 값. 반드시 범위 `0 <= data < 2**64`에 있어야 합니다.

  버전 3.8에 추가.

다음 상수를 사용할 수 있습니다:

**plistlib.FMT_XML**
  plist 파일의 XML 형식.

  버전 3.4에 추가.

**plistlib.FMT_BINARY**
  plist 파일의 바이너리 형식

  버전 3.4에 추가.

이 모듈은 다음 예외를 정의합니다:

**exception plistlib.InvalidFileException**
  파일을 구문 분석할 수 없을 때 발생합니다.

  버전 3.4에 추가.

## 예제

plist 만들기:

```python
import datetime as dt
import plistlib

pl = dict(
    aString = "Doodah",
    aList = ["A", "B", 12, 32.1, [1, 2, 3]],
    aFloat = 0.1,
    anInt = 728,
    aDict = dict(
        anotherString = "<hello & hi there!>",
        aThirdString = "M\xe4ssig, Ma\xdf",
        aTrueValue = True,
        aFalseValue = False,
    ),
    someData = b"<binary gunk>",
    someMoreData = b"<lots of binary gunk>" * 10,
    aDate = dt.datetime.now()
)
print(plistlib.dumps(pl).decode())
```

plist 구문 분석하기:

```python
import plistlib

plist = b"""<plist version="1.0">
<dict>
    <key>foo</key>
    <string>bar</string>
</dict>
</plist>"""
pl = plistlib.loads(plist)
print(pl["foo"])
```
