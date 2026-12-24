<!-- 원문: https://docs.python.org/3.15/library/tokenize.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `tokenize` — 파이썬 소스를 위한 토크나이저

**소스 코드:** [Lib/tokenize.py](https://github.com/python/cpython/tree/3.15/Lib/tokenize.py)

---

`tokenize` 모듈은 파이썬으로 구현된, 파이썬 소스 코드를 위한 어휘 스캐너를 제공합니다. 이 모듈의 스캐너는 주석도 토큰으로 반환하므로, 화면 디스플레이용 색 입히기를 포함한 “예쁜 인쇄기(pretty-printers)”를 구현하는 데 유용합니다.

토큰 스트림 처리를 단순화하기 위해, 모든 [연산자](../reference/lexical_analysis.md#operators)와 [구분자](../reference/lexical_analysis.md#delimiters) 토큰 및 [`Ellipsis`](../builtins/constants.md#Ellipsis "Ellipsis")는 일반적인 [`OP`](token.md#token.OP "token.OP") 토큰 유형을 사용하여 반환됩니다. [`TokenInfo.exact_type`](#tokenize.TokenInfo.exact_type "tokenize.TokenInfo.exact_type") 프로퍼티가 정확한 토큰 유형을 제공합니다.

경고

이 모듈의 함수는 문법적으로 유효한 파이썬 코드([`ast.parse()`](ast.md#ast.parse "ast.parse")를 사용하여 구문 분석할 때 예외를 발생시키지 않는 코드)를 구문 분석하도록만 설계되었음에 유의하세요. 유효하지 않은 파이썬 코드를 제공할 때 이 모듈의 함수의 동작은 **정의되지 않으며** 언제든지 변경될 수 있습니다.

## 입력 토큰화하기

기본 진입점은 [제너레이터](../glossary.md#term-generator)입니다:

**tokenize.tokenize(*readline*)**
  [`tokenize()`](#tokenize.tokenize "tokenize.tokenize") 제너레이터는 하나의 인자 *readline*을 요구합니다. 이 인자는 파일 객체의 [`io.IOBase.readline()`](io.md#io.IOBase.readline "io.IOBase.readline") 메서드와 같은 인터페이스를 제공하는 콜러블 객체여야 합니다. 함수를 호출할 때마다 한 줄의 입력을 바이트열로 반환해야 합니다.

  제너레이터는 [`TokenInfo`](#tokenize.TokenInfo "tokenize.TokenInfo") 객체를 생성합니다.

  버전 3.1에서 변경: 일반 튜플 대신 [`TokenInfo`](#tokenize.TokenInfo "tokenize.TokenInfo") 객체를 산출하도록 변경되었습니다.

  [`tokenize()`](#tokenize.tokenize "tokenize.tokenize")는 [**PEP 263**](https://peps.python.org/pep-0263/)에 따라 UTF-8 BOM이나 인코딩 쿠키를 찾아 파일의 소스 인코딩을 결정합니다.

**tokenize.generate_tokens(*readline*)**
  바이트열 대신에 유니코드 문자열을 읽는 소스를 토큰화합니다.

  [`tokenize()`](#tokenize.tokenize "tokenize.tokenize")와 마찬가지로, *readline* 인자는 한 줄의 입력을 반환하는 콜러블입니다. 그러나, [`generate_tokens()`](#tokenize.generate_tokens "tokenize.generate_tokens")는 *readline*이 바이트열이 아닌 문자열 객체를 반환할 것으로 기대합니다.

  결과는 [`tokenize()`](#tokenize.tokenize "tokenize.tokenize")와 똑같이 [`TokenInfo`](#tokenize.TokenInfo "tokenize.TokenInfo") 객체를 산출하는 이터레이터입니다. [`ENCODING`](token.md#token.ENCODING "token.ENCODING") 토큰을 산출하지 않습니다.

**class tokenize.TokenInfo(*type*, *string*, *start*, *end*, *line*)**
  토큰을 설명하는 [네임드 튜플](../glossary.md#term-named-tuple). 다섯 개의 필드와 추가적인 [`exact_type`](#tokenize.TokenInfo.exact_type "tokenize.TokenInfo.exact_type") 프로퍼티를 갖습니다.

  버전 3.1에 추가.

  **type**
    [`NAME`](token.md#token.NAME "token.NAME")이나 [`STRING`](token.md#token.STRING "token.STRING")처럼 [`token`](token.md#module-token "token: Constants representing terminal nodes of the parse tree.")의 상수로 정의되는, 토큰 유형을 식별하는 정수. 연산자와 구분자의 유형은 [`OP`](token.md#token.OP "token.OP")입니다. 구체적인 토큰 유형은 [`exact_type`](#tokenize.TokenInfo.exact_type "tokenize.TokenInfo.exact_type")을 사용하세요.

  **string**
    [`str`](../builtins/stdtypes.md#str "str")로 표현된 토큰 텍스트. [`STRING`](token.md#token.STRING "token.STRING") 토큰의 경우, 따옴표, 접두어, 이스케이프 시퀀스를 평가하지 않고 포함합니다.

    [`ENCODING`](token.md#token.ENCODING "token.ENCODING") 토큰의 경우, 인코딩 이름입니다. 대응하는 소스 텍스트 없이 삽입된 토큰은 빈 문자열을 가질 수 있습니다. [`FSTRING_MIDDLE`](token.md#token.FSTRING_MIDDLE "token.FSTRING_MIDDLE")과 [`TSTRING_MIDDLE`](token.md#token.TSTRING_MIDDLE "token.TSTRING_MIDDLE") 토큰에서, 이중 중괄호는 단일 중괄호로 치환됩니다.

  **start**
    소스에서 토큰의 시작 위치(이 위치를 포함)를 지정하는 정수의 2-튜플 `(srow, scol)`. 행은 1부터, 열은 0부터 번호가 매겨집니다. 열은 유니코드 코드 포인트를 셉니다. 탭은 탭 정지 위치까지 확장하지 않고 하나의 열로 셉니다.

    [`ENCODING`](token.md#token.ENCODING "token.ENCODING") 토큰의 경우, `(0, 0)`입니다.

  **end**
    토큰의 끝 위치(이 위치를 제외)를 지정하는 정수의 2-튜플 `(erow, ecol)`. 행은 1부터, 열은 0부터 번호가 매겨집니다. 여러 줄에 걸친 토큰의 경우, *erow*는 마지막 행이고 *ecol*은 그 행의 열입니다.

    예를 들어, 첫 번째 줄의 시작 부분에 있는 이름 `spam`의 [`start`](#tokenize.TokenInfo.start "tokenize.TokenInfo.start")는 `(1, 0)`과 같고 [`end`](#tokenize.TokenInfo.end "tokenize.TokenInfo.end")는 `(1, 4)`와 같습니다.

    [`ENCODING`](token.md#token.ENCODING "token.ENCODING") 토큰의 경우, `(0, 0)`입니다. 마지막 줄 바꿈이 없는 입력의 끝에 삽입된 [`NEWLINE`](token.md#token.NEWLINE "token.NEWLINE")이나 [`NL`](token.md#token.NL "token.NL") 토큰은 끝 열이 소스 텍스트를 하나 넘어설 수 있습니다.

  **line**
    주변 텍스트와 (있다면) 줄 종결자를 포함하여, 토큰이 발견된 전체 소스 줄을 담은 [`str`](../builtins/stdtypes.md#str "str"). 여러 줄에 걸친 토큰의 경우, 여러 소스 줄을 포함할 수 있습니다. [`ENCODING`](token.md#token.ENCODING "token.ENCODING")과 [`ENDMARKER`](token.md#token.ENDMARKER "token.ENDMARKER") 토큰의 경우 비어 있습니다.

  **exact_type**
    [`OP`](token.md#token.OP "token.OP") 토큰의 경우, [`token`](token.md#module-token "token: Constants representing terminal nodes of the parse tree.")의 상수로 정의되는, 구체적인 연산자 유형을 식별하는 정수. 다른 모든 토큰 유형의 경우, [`type`](../builtins/functions.md#type "type")과 같습니다. 예를 들어, `+` 토큰의 `type`은 `OP`와 같고 [`exact_type`](#tokenize.TokenInfo.exact_type "tokenize.TokenInfo.exact_type")은 [`PLUS`](token.md#token.PLUS "token.PLUS")와 같습니다.

    버전 3.3에 추가.

[`token`](token.md#module-token "token: Constants representing terminal nodes of the parse tree.") 모듈의 모든 상수는 `tokenize`에서도 내보내집니다.

토큰화 프로세스를 역전시키는 또 다른 함수가 제공됩니다. 이것은 스크립트를 토큰화하고, 토큰 스트림을 수정한 후, 수정된 스크립트를 다시 쓰는 도구를 만드는 데 유용합니다.

**tokenize.untokenize(*iterable*)**
  토큰을 파이썬 소스 코드로 역 변환합니다. *iterable*은 최소한 토큰 유형과 토큰 문자열의 두 요소가 있는 시퀀스를 반환해야 합니다. 추가 시퀀스 요소는 무시됩니다.

  결과는 다시 토큰화하면 입력과 일치함이 보장되어, 변환은 무손실이고 왕복이 보장됩니다. 보증은 토큰 유형과 토큰 문자열에만 적용되어, 토큰 간의 간격(열 위치)은 변경될 수 있습니다.

  [`tokenize()`](#tokenize.tokenize "tokenize.tokenize") 에 의해 출력되는 첫 번째 토큰 시퀀스인 [`ENCODING`](token.md#token.ENCODING "token.ENCODING") 토큰을 사용하여 인코딩된 바이트열을 반환합니다. 입력에 인코딩 토큰이 없으면, 대신 str을 반환합니다.

[`tokenize()`](#tokenize.tokenize "tokenize.tokenize")는 토큰화하는 소스 파일의 인코딩을 감지해야 합니다. 이 작업을 수행하는 데 사용되는 함수를 사용할 수 있습니다:

**tokenize.detect_encoding(*readline*)**
  [`detect_encoding()`](#tokenize.detect_encoding "tokenize.detect_encoding") 함수는 파이썬 소스 파일을 디코딩할 때 사용해야 하는 인코딩을 감지하는 데 사용됩니다. [`tokenize()`](#tokenize.tokenize "tokenize.tokenize") 제너레이터와 같은 방식으로, 하나의 인자 readline을 요구합니다.

  readline을 최대 두 번 호출하고, 사용된 인코딩(문자열로)과 읽은 줄들(바이트열에서 디코드 되지 않습니다)의 리스트를 반환합니다.

  [**PEP 263**](https://peps.python.org/pep-0263/)에 지정된 대로 UTF-8 BOM이나 인코딩 쿠키의 존재로부터 인코딩을 검색합니다. BOM과 쿠키가 모두 있지만 서로 일치하지 않으면 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError")가 발생합니다. BOM이 발견되면, `'utf-8-sig'`가 인코딩으로 반환됩니다.

  인코딩이 지정되지 않으면, 기본값인 `'utf-8'`이 반환됩니다.

  [`open()`](#tokenize.open "tokenize.open")을 사용하여 파이썬 소스 파일을 여십시오: [`detect_encoding()`](#tokenize.detect_encoding "tokenize.detect_encoding")을 사용하여 파일 인코딩을 감지합니다.

**tokenize.open(*filename*)**
  [`detect_encoding()`](#tokenize.detect_encoding "tokenize.detect_encoding")에 의해 감지된 인코딩을 사용하여 읽기 전용 모드로 파일을 엽니다.

  버전 3.2에 추가.

**exception tokenize.TokenError**
  여러 줄로 나눌 수 있는 독스트링이나 표현식이 파일의 어디에서도 완료되지 않을 때 발생합니다, 예를 들어:

  ```python
  """Beginning of
  docstring
  ```

  또는:

  ```python
  [1,
   2,
   3
  ```

## 명령줄 사용법

버전 3.3에 추가.

`tokenize` 모듈은 명령줄에서 스크립트로 실행할 수 있습니다. 다음과 같이 간단합니다:

```sh
python -m tokenize [-e] [filename.py]
```

허용되는 옵션은 다음과 같습니다:

**-h, --help**
  이 도움말 메시지를 표시하고 종료합니다

**-e, --exact**
  정확한 유형(exact_type)을 사용하여 토큰 이름을 표시합니다

`filename.py`가 지정되면 그 내용은 표준출력(stdout)으로 토큰화됩니다. 그렇지 않으면, 표준입력(stdin)에 대해 토큰화가 수행됩니다.

버전 3.15에 추가: 출력은 기본적으로 컬러로 표시되며 [환경 변수를 사용하여 제어](../using/cmdline.md#using-on-controlling-color)할 수 있습니다.

## 예제

float 리터럴을 Decimal 객체로 변환하는 스크립트 재 작성기의 예제:

```python
from tokenize import tokenize, untokenize, NUMBER, STRING, NAME, OP
from io import BytesIO

def decistmt(s):
    """문장 문자열에 있는 float를 Decimal로 치환합니다.

    >>> from decimal import Decimal
    >>> s = 'print(+21.3e-5*-.1234/81.7)'
    >>> decistmt(s)
    "print (+Decimal ('21.3e-5')*-Decimal ('.1234')/Decimal ('81.7'))"

    지수 형식은 플랫폼 C 라이브러리에서 상속됩니다. 알려진 경우는 "e-007" (윈도우) 와 "e-07"
    (윈도우 외) 입니다. 우리는 단지 12자리 숫자를 보여주고 있고, 13번째 숫자는 5에 가깝지
    않으므로, 출력의 나머지 부분은 플랫폼 독립적이어야 합니다.

    >>> exec(s)  #doctest: +ELLIPSIS
    -3.21716034272e-0...7

    Decimal을 사용한 계산의 결과는 모든 플랫폼에서 같아야 합니다.

    >>> exec(decistmt(s))
    -3.217160342717258261933904529E-7
    """
    result = []
    g = tokenize(BytesIO(s.encode('utf-8')).readline)  # 문자열을 토큰화합니다
    for toknum, tokval, _, _, _ in g:
        if toknum == NUMBER and '.' in tokval:  # NUMBER 토큰을 바꿔치기합니다
            result.extend([
                (NAME, 'Decimal'),
                (OP, '('),
                (STRING, repr(tokval)),
                (OP, ')')
            ])
        else:
            result.append((toknum, tokval))
    return untokenize(result).decode('utf-8')
```

명령 줄에서 토큰화하는 예제. 스크립트:

```python
def say_hello():
    print("Hello, World!")

say_hello()
```

는 다음 출력으로 토큰화됩니다. 여기서 첫 번째 열은 토큰이 발견된 줄/열 좌표의 범위이고, 두 번째 열은 토큰의 이름이며, 마지막 열은 (있다면) 토큰의 값입니다:

```shell-session
$ python -m tokenize hello.py
0,0-0,0:            ENCODING       'utf-8'
1,0-1,3:            NAME           'def'
1,4-1,13:           NAME           'say_hello'
1,13-1,14:          OP             '('
1,14-1,15:          OP             ')'
1,15-1,16:          OP             ':'
1,16-1,17:          NEWLINE        '\n'
2,0-2,4:            INDENT         '    '
2,4-2,9:            NAME           'print'
2,9-2,10:           OP             '('
2,10-2,25:          STRING         '"Hello, World!"'
2,25-2,26:          OP             ')'
2,26-2,27:          NEWLINE        '\n'
3,0-3,1:            NL             '\n'
4,0-4,0:            DEDENT         ''
4,0-4,9:            NAME           'say_hello'
4,9-4,10:           OP             '('
4,10-4,11:          OP             ')'
4,11-4,12:          NEWLINE        '\n'
5,0-5,0:            ENDMARKER      ''
```

정확한 토큰 유형 이름은 [`-e`](#cmdoption-tokenize-e) 옵션을 사용하여 표시할 수 있습니다:

```shell-session
0,0-0,0:            ENCODING       'utf-8'
1,0-1,3:            NAME           'def'
1,4-1,13:           NAME           'say_hello'
1,13-1,14:          LPAR           '('
1,14-1,15:          RPAR           ')'
1,15-1,16:          COLON          ':'
1,16-1,17:          NEWLINE        '\n'
2,0-2,4:            INDENT         '    '
2,4-2,9:            NAME           'print'
2,9-2,10:           LPAR           '('
2,10-2,25:          STRING         '"Hello, World!"'
2,25-2,26:          RPAR           ')'
2,26-2,27:          NEWLINE        '\n'
3,0-3,1:            NL             '\n'
4,0-4,0:            DEDENT         ''
4,0-4,9:            NAME           'say_hello'
4,9-4,10:           LPAR           '('
4,10-4,11:          RPAR           ')'
4,11-4,12:          NEWLINE        '\n'
5,0-5,0:            ENDMARKER      ''
```

[`generate_tokens()`](#tokenize.generate_tokens "tokenize.generate_tokens")로 바이트열 대신 유니코드 문자열을 읽는, 프로그래밍 방식으로 파일을 토큰화하는 예:

```python
import tokenize

with tokenize.open('hello.py') as f:
    tokens = tokenize.generate_tokens(f.readline)
    for token in tokens:
        print(token)
```

또는 [`tokenize()`](#tokenize.tokenize "tokenize.tokenize")로 직접 바이트열을 읽는 예:

```python
import tokenize

with open('hello.py', 'rb') as f:
    tokens = tokenize.tokenize(f.readline)
    for token in tokens:
        print(token)
```
