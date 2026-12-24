<!-- 원문: https://docs.python.org/3.15/reference/lexical_analysis.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 2. 어휘 분석

파이썬 프로그램은 *파서(parser)*에 의해 읽힙니다. 파서의 입력은 *어휘 분석기(lexical analyzer)*(*토큰화기(tokenizer)*라고도 합니다)가 만들어내는 [토큰](../glossary.md#term-token)의 스트림입니다. 이 장에서는 어휘 분석기가 이러한 토큰을 어떻게 만드는지 설명합니다.

어휘 분석기는 프로그램 텍스트의 [인코딩](#encodings)(기본값은 UTF-8)을 결정하고, 텍스트를 [소스 문자](#lexical-source-character)로 디코딩합니다. 텍스트를 디코딩할 수 없으면, [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError")가 발생합니다.

다음으로, 어휘 분석기는 소스 문자를 사용하여 토큰의 스트림을 만듭니다. 만들어지는 토큰의 유형은 일반적으로 다음에 처리할 소스 문자에 달려 있습니다. 마찬가지로, 분석기의 다른 특별한 동작도 아직 처리되지 않은 첫 번째 소스 문자에 달려 있습니다. 다음 표는 이러한 소스 문자를 간략히 요약한 것으로, 더 많은 정보가 있는 절로 가는 링크를 포함합니다.

| 문자 | 다음 토큰 (또는 다른 관련 문서) |
| --- | --- |
| - 스페이스 - 탭 - 폼 피드 | - [Whitespace](#whitespace) |
| - CR, LF | - [새 줄](#line-structure) - [Indentation](#indentation) |
| - 역 슬래시 (`\`) | - [명시적인 줄 결합](#explicit-joining) - ([문자열 이스케이프 시퀀스](#escape-sequences)에서도 의미가 있습니다) |
| - 해시 (`#`) | - [Comment](#comments) |
| - 따옴표 (`'`, `"`) | - [문자열 리터럴](#strings) |
| - ASCII 글자 (`a`-`z`, `A`-`Z`) - 비 ASCII 문자 | - [Name](#identifiers) - 접두어가 붙은 [문자열 또는 바이트열 리터럴](#strings) |
| - 밑줄 (`_`) | - [Name](#identifiers) - ([숫자 리터럴](#numbers)의 일부가 될 수도 있습니다) |
| - 숫자 (`0`-`9`) | - [숫자 리터럴](#numbers) |
| - 점 (`.`) | - [숫자 리터럴](#numbers) - [Operator](#operators) |
| - 물음표 (`?`) - 달러 (`$`) - 역따옴표 (`` ​`​ ``) - 제어 문자 | - 에러 (문자열 리터럴과 주석 밖에서) |
| - 기타 인쇄 가능한 문자 | - [연산자 또는 구분자](#operators) |
| - 파일의 끝 | - [끝 표시자](#endmarker-token) |

## 2.1. 줄 구조(Line structure)

파이썬 프로그램은 여러 개의 *논리적인 줄(logical lines)* 들로 나뉩니다.

### 2.1.1. 논리적인 줄

논리적인 줄의 끝은 [`NEWLINE`](../library/token.md#token.NEWLINE "token.NEWLINE") 토큰으로 표현됩니다. 문법이 `NEWLINE`을 허락하는 경우(예를 들어 복합문에서 문장들 사이)를 제외하고, 문장은 논리적인 줄의 경계를 가로지를 수 없습니다. 논리적인 줄은 [명시적](#explicit-joining)이거나 [묵시적](#implicit-joining)인 *줄 결합(line joining)* 규칙에 따라 하나 이상의 *물리적인 줄(physical lines)*로 구성됩니다.

### 2.1.2. 물리적인 줄

물리적인 줄은 다음 줄 종료 시퀀스 중 하나로 끝나는 문자의 시퀀스입니다:

- ASCII LF(줄 바꿈)를 사용하는 유닉스 형식,
- ASCII 시퀀스 CR LF(캐리지 리턴 다음에 줄 바꿈)를 사용하는 윈도우 형식,
- ASCII CR(캐리지 리턴) 문자를 사용하는 ‘[Classic Mac OS](https://en.wikipedia.org/wiki/Classic_Mac_OS)’ 형식.

플랫폼과 관계없이, 이러한 시퀀스는 각각 하나의 ASCII LF(줄 바꿈) 문자로 치환됩니다. ([문자열 리터럴](#strings) 안에서도 그렇습니다.) 각 줄은 이 시퀀스 중 어느 것이나 사용할 수 있으며, 파일 안에서 일관될 필요는 없습니다.

입력의 끝은 마지막 물리적인 줄의 묵시적인 종결자 역할도 합니다.

형식적으로는 다음과 같습니다:

```

newline: <ASCII LF> | <ASCII CR> <ASCII LF> | <ASCII CR>
```

### 2.1.3. 주석

주석은 문자열 리터럴에 포함되지 않는 해시 문자(`#`)로 시작하고 물리적인 줄의 끝에서 끝납니다. 묵시적인 줄 결합 규칙이 유효하지 않은 이상, 주석은 논리적인 줄을 종료시킵니다. 주석은 문법이 무시합니다.

### 2.1.4. 인코딩 선언

파이썬 스크립트의 첫 번 째나 두 번째 줄에 있는 주석이 정규식 `coding[=:]\s*([-\w.]+)` 과 매치되면, 이 주석은 인코딩 선언으로 처리됩니다. 이 정규식의 첫 번째 그룹은 소스 코드 파일의 인코딩 이름을 지정합니다. 인코딩 선언은 줄 전체에 홀로 나와야 합니다. 만약 두 번째 줄이라면, 첫 번째 줄 역시 주석만 있어야 합니다. 인코딩 선언의 권장 형태는 두 개입니다. 하나는

```python
# -*- coding: <encoding-name> -*-
```

인데 GNU Emacs에서도 인식됩니다. 다른 하나는

```python
# vim:fileencoding=<encoding-name>
```

인데 Bram Moolenaar 의 VIM에서 인식됩니다.

인코딩 선언이 발견되지 않으면, 기본 인코딩은 UTF-8입니다. 파일의 묵시적 또는 명시적 인코딩이 UTF-8이면, 초기 UTF-8 바이트 순서 표시(`b'\xef\xbb\xbf'`)는 문법 에러로 처리되지 않고 무시됩니다.

인코딩이 선언되면, 인코딩 이름은 파이썬이 인식할 수 있어야 합니다 ([표준 인코딩](../library/codecs.md#standard-encodings)를 참조하세요). 인코딩은 문자열 리터럴, 주석, 식별자를 포함한 모든 어휘 분석에서 모두 사용됩니다.

문자열 리터럴, 주석, 식별자를 포함한 모든 어휘 분석은 소스 인코딩을 사용하여 디코딩된 유니코드 텍스트를 대상으로 동작합니다. NUL 제어 문자를 제외한 모든 유니코드 코드 포인트가 파이썬 소스에 나올 수 있습니다.

```

source_character:  <any Unicode code point, except NUL>
```

### 2.1.5. 명시적인 줄 결합

둘 이상의 물리적인 줄은 역 슬래시 문자(`\`)를 사용해서 논리적인 줄로 결합할 수 있습니다: 물리적인 줄이 문자열 리터럴이나 주석의 일부가 아닌 역 슬래시 문자로 끝나면, 역 슬래시와 뒤따르는 개행 문자가 제거된 채로, 현재 만들어지고 있는 논리적인 줄에 합쳐집니다. 예를 들어:

```python
if 1900 < year < 2100 and 1 <= month <= 12 \
   and 1 <= day <= 31 and 0 <= hour < 24 \
   and 0 <= minute < 60 and 0 <= second < 60:   # 유효한 날짜처럼 보입니다
        return 1
```

역 슬래시로 끝나는 줄은 주석이 포함될 수 없습니다. 역 슬래시는 주석을 결합하지 못합니다. 역 슬래시는 문자열 리터럴을 제외한 어떤 토큰도 결합하지 못합니다 (즉, 문자열 리터럴 이외의 어떤 토큰도 역 슬래시를 사용해서 두 줄에 나누어 기록할 수 없습니다.). 문자열 리터럴 밖에 있는 역 슬래시가 앞에서 언급한 장소 이외의 곳에 등장하는 것은 문법에 어긋납니다.

### 2.1.6. 묵시적인 줄 결합

괄호(`()`), 대괄호(`[]`), 중괄호(`{}`)가 사용되는 표현은 역 슬래시 없이도 여러 개의 물리적인 줄로 나눌 수 있습니다. 예를 들어:

```python
month_names = ['Januari', 'Februari', 'Maart',      # 이것들은
               'April',   'Mei',      'Juni',       # 일년을 이루는
               'Juli',    'Augustus', 'September',  # 달들의
               'Oktober', 'November', 'December']   # 네덜란드 이름입니다
```

묵시적으로 이어지는 줄들은 주석을 포함할 수 있습니다. 이어지는 줄들의 들여쓰기는 중요하지 않습니다. 중간에 빈 줄이 들어가도 됩니다. 묵시적으로 줄 결합하는 줄 들 간에는 NEWLINE 토큰이 만들어지지 않습니다. 묵시적으로 이어지는 줄들은 삼중 따옴표 된 문자열들에서도 등장할 수 있는데 (아래를 보라), 이 경우는 주석이 포함될 수 없습니다.

### 2.1.7. 빈 줄

스페이스, 탭, 폼 피드와 경우에 따라 주석만으로 구성된 논리적인 줄은 무시됩니다(즉, [`NEWLINE`](../library/token.md#token.NEWLINE "token.NEWLINE") 토큰이 만들어지지 않습니다). 대화형으로 문장을 입력하는 동안 빈 줄의 처리는 읽기-평가-인쇄 루프의 구현에 따라 다를 수 있습니다. 표준 대화형 인터프리터에서는, 완전히 빈 논리적인 줄(즉, 공백이나 주석조차 없는 줄)이 여러 줄 문장을 종료시킵니다.

### 2.1.8. 들여쓰기

논리적인 줄의 제일 앞에 오는 공백(스페이스와 탭)은 줄의 들여쓰기 수준을 계산하는 데 사용되고, 이는 다시 문장들의 묶음을 결정하는 데 사용되게 됩니다.

탭은 (왼쪽에서 오른쪽으로) 1~8개의 스페이스로 변환되는데, 치환된 후의 총 스페이스 문자 수가 8의 배수가 되도록 맞춥니다. (유닉스에서 사용되는 규칙에 맞추려는 것입니다.) 첫 번째 비 공백 문자 앞에 나오는 공백의 총수가 줄의 들여쓰기를 결정합니다. 들여쓰기는 역 슬래시를 사용해서 여러 개의 물리적인 줄로 나눠질 수 없습니다; 첫 번째 역 슬래시 이전의 공백이 들여쓰기를 결정합니다.

소스 파일이 탭과 스페이스를 섞어 쓰는 경우, 탭이 몇 개의 스페이스에 해당하는지에 따라 다르게 해석될 수 있으면 [`TabError`](../builtins/exceptions.md#TabError "TabError") 를 일으킵니다.

**크로스-플랫폼 호환성 유의 사항:** UNIX 이외의 플랫폼에서 편집기들이 동작하는 방식 때문에, 하나의 파일 내에서 들여쓰기를 위해 탭과 스페이스를 섞어 쓰는 것은 현명한 선택이 아닙니다. 다른 플랫폼들에서는 최대 들여쓰기 수준에 제한이 있을 수도 있다는 점도 주의해야 합니다.

폼 피드 문자는 줄의 처음에 나올 수 있습니다; 앞서 설명한 들여쓰기 수준 계산에서는 무시됩니다. 선행 공백의 다른 곳에 등장하는 폼 피드 문자는 정의되지 않은 효과를 줍니다 (가령, 스페이스 수가 0으로 초기화될 수 있습니다).

연속된 줄의 들여쓰기 수준은, 스택을 사용해서, 다음과 같은 방법으로 [`INDENT`](../library/token.md#token.INDENT "token.INDENT")와 [`DEDENT`](../library/token.md#token.DEDENT "token.DEDENT") 토큰을 만드는 데 사용됩니다.

파일의 첫 줄을 읽기 전에, 0 하나를 스택에 넣습니다(push). 이 값은 다시 꺼내는(pop) 일이 없습니다. 스택에 넣는 숫자는 항상 아래에서 위로 갈수록 순증가합니다. 각 논리적인 줄의 처음에서, 줄의 들여쓰기 수준을 스택의 맨 위와 비교합니다. 같다면, 아무 일도 일어나지 않습니다. 더 크면, 스택에 넣고 하나의 `INDENT` 토큰을 만듭니다. 더 작으면, *반드시* 스택에 있는 숫자 중 하나여야 합니다. 스택에 있는 더 큰 숫자를 모두 꺼내고, 꺼낸 숫자마다 `DEDENT` 토큰을 만듭니다. 파일의 끝에서, 스택에 남아 있는 0보다 큰 숫자마다 `DEDENT` 토큰을 만듭니다.

여기에 (혼란스럽다 할지라도) 올바르게 들여쓰기 된 파이썬 코드 조각이 있습니다:

```python
def perm(l):
        # l 의 모든 순열의 리스트를 계산합니다
    if len(l) <= 1:
                  return [l]
    r = []
    for i in range(len(l)):
             s = l[:i] + l[i+1:]
             p = perm(s)
             for x in p:
              r.append(l[i:i+1] + x)
    return r
```

다음 예는 여러 가지 들여쓰기 에러를 보여줍니다:

```python
def perm(l):                       # 에러: 첫 줄을 들여쓰기 했습니다
for i in range(len(l)):             # 에러: 들여쓰지 않았습니다
    s = l[:i] + l[i+1:]
        p = perm(l[:i] + l[i+1:])   # 에러: 예기치 않은 들여쓰기
        for x in p:
                r.append(l[i:i+1] + x)
            return r                # 에러: 일관성 없는 내어쓰기
```

(사실, 처음 세 개의 에러는 파서가 감지합니다. 단지 마지막 에러만 어휘 분석기가 감지합니다. — `return r` 의 들여쓰기가 스택에 있는 값과 일치하지 않습니다.)

### 2.1.9. 토큰 사이의 공백

논리적인 줄의 처음과 문자열 리터럴 안을 제외하고, 공백 문자인 스페이스, 탭, 폼 피드는 토큰을 분리하기 위해 섞어 쓸 수 있습니다:

```

whitespace:  ' ' | tab | formfeed
```

두 토큰을 이어 붙였을 때 다른 토큰으로 해석될 수 있는 경우에만 토큰 사이에 공백이 필요합니다. 예를 들어, `ab`는 하나의 토큰이지만, `a b`는 두 개의 토큰입니다. 그러나 `+a`와 `+ a`는 모두 `+`와 `a`라는 두 개의 토큰을 만드는데, `+a`는 유효한 토큰이 아니기 때문입니다.

### 2.1.10. 종료 표시

비대화형 입력의 끝에서, 어휘 분석기는 [`ENDMARKER`](../library/token.md#token.ENDMARKER "token.ENDMARKER") 토큰을 만듭니다.

## 2.2. 다른 토큰들

[`NEWLINE`](../library/token.md#token.NEWLINE "token.NEWLINE"), [`INDENT`](../library/token.md#token.INDENT "token.INDENT"), [`DEDENT`](../library/token.md#token.DEDENT "token.DEDENT") 외에, 다음과 같은 범주의 토큰이 존재합니다: *식별자(identifiers)*와 *키워드(keywords)*([`NAME`](../library/token.md#token.NAME "token.NAME")), *리터럴(literals)*([`NUMBER`](../library/token.md#token.NUMBER "token.NUMBER")와 [`STRING`](../library/token.md#token.STRING "token.STRING") 등), 그리고 기타 기호(*연산자(operators)*와 *구분자(delimiters)*, [`OP`](../library/token.md#token.OP "token.OP")). (앞에서 설명한 논리적인 줄 종결자 이외의) 공백 문자는 토큰이 아니지만, 토큰을 분리하는 역할을 합니다. 모호함이 있으면, 토큰은 왼쪽에서 오른쪽으로 읽을 때 올바른 토큰을 형성하는 가능한 한 가장 긴 문자열로 구성됩니다.

## 2.3. 이름 (식별자와 키워드)

[`NAME`](../library/token.md#token.NAME "token.NAME") 토큰은 *식별자*, *키워드*, *소프트 키워드*를 나타냅니다.

이름은 다음 문자들로 구성됩니다:

- 대문자와 소문자 (`A-Z`와 `a-z`),
- 밑줄 (`_`),
- 첫 번째 문자로는 나올 수 없는 숫자 (`0`에서 `9`까지), 그리고
- 비 ASCII 문자. 유효한 이름은 “글자류”와 “숫자류” 문자만 포함할 수 있습니다. 자세한 내용은 [이름의 비 ASCII 문자](#lexical-names-nonascii)를 참조하세요.

이름은 적어도 하나의 문자를 포함해야 하지만, 길이의 상한은 없습니다. 케이스는 구분됩니다.

형식적으로, 이름은 다음과 같은 어휘 정의로 기술됩니다:

```

NAME:          name_start name_continue*
name_start:    "a"..."z" | "A"..."Z" | "_" | <non-ASCII character>
name_continue: name_start | "0"..."9"
identifier:    <NAME, except keywords>
```

이 문법과 일치하는 모든 이름이 유효한 것은 아님에 유의하세요. 자세한 내용은 [이름의 비 ASCII 문자](#lexical-names-nonascii)를 참조하세요.

### 2.3.1. 키워드

다음 이름들은 예약어, 즉 언어의 *키워드*로 사용되며, 일반적인 식별자로 사용될 수 없습니다. 여기에 쓰여 있는 것과 정확히 똑같이 써야 합니다:

```text
False      await      else       import     pass
None       break      except     in         raise
True       class      finally    is         return
and        continue   for        lambda     try
as         def        from       nonlocal   while
assert     del        global     not        with
async      elif       if         or         yield
```

### 2.3.2. 소프트 키워드

버전 3.10에 추가.

일부 이름은 특정한 문맥에서만 예약됩니다. 이것을 *소프트 키워드(soft keywords)*라고 합니다:

- [`match`](compound_stmts.md#match) 문에서 사용될 때의 `match`, `case`, `_`.
- [`type`](simple_stmts.md#type) 문에서 사용될 때의 `type`.
- [지연 임포트](simple_stmts.md#lazy-imports) 문에서 [`import`](simple_stmts.md#import)나 [`from`](simple_stmts.md#from) 앞에 사용될 때의 `lazy`.

이들은 특정 문맥에서 문법적으로 키워드로 동작하지만, 이 구분은 토큰화할 때가 아니라 파서 수준에서 이루어집니다.

소프트 키워드이므로, 이러한 이름을 식별자 이름으로 사용하는 기존 코드와의 호환성을 유지하면서 문법에서 사용할 수 있습니다.

버전 3.12에서 변경: `type`은 이제 소프트 키워드입니다.

버전 3.15에서 변경: `lazy`는 이제 소프트 키워드입니다.

### 2.3.3. 식별자의 예약 영역

(키워드와는 별개로) 어떤 부류의 식별자들은 특별한 의미가 있습니다. 이 부류의 식별자들은 시작과 끝의 밑줄 문자 패턴으로 구분됩니다:

**`_*`**
  `from module import *` 에 의해 임포트되지 않습니다.

**`_`**
  [`match`](compound_stmts.md#match) 문 안의 `case` 패턴에서, `_`는 [와일드카드](compound_stmts.md#wildcard-patterns)를 나타내는 [소프트 키워드](#soft-keywords)입니다.

  한편, 대화형 인터프리터는 마지막 평가 결과물을 변수 `_`에 저장합니다. (`print` 와 같은 내장 함수와 함께, [`builtins`](../library/builtins.md#module-builtins "builtins: The module that provides the built-in namespace.") 모듈에 저장됩니다.)

  그 밖의 곳에서, `_`는 일반 식별자입니다. “특별한” 항목의 이름을 짓는 데 자주 사용되지만, 파이썬 자체에 특별한 것은 아닙니다.

  참고

  이름 `_` 은 종종 국제화(internationalization)와 관련되어 사용됩니다. 이 관례에 관해서는 [`gettext`](../library/gettext.md#module-gettext "gettext: Multilingual internationalization services.") 모듈의 문서를 참조하십시오.

  사용되지 않는 변수에도 흔히 사용됩니다.

**`__*__`**
  시스템 정의 이름, 비공식적으로 “던더(dunder)” 이름이라고 알려졌습니다. 이 이름들은 인터프리터와 그 구현(표준 라이브러리를 포함합니다)이 정의합니다. 현재 정의된 시스템 이름은 [특수 메서드 이름들](datamodel.md#specialnames) 섹션과 그 외의 곳에서 논의됩니다. 파이썬의 미래 버전에서는 더 많은 것들이 정의될 가능성이 큽니다. 어떤 문맥에서건, 명시적으로 문서로 만들어진 사용법을 벗어나는 `__*__` 이름의 *모든* 사용은, 경고 없이 손상될 수 있습니다.

**`__*`**
  클래스-비공개 이름. 이 부류의 이름들을 클래스 정의 문맥에서 사용하면 뒤섞인 형태로 변형됩니다. 부모 클래스와 자식 클래스의 “비공개(private)” 어트리뷰트 간의 이름 충돌을 피하기 위함입니다. [식별자 (이름)](expressions.md#atom-identifiers) 섹션을 보세요.

### 2.3.4. 이름의 비 ASCII 문자

비 ASCII 문자를 포함하는 이름은 [위](#identifiers)에서 설명한 규칙과 문법 외에 추가적인 정규화와 검증이 필요합니다. 예를 들어, `ř_1`, `蛇`, `साँप`은 유효한 이름이지만, `r〰2`, `€`, `🐍`은 그렇지 않습니다.

이 절에서는 정확한 규칙을 설명합니다.

모든 이름은 구문 분석 중에 NFKC 정규화 형식([normalization form](https://www.unicode.org/reports/tr15/#Norm_Forms))으로 변환됩니다. 이는 예를 들어, 문자의 일부 활자 변형이 “기본” 형식으로 변환됨을 뜻합니다. 예를 들어, `ﬁⁿₐˡᵢᶻₐᵗᵢᵒₙ`은 `finalization`으로 정규화되므로, 파이썬은 이들을 같은 이름으로 취급합니다:

```python
>>> ﬁⁿₐˡᵢᶻₐᵗᵢᵒₙ = 3
>>> finalization
3
```

참고

정규화는 어휘 수준에서만 수행됩니다. 이름을 *문자열*로 받아들이는 실행 시간 함수는 일반적으로 인자를 정규화하지 않습니다. 예를 들어, 위에서 정의한 변수는 실행 시간에 [`globals()`](../builtins/functions.md#globals "globals") 딕셔너리에서 `globals()["finalization"]`으로 액세스할 수 있지만 `globals()["ﬁⁿₐˡᵢᶻₐᵗᵢᵒₙ"]`으로는 액세스할 수 없습니다.

ASCII로만 된 이름이 글자, 숫자, 밑줄만 포함해야 하고 숫자로 시작할 수 없는 것과 마찬가지로, 유효한 이름은 “글자류” 집합 `xid_start`에 있는 문자로 시작해야 하며, 나머지 문자는 “글자 및 숫자류” 집합 `xid_continue`에 있어야 합니다.

이러한 집합은 유니코드 표준 부속서 [UAX-31](https://www.unicode.org/reports/tr31/)에서 정의한 *XID_Start*와 *XID_Continue* 집합을 기반으로 합니다. 파이썬의 `xid_start`는 추가로 밑줄(`_`)을 포함합니다. 파이썬이 반드시 [UAX-31](https://www.unicode.org/reports/tr31/)을 준수하는 것은 아님에 유의하세요.

유니코드가 정의한 *XID_Start*와 *XID_Continue* 집합에 있는 문자의 비규범적 목록은 유니코드 문자 데이터베이스의 [DerivedCoreProperties.txt](https://www.unicode.org/Public/17.0.0/ucd/DerivedCoreProperties.txt) 파일에서 볼 수 있습니다. 참고로, `xid_*` 집합을 구성하는 규칙은 다음과 같습니다.

집합 `id_start`는 다음의 합집합으로 정의됩니다:

- 유니코드 범주 `<Lu>` - 대문자 (`A`에서 `Z`까지 포함)
- 유니코드 범주 `<Ll>` - 소문자 (`a`에서 `z`까지 포함)
- 유니코드 범주 `<Lt>` - 제목 케이스 글자
- 유니코드 범주 `<Lm>` - 수식 글자
- 유니코드 범주 `<Lo>` - 기타 글자
- 유니코드 범주 `<Nl>` - 글자로 된 숫자
- {`"_"`} - 밑줄
- `<Other_ID_Start>` - 하위 호환성을 지원하기 위해 [PropList.txt](https://www.unicode.org/Public/17.0.0/ucd/PropList.txt)에 명시된 문자 집합

그런 다음 집합 `xid_start`는, 정규화한 결과가 `id_start id_continue*` 형식이 아닌 모든 문자를 제거하여, 이 집합이 NFKC 정규화에 대해 닫혀 있게 만듭니다.

집합 `id_continue`는 다음의 합집합으로 정의됩니다:

- `id_start` (위를 참조하세요)
- 유니코드 범주 `<Nd>` - 십진 숫자 (`0`에서 `9`까지 포함)
- 유니코드 범주 `<Pc>` - 연결 구두점
- 유니코드 범주 `<Mn>` - 공간을 차지하지 않는 표시
- 유니코드 범주 `<Mc>` - 공간을 차지하는 결합 표시
- `<Other_ID_Continue>` - 하위 호환성을 지원하기 위해 [PropList.txt](https://www.unicode.org/Public/17.0.0/ucd/PropList.txt)에 명시된 또 다른 문자 집합

마찬가지로, `xid_continue`는 이 집합이 NFKC 정규화에 대해 닫혀 있게 만듭니다.

유니코드 범주는 [`unicodedata`](../library/unicodedata.md#module-unicodedata "unicodedata: Access the Unicode Database.") 모듈에 포함된 버전의 유니코드 문자 데이터베이스를 사용합니다.

더 보기

- [**PEP 3131**](https://peps.python.org/pep-3131/): 비 ASCII 식별자 지원
- [**PEP 672**](https://peps.python.org/pep-0672/): 파이썬의 유니코드 관련 보안 고려 사항

## 2.4. 리터럴

리터럴(literal)은 몇몇 내장형들의 상숫값을 위한 표기법입니다.

어휘 분석의 관점에서, 파이썬에는 [문자열, 바이트열](#strings) 및 [숫자](#numbers) 리터럴이 있습니다.

다른 “리터럴”은 어휘적으로 [키워드](#keywords)(`None`, `True`, `False`)와 특별한 [줄임표 토큰](#lexical-ellipsis)(`...`)을 사용하여 표시됩니다.

## 2.5. 문자열과 바이트열 리터럴

문자열 리터럴은 작은따옴표(`'`)나 큰따옴표(`"`)로 둘러싸인 텍스트입니다. 예를 들어:

```python
"spam"
'eggs'
```

리터럴을 시작하는 데 사용한 따옴표가 리터럴을 끝내기도 하므로, 문자열 리터럴은 다른 쪽 따옴표만 포함할 수 있습니다(이스케이프 시퀀스는 예외입니다, 아래를 참조하세요). 예를 들어:

```python
'Say "Hello", please.'
"Don't do that!"
```

이 제한을 제외하면, 따옴표 문자(`'` 또는 `"`)의 선택은 리터럴이 구문 분석되는 방식에 영향을 주지 않습니다.

문자열 리터럴 안에서, 역 슬래시(`\`) 문자는 이스케이프 시퀀스(*escape sequence*)를 시작하며, 역 슬래시 다음의 문자에 따라 특별한 의미를 갖습니다. 예를 들어, `\"`는 큰따옴표 문자를 나타내며, 문자열을 끝내지 *않습니다*:

```pycon
>>> print("Say \"Hello\" to everyone!")
Say "Hello" to everyone!
```

이러한 시퀀스의 전체 목록과 자세한 내용은 아래의 [이스케이프 시퀀스](#escape-sequences)를 참조하세요.

### 2.5.1. 삼중 따옴표 문자열

문자열은 세 개의 작은따옴표나 큰따옴표로 짝지은 묶음으로 둘러쌀 수도 있습니다. 이를 일반적으로 삼중 따옴표 문자열(*triple-quoted strings*)이라고 합니다:

```python
"""This is a triple-quoted string."""
```

삼중 따옴표 리터럴에서는, 이스케이프되지 않은 따옴표가 허용됩니다(그리고 유지됩니다). 다만 시작할 때 사용한 것과 같은 종류(`'` 또는 `"`)의 이스케이프되지 않은 따옴표 세 개가 연달아 나오면 리터럴이 끝납니다:

```python
"""This string has "quotes" inside."""
```

이스케이프되지 않은 줄 바꿈도 허용되고 유지됩니다:

```python
'''This triple-quoted string
continues on the next line.'''
```

### 2.5.2. 문자열 접두어

문자열 리터럴에는 리터럴의 내용이 구문 분석되는 방식에 영향을 주는 선택적인 접두어(*prefix*)가 있을 수 있습니다, 예를 들어:

```python
b"data"
f'{result=}'
```

허용되는 접두어는 다음과 같습니다:

- `b`: [바이트열 리터럴](#bytes-literal)
- `r`: [날 문자열](#raw-strings)
- `f`: [포맷 문자열 리터럴](#f-strings) (“f-문자열”)
- `t`: [템플릿 문자열 리터럴](#t-strings) (“t-문자열”)
- `u`: 효과 없음 (하위 호환성을 위해 허용됩니다)

각 유형에 대한 자세한 내용은 링크된 절을 참조하세요.

접두어는 케이스를 구분하지 않습니다(예를 들어, ‘`B`’는 ‘`b`’와 똑같이 동작합니다). ‘`r`’ 접두어는 ‘`f`’, ‘`t`’ 또는 ‘`b`’와 결합할 수 있으므로, ‘`fr`’, ‘`rf`’, ‘`tr`’, ‘`rt`’, ‘`br`’, ‘`rb`’도 유효한 접두어입니다.

버전 3.3에 추가: 날 바이트열 리터럴의 `'br'` 와 같은 의미가 있는 `'rb'` 접두어가 추가되었습니다.

파이썬 2.x 와 3.x 에서 동시에 지원하는 코드들의 유지보수를 단순화하기 위해 예전에 사용되던 유니코드 리터럴 (`u'value'`)이 다시 도입되었습니다. 자세한 정보는 [**PEP 414**](https://peps.python.org/pep-0414/) 에 나옵니다.

### 2.5.3. 형식 문법

[“f-문자열”](#f-strings)과 [“t-문자열”](#t-strings)을 제외한 문자열 리터럴은 다음과 같은 어휘 정의로 기술됩니다.

이러한 정의는 [부정적 전방 탐색](introduction.md#lexical-lookaheads)(`!`)을 사용하여 종료 따옴표가 리터럴을 끝낸다는 것을 나타냅니다.

```

STRING:          [stringprefix] (stringcontent)
stringprefix:    <("r" | "u" | "b" | "br" | "rb"), case-insensitive>
stringcontent:
   | "'''" ( !"'''" longstringitem)* "'''"
   | '"""' ( !'"""' longstringitem)* '"""'
   | "'" ( !"'" stringitem)* "'"
   | '"' ( !'"' stringitem)* '"'
stringitem:      stringchar | stringescapeseq
stringchar:      <any source_character, except backslash and newline>
longstringitem:  stringitem | newline
stringescapeseq: "\" <any source_character>
```

모든 어휘 정의에서처럼, 공백이 의미를 가짐에 유의하세요. 특히, 접두어(있다면) 바로 다음에 시작 따옴표가 와야 합니다.

### 2.5.4. 이스케이프 시퀀스

‘`r`’이나 ‘`R`’ 접두어가 붙지 않은 이상, 문자열과 바이트열 리터럴의 이스케이프 시퀀스는 표준 C에서 사용되는 것과 비슷한 규칙에 따라 해석됩니다. 인식되는 이스케이프 시퀀스는 다음과 같습니다:

| 이스케이프 시퀀스 | 의미 |
| --- | --- |
| `\`<newline> | [무시되는 줄의 끝](#string-escape-ignore) |
| `\\` | [Backslash](#string-escape-escaped-char) |
| `\'` | [작은따옴표](#string-escape-escaped-char) |
| `\"` | [큰따옴표](#string-escape-escaped-char) |
| `\a` | ASCII 벨 (BEL) |
| `\b` | ASCII 백스페이스 (BS) |
| `\f` | ASCII 폼 피드 (FF) |
| `\n` | ASCII 라인 피드 (LF) |
| `\r` | ASCII 캐리지 리턴 (CR) |
| `\t` | ASCII 가로 탭 (TAB) |
| `\v` | ASCII 세로 탭 (VT) |
| `\ooo` | [8진수 문자](#string-escape-oct) |
| `\xhh` | [16진수 문자](#string-escape-hex) |
| `\N{name}` | [이름 붙은 유니코드 문자](#string-escape-named) |
| `\uxxxx` | [16진수 유니코드 문자](#string-escape-long-hex) |
| `\Uxxxxxxxx` | [16진수 유니코드 문자](#string-escape-long-hex) |

#### 2.5.4.1. 무시되는 줄의 끝

줄의 끝에 역 슬래시를 추가하여 줄 바꿈을 무시할 수 있습니다:

```python
>>> 'This string will not include \
... backslashes or newline characters.'
'This string will not include backslashes or newline characters.'
```

[삼중 따옴표 문자열](#strings)이나, 괄호와 [문자열 리터럴 이어붙이기](expressions.md#string-concatenation)를 사용하여 같은 결과를 얻을 수 있습니다.

#### 2.5.4.2. 이스케이프된 문자

[날](#raw-strings) 문자열이 아닌 파이썬 문자열 리터럴에 역 슬래시를 포함하려면, 두 번 써야 합니다. `\\` 이스케이프 시퀀스는 하나의 역 슬래시 문자를 나타냅니다:

```python
>>> print('C:\\Program Files')
C:\Program Files
```

마찬가지로, `\'`와 `\"` 시퀀스는 각각 작은따옴표와 큰따옴표 문자를 나타냅니다:

```python
>>> print('\' and \"')
' and "
```

#### 2.5.4.3. 8진수 문자

시퀀스 `\ooo`는 8진(밑이 8) 값이 *ooo*인 *문자*를 나타냅니다:

```python
>>> '\120'
'P'
```

최대 세 개의 8진 숫자(0에서 7까지)가 허용됩니다.

바이트열 리터럴에서, *문자*는 주어진 값을 가진 *바이트*를 뜻합니다. 문자열 리터럴에서는, 주어진 값을 가진 유니코드 문자를 뜻합니다.

버전 3.11에서 변경: 값이 `0o377`(255)보다 큰 8진수 이스케이프는 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")을 만듭니다.

버전 3.12에서 변경: 값이 `0o377`(255)보다 큰 8진수 이스케이프는 [`SyntaxWarning`](../builtins/exceptions.md#SyntaxWarning "SyntaxWarning")을 만듭니다. 향후 파이썬 버전에서는 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError")를 발생시킬 것입니다.

#### 2.5.4.4. 16진수 문자

시퀀스 `\xhh`는 16진(밑이 16) 값이 *hh*인 *문자*를 나타냅니다:

```python
>>> '\x50'
'P'
```

표준 C와는 달리, 정확히 두 개의 16진수가 제공되어야 합니다.

바이트열 리터럴에서, *문자*는 주어진 값을 가진 *바이트*를 뜻합니다. 문자열 리터럴에서는, 주어진 값을 가진 유니코드 문자를 뜻합니다.

#### 2.5.4.5. 이름 붙은 유니코드 문자

시퀀스 `\N{name}`은 주어진 *name*을 가진 유니코드 문자를 나타냅니다:

```python
>>> '\N{LATIN CAPITAL LETTER P}'
'P'
>>> '\N{SNAKE}'
'🐍'
```

이 시퀀스는 [바이트열 리터럴](#bytes-literal)에 나올 수 없습니다.

버전 3.3에서 변경: [이름 별칭](https://www.unicode.org/Public/17.0.0/ucd/NameAliases.txt)에 대한 지원이 추가되었습니다.

#### 2.5.4.6. 16진수 유니코드 문자

이러한 시퀀스 `\uxxxx`와 `\Uxxxxxxxx`는 주어진 16진(밑이 16) 값을 가진 유니코드 문자를 나타냅니다. `\u`에는 정확히 네 개의 숫자가 필요하고, `\U`에는 정확히 여덟 개의 숫자가 필요합니다. 후자는 모든 유니코드 문자를 인코딩할 수 있습니다.

```pycon
>>> '\u1234'
'ሴ'
>>> '\U0001f40d'
'🐍'
```

이러한 시퀀스는 [바이트열 리터럴](#bytes-literal)에 나올 수 없습니다.

#### 2.5.4.7. 인식되지 않는 이스케이프 시퀀스

표준 C와 달리, 인식되지 않는 모든 이스케이프 시퀀스는 변경되지 않은 채로 문자열에 남습니다. 즉, *역 슬래시가 결과에 남습니다*:

```python
>>> print('\q')
\q
>>> list('\q')
['\\', 'q']
```

바이트열 리터럴의 경우, 문자열 리터럴에서만 인식되는 이스케이프 시퀀스(`\N...`, `\u...`, `\U...`)는 인식되지 않는 이스케이프의 범주에 들어감에 유의하세요.

버전 3.6에서 변경: 인식되지 않는 이스케이프 시퀀스는 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")을 만듭니다.

버전 3.12에서 변경: 인식되지 않는 이스케이프 시퀀스는 [`SyntaxWarning`](../builtins/exceptions.md#SyntaxWarning "SyntaxWarning")을 만듭니다. 향후 파이썬 버전에서는 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError")를 발생시킬 것입니다.

### 2.5.5. 바이트열 리터럴

바이트열 리터럴(*Bytes literals*)은 항상 ‘`b`’나 ‘`B`’가 앞에 붙습니다. [`str`](../builtins/stdtypes.md#str "str") 형 대신 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 형의 인스턴스를 만듭니다. ASCII 문자만 포함할 수 있으며, 숫자 값이 128 이상인 바이트는 이스케이프 시퀀스(보통 [16진수 문자](#string-escape-hex)나 [8진수 문자](#string-escape-oct))로 표현해야 합니다:

```pycon
>>> b'\x89PNG\r\n\x1a\n'
b'\x89PNG\r\n\x1a\n'
>>> list(b'\x89PNG\r\n\x1a\n')
[137, 80, 78, 71, 13, 10, 26, 10]
```

마찬가지로, 0 바이트는 이스케이프 시퀀스(보통 `\0`이나 `\x00`)를 사용하여 표현해야 합니다.

### 2.5.6. 날 문자열 리터럴

문자열과 바이트열 리터럴 모두 선택적으로 ‘`r`’이나 ‘`R`’ 글자를 앞에 붙일 수 있습니다. 이러한 구조를 각각 날 문자열 리터럴(*raw string literals*)과 날 바이트열 리터럴(*raw bytes literals*)이라고 하는데, 역 슬래시를 리터럴 문자로 취급합니다. 결과적으로, 날 문자열 리터럴에서, [이스케이프 시퀀스](#escape-sequences)는 특별하게 처리되지 않습니다:

```pycon
>>> r'\d{4}-\d{2}-\d{2}'
'\\d{4}-\\d{2}-\\d{2}'
```

날 리터럴에서 조차, 따옴표는 역 슬래시로 이스케이프 됩니다. 하지만 역 슬래시가 결과에 남게 됩니다; 예를 들어, `r"\""` 는 올바른 문자열 리터럴인데, 두 개의 문자가 들어있습니다: 역 슬래시와 큰따옴표; `r"\"` 는 올바른 문자열 리터럴이 아닙니다 (날 문자열조차 홀수개의 역 슬래시로 끝날 수 없습니다.). 좀 더 명확하게 말하자면, 날 리터럴은 하나의 역 슬래시로 끝날 수 없습니다(역 슬래시가 뒤에 오는 따옴표를 이스케이프 시키기 때문입니다). 역 슬래시와 바로 뒤에 오는 개행문자는 줄 결합이 *아니라* 리터럴에 포함되는 두 개의 문자로 인식됨에 주의해야 합니다.

### 2.5.7. 포맷 문자열 리터럴

버전 3.6에 추가.

버전 3.7에서 변경: [`await`](expressions.md#await)와 [`async for`](compound_stmts.md#async-for)를 f-문자열 안의 표현식에서 사용할 수 있습니다.

버전 3.8에서 변경: 디버그 지정자(`=`)가 추가되었습니다

버전 3.12에서 변경: f-문자열 안의 표현식에 대한 많은 제한이 제거되었습니다. 특히, 중첩된 문자열, 주석, 역 슬래시가 이제 허용됩니다.

포맷 문자열 리터럴(*formatted string literal*) 또는 f-문자열(*f-string*)은 ‘`f`’나 ‘`F`’를 앞에 붙인 문자열 리터럴입니다. 다른 문자열 리터럴과 달리, f-문자열은 상숫값을 갖지 않습니다. 중괄호 `{}`로 구분된 *치환 필드(replacement fields)*를 포함할 수 있습니다. 치환 필드는 실행 시간에 평가되는 표현식을 포함합니다. 예를 들어:

```python
>>> who = 'nobody'
>>> nationality = 'Spanish'
>>> f'{who.title()} expects the {nationality} Inquisition!'
'Nobody expects the Spanish Inquisition!'
```

치환 필드 밖에 있는 이중 중괄호(`{{` 또는 `}}`)는 모두 해당하는 단일 중괄호로 치환됩니다:

```python
>>> print(f'{{...}}')
{...}
```

치환 필드 밖의 다른 문자는 일반 문자열 리터럴에서처럼 취급됩니다. 이는 이스케이프 시퀀스가 디코딩되고(리터럴이 날 문자열로도 표시된 경우는 제외), 삼중 따옴표 f-문자열에서 줄 바꿈이 가능함을 뜻합니다:

```python
>>> name = 'Galahad'
>>> favorite_color = 'blue'
>>> print(f'{name}:\t{favorite_color}')
Galahad:       blue
>>> print(rf"C:\Users\{name}")
C:\Users\Galahad
>>> print(f'''Three shall be the number of the counting
... and the number of the counting shall be three.''')
Three shall be the number of the counting
and the number of the counting shall be three.
```

포맷 문자열 리터럴의 표현식은 일반 파이썬 표현식처럼 취급됩니다. 각 표현식은 포맷 문자열 리터럴이 나오는 문맥에서, 왼쪽에서 오른쪽 순서로 평가됩니다. 빈 표현식은 허용되지 않으며, [`lambda`](expressions.md#lambda)와 대입 표현식 `:=`는 모두 명시적인 괄호로 둘러싸야 합니다:

```python
>>> f'{(half := 1/2)}, {half * 42}'
'0.5, 21.0'
```

치환 필드 안에서 바깥 f-문자열의 따옴표 유형을 다시 사용하는 것이 허용됩니다:

```python
>>> a = dict(x=2)
>>> f"abc {a["x"]} def"
'abc 2 def'
```

역 슬래시도 치환 필드에서 허용되며, 다른 문맥에서와 같은 방식으로 평가됩니다:

```python
>>> a = ["a", "b", "c"]
>>> print(f"List a contains:\n{"\n".join(a)}")
List a contains:
a
b
c
```

f-문자열을 중첩할 수 있습니다:

```python
>>> name = 'world'
>>> f'Repeated:{f' hello {name}' * 3}'
'Repeated: hello world hello world hello world'
```

이식성 있는 파이썬 프로그램은 5단계를 넘는 중첩을 사용하지 말아야 합니다.

CPython은 f-문자열의 중첩을 제한하지 않습니다.

치환 표현식은 단일 따옴표와 삼중 따옴표 f-문자열 모두에서 줄 바꿈을 포함할 수 있으며, 주석도 포함할 수 있습니다. 치환 필드 안에서 `#` 다음에 오는 모든 것은 주석입니다(닫는 중괄호와 따옴표도 그렇습니다). 이는 주석이 있는 치환 필드를 다른 줄에서 닫아야 함을 뜻합니다:

```text
>>> a = 2
>>> f"abc{a  # This comment  }"  continues until the end of the line
...       + 3}"
'abc5'
```

표현식 다음에, 치환 필드는 선택적으로 다음을 포함할 수 있습니다:

- *디버그 지정자(debug specifier)*: 등호(`=`)로, 선택적으로 한쪽이나 양쪽을 공백으로 둘러쌀 수 있습니다.
- *변환 지정자(conversion specifier)*: `!s`, `!r` 또는 `!a`.
- 콜론(`:`)을 앞에 붙인 *포맷 지정자(format specifier)*.

이러한 필드가 평가되는 방식에 대한 자세한 내용은 [표준 라이브러리의 f-문자열 절](../builtins/stdtypes.md#stdtypes-fstrings)을 참조하세요.

그 절에서 설명하듯이, *포맷 지정자*는 치환 필드의 값을 포맷하기 위해 [`format()`](../builtins/functions.md#format "format") 함수의 두 번째 인자로 전달됩니다. 예를 들어, [포맷 명세 미니 언어](../library/string.md#formatspec)를 사용하여 필드 너비와 채움 문자를 지정하는 데 사용할 수 있습니다:

```python
>>> number = 14.3
>>> f'{number:20.7f}'
'          14.3000000'
```

최상위 포맷 지정자는 중첩된 치환 필드를 포함할 수 있습니다:

```python
>>> field_size = 20
>>> precision = 7
>>> f'{number:{field_size}.{precision}f}'
'          14.3000000'
```

이러한 중첩된 필드는 자체적인 변환 필드와 [포맷 지정자](../library/string.md#formatspec)를 포함할 수 있습니다:

```python
>>> number = 3
>>> f'{number:{field_size}}'
'                   3'
>>> f'{number:{field_size:05}}'
'00000000000000000003'
```

그러나 이러한 중첩된 필드는 더 깊이 중첩된 치환 필드를 포함할 수 없습니다.

포맷 문자열 리터럴은 표현식을 포함하지 않더라도 [독스트링](../glossary.md#term-docstring)으로 사용할 수 없습니다:

```python
>>> def foo():
...     f"Not a docstring"
...
>>> print(foo.__doc__)
None
```

더 보기

- [**PEP 498**](https://peps.python.org/pep-0498/): 리터럴 문자열 보간
- [**PEP 701**](https://peps.python.org/pep-0701/): f-문자열의 문법적 형식화
- 관련된 포맷 문자열 메커니즘을 사용하는 [`str.format()`](../builtins/stdtypes.md#str.format "str.format").

### 2.5.8. t-문자열

버전 3.14에 추가.

템플릿 문자열 리터럴(*template string literal*) 또는 t-문자열(*t-string*)은 ‘`t`’나 ‘`T`’를 앞에 붙인 문자열 리터럴입니다. 이러한 문자열은 [포맷 문자열 리터럴](#f-strings)과 같은 문법 규칙을 따릅니다. 평가 규칙의 차이점은 [표준 라이브러리의 t-문자열 절](../builtins/stdtypes.md#stdtypes-tstrings)을 참조하세요

### 2.5.9. f-문자열의 형식 문법

f-문자열은 일부는 [`FSTRING_START`](../library/token.md#token.FSTRING_START "token.FSTRING_START"), [`FSTRING_MIDDLE`](../library/token.md#token.FSTRING_MIDDLE "token.FSTRING_MIDDLE"), [`FSTRING_END`](../library/token.md#token.FSTRING_END "token.FSTRING_END") 토큰을 만드는 [어휘 분석기](../glossary.md#term-lexical-analyzer)가, 일부는 치환 필드의 표현식을 처리하는 파서가 처리합니다. 작업이 나뉘는 정확한 방식은 CPython 구현 세부 사항입니다.

이에 따라, f-문자열 문법은 [어휘 정의와 문법 정의](introduction.md#notation-lexical-vs-syntactic)가 섞여 있습니다.

다음 상황에서는 공백이 의미를 갖습니다:

- [`FSTRING_START`](../library/token.md#token.FSTRING_START "token.FSTRING_START")에는 (접두어와 따옴표 사이에) 공백이 있을 수 없습니다.
- [`FSTRING_MIDDLE`](../library/token.md#token.FSTRING_MIDDLE "token.FSTRING_MIDDLE")의 공백은 리터럴 문자열 내용의 일부입니다.
- `fstring_replacement_field`에서, `f_debug_specifier`가 있으면, 여는 중괄호 다음부터 `f_debug_specifier`까지의 모든 공백과 `f_debug_specifier` 바로 다음의 공백은 표현식의 일부로 유지됩니다.

  표현식은 토큰화 단계에서 처리되지 않습니다. `{` 토큰과 `=` 다음 토큰의 위치를 사용하여 소스 코드에서 가져옵니다.

`FSTRING_MIDDLE` 정의는 [부정적 전방 탐색](introduction.md#lexical-lookaheads)(`!`)을 사용하여 특수 문자(역 슬래시, 줄 바꿈, `{`, `}`)와 시퀀스(`f_quote`)를 나타냅니다.

```

fstring:    FSTRING_START fstring_middle* FSTRING_END

FSTRING_START:      fstringprefix ("'" | '"' | "'''" | '"""')
FSTRING_END:        f_quote
fstringprefix:      <("f" | "fr" | "rf"), case-insensitive>
f_debug_specifier:  '='
f_quote:            <the quote character(s) used in FSTRING_START>

fstring_middle:
   | fstring_replacement_field
   | FSTRING_MIDDLE
FSTRING_MIDDLE:
   | (!"\" !newline !'{' !'}' !f_quote) source_character
   | stringescapeseq
   | "{{"
   | "}}"
   | <newline, in triple-quoted f-strings only>
fstring_replacement_field:
   | '{' f_expression [f_debug_specifier] [fstring_conversion]
         [fstring_full_format_spec] '}'
fstring_conversion:
   | "!" ("s" | "r" | "a")
fstring_full_format_spec:
   | ':' fstring_format_spec*
fstring_format_spec:
   | FSTRING_MIDDLE
   | fstring_replacement_field
f_expression:
   | ','.(conditional_expression | "*" or_expr)+ [","]
   | yield_expression
```

참고

위 문법 조각에서, `f_quote`와 `FSTRING_MIDDLE` 규칙은 문맥에 의존합니다. 즉, 가장 가까이에서 둘러싸는 `fstring`의 `FSTRING_START` 내용에 의존합니다.

이 틀에서 더 전통적인 형식 문법을 구성하는 것은 독자를 위한 연습 문제로 남겨 둡니다.

t-문자열의 문법은 f-문자열의 문법과 같지만, 규칙과 토큰 이름의 시작 부분과 접두어에 *f* 대신 *t*를 사용합니다.

```

tstring:    TSTRING_START tstring_middle* TSTRING_END

<rest of the t-string grammar is omitted; see above>
```

## 2.6. 숫자 리터럴

[`NUMBER`](../library/token.md#token.NUMBER "token.NUMBER") 토큰은 숫자 리터럴을 나타내며, 정수, 부동 소수점 수, 허수의 세 가지 유형이 있습니다.

```

NUMBER: integer | floatnumber | imagnumber
```

숫자 리터럴의 숫자 값은 각각 [`int`](../builtins/functions.md#int "int"), [`float`](../builtins/functions.md#float "float") 또는 [`complex`](../builtins/functions.md#complex "complex") 클래스 생성자에 문자열로 전달한 것과 같습니다. 이러한 생성자에 유효한 모든 입력이 유효한 리터럴이기도 한 것은 아님에 유의하세요.

숫자 리터럴은 부호를 포함하지 않습니다. `-1` 같은 구문은 사실 단항 연산자 ‘`-`‘와 리터럴 `1`로 구성된 표현식입니다.

### 2.6.1. 정수 리터럴

정수 리터럴은 정수를 나타냅니다. 예를 들어:

```python
7
3
2147483647
```

[정수 문자열 변환 길이 제한](../builtins/stdtypes.md#int-max-str-digits)(기본적으로 4300자리)을 통해 십진 정수 리터럴의 길이에 제한이 있습니다. 2진, 8진 또는 16진을 사용하면 사용 가능한 메모리에 저장할 수 있는 것 외에는 제한이 없습니다:

```python
7922816251426433759354395033679228162514264337593543950336
```

가독성을 높이기 위해 밑줄로 숫자를 묶을 수 있으며, 리터럴의 숫자 값을 결정할 때 밑줄은 무시됩니다. 예를 들어, 다음 리터럴들은 동등합니다:

```python
100_000_000_000
100000000000
1_00_00_00_00_000
```

밑줄은 숫자 사이에만 나올 수 있습니다. 예를 들어, `_123`, `321_`, `123__321`은 유효한 리터럴이 *아닙니다*.

정수는 접두어 `0b`, `0o`, `0x`를 사용하여 각각 2진(밑이 2), 8진(밑이 8), 16진(밑이 16)으로 지정할 수 있습니다. 10에서 15까지의 16진 숫자는 케이스 구분 없이 글자 `A`-`F`로 표현됩니다. 예를 들어:

```python
0b100110111
0b_1110_0101
0o177
0o377
0xdeadbeef
0xDead_Beef
```

밑 지정자 다음에 밑줄이 올 수 있습니다. 예를 들어, `0x_1f`는 유효한 리터럴이지만, `0_x1f`와 `0x__1f`는 그렇지 않습니다.

0이 아닌 십진수에서 선행 0은 허용되지 않습니다. 예를 들어, `0123`은 유효한 리터럴이 아닙니다. 이것은 버전 3.0 이전의 파이썬이 사용했던 C 스타일의 8진수 리터럴과의 모호함을 없애기 위한 것입니다.

형식적으로, 정수 리터럴은 다음과 같은 어휘 정의로 기술됩니다:

```

integer:      decinteger | bininteger | octinteger | hexinteger | zerointeger
decinteger:   nonzerodigit (["_"] digit)*
bininteger:   "0" ("b" | "B") (["_"] bindigit)+
octinteger:   "0" ("o" | "O") (["_"] octdigit)+
hexinteger:   "0" ("x" | "X") (["_"] hexdigit)+
zerointeger:  "0"+ (["_"] "0")*
nonzerodigit: "1"..."9"
digit:        "0"..."9"
bindigit:     "0" | "1"
octdigit:     "0"..."7"
hexdigit:     digit | "a"..."f" | "A"..."F"
```

버전 3.6에서 변경: 리터럴에서 숫자들의 그룹을 표현할 목적으로 밑줄을 허락합니다.

### 2.6.2. 실수 리터럴

`3.14`나 `1.5` 같은 부동 소수점(float) 리터럴은 [실수의 근삿값](datamodel.md#datamodel-float)을 나타냅니다.

이들은 *정수* 부분과 *소수* 부분으로 구성되며, 각각은 십진 숫자로 이루어집니다. 두 부분은 소수점 `.`으로 구분됩니다:

```python
2.71828
4.0
```

정수 리터럴과 달리, 선행 0이 허용됩니다. 예를 들어, `077.010`은 올바르며, `77.01`과 같은 수를 나타냅니다.

정수 리터럴에서처럼, 가독성을 돕기 위해 숫자 사이에 하나의 밑줄이 나올 수 있습니다:

```python
96_485.332_123
3.14_15_93
```

이 부분 중 하나는 비어 있을 수 있지만, 둘 다 비어 있을 수는 없습니다. 예를 들어:

```python
10.  # (equivalent to 10.0)
.001  # (equivalent to 0.001)
```

선택적으로, 정수 부분과 소수 부분 다음에 *지수(exponent)*가 올 수 있습니다. 지수는 글자 `e`나 `E` 다음에, 선택적인 부호 `+`나 `-`, 그리고 정수 및 소수 부분과 같은 형식의 숫자가 오는 것입니다. `e`나 `E`는 “곱하기 10의 거듭제곱”을 나타냅니다:

```python
1.0e3  # (represents 1.0×10³, or 1000.0)
1.166e-5  # (represents 1.166×10⁻⁵, or 0.00001166)
6.02214076e+23  # (represents 6.02214076×10²³, or 602214076000000000000000.)
```

정수 부분과 지수 부분만 있는 float에서는, 소수점을 생략할 수 있습니다:

```python
1e3  # (equivalent to 1.e3 and 1.0e3)
0e0  # (equivalent to 0.)
```

형식적으로, 부동 소수점 리터럴은 다음과 같은 어휘 정의로 기술됩니다:

```

floatnumber:
   | digitpart "." [digitpart] [exponent]
   | "." digitpart [exponent]
   | digitpart exponent
digitpart: digit (["_"] digit)*
exponent:  ("e" | "E") ["+" | "-"] digitpart
```

버전 3.6에서 변경: 리터럴에서 숫자들의 그룹을 표현할 목적으로 밑줄을 허락합니다.

### 2.6.3. 허수 리터럴

파이썬에는 [복소수](../builtins/stdtypes.md#typesnumeric) 객체가 있지만, 복소수 리터럴은 없습니다. 대신, *허수 리터럴(imaginary literals)*이 실수부가 0인 복소수를 나타냅니다.

예를 들어, 수학에서 복소수 3+4.2*i*는 실수 3에 허수 4.2*i*를 더한 것으로 씁니다. 파이썬은 비슷한 문법을 사용하지만, 허수 단위를 *i* 대신 `j`로 씁니다:

```python
3+4.2j
```

이것은 [정수 리터럴](#integers) `3`, [연산자](#operators) ‘`+`’, [허수 리터럴](#imaginary) `4.2j`로 구성된 표현식입니다. 이들은 세 개의 별도 토큰이므로, 사이에 공백이 허용됩니다:

```python
3 + 4.2j
```

각 토큰 *안*에서는 공백이 허용되지 않습니다. 특히, `j` 접미사는 그 앞의 숫자와 떨어져 있을 수 없습니다.

`j` 앞의 숫자는 부동 소수점 리터럴과 같은 문법을 갖습니다. 따라서, 다음은 유효한 허수 리터럴입니다:

```python
4.2j
3.14j
10.j
.001j
1e100j
3.14e-10j
3.14_15_93j
```

부동 소수점 리터럴과 달리, 허수에 정수 부분만 있으면 소수점을 생략할 수 있습니다. 숫자는 여전히 정수가 아닌 부동 소수점 수로 평가됩니다:

```python
10j
0j
1000000000000000000000000j   # equivalent to 1e+24j
```

`j` 접미사는 케이스를 구분하지 않습니다. 즉, 대신 `J`를 사용할 수 있습니다:

```python
3.14J   # 3.14j 와 동등합니다
```

형식적으로, 허수 리터럴은 다음과 같은 어휘 정의로 기술됩니다:

```

imagnumber: (floatnumber | digitpart) ("j" | "J")
```

## 2.7. 연산자와 구분자

다음 문법은 연산자(*operator*)와 구분자(*delimiter*) 토큰, 즉 일반적인 [`OP`](../library/token.md#token.OP "token.OP") 토큰 유형을 정의합니다. [이러한 토큰과 그 이름의 목록](../library/token.md#token-operators-delimiters)은 `token` 모듈 설명서에도 있습니다.

```

OP:
   | assignment_operator
   | bitwise_operator
   | comparison_operator
   | enclosing_delimiter
   | other_delimiter
   | arithmetic_operator
   | "..."
   | other_op

assignment_operator:   "+=" | "-=" | "*=" | "**=" | "/="  | "//=" | "%=" |
                       "&=" | "|=" | "^=" | "<<=" | ">>=" | "@="  | ":="
bitwise_operator:      "&"  | "|"  | "^"  | "~"   | "<<"  | ">>"
comparison_operator:   "<=" | ">=" | "<"  | ">"   | "=="  | "!="
enclosing_delimiter:   "("  | ")"  | "["  | "]"   | "{"   | "}"
other_delimiter:       ","  | ":"  | "!"  | ";"   | "="   | "->"
arithmetic_operator:   "+"  | "-"  | "**" | "*"   | "//"  | "/"   | "%"
other_op:              "."  | "@"
```

참고

일반적으로, *연산자*는 [표현식](expressions.md#expressions)을 결합하는 데 사용되고, *구분자*는 다른 목적으로 쓰입니다. 그러나 두 범주 사이에 명확하고 형식적인 구분은 없습니다.

일부 토큰은 사용법에 따라 연산자나 구분자로 쓰일 수 있습니다. 예를 들어, `*`는 곱셈 연산자이면서 시퀀스 언패킹에 사용되는 구분자이고, `@`는 행렬 곱셈이면서 데코레이터를 시작하는 구분자입니다.

일부 토큰은 구분이 명확하지 않습니다. 예를 들어, 어떤 사람들은 `.`, `\ (`, `)`를 구분자로 간주하지만, 다른 사람들은 [`getattr()`](../builtins/functions.md#getattr "getattr") 연산자와 함수 호출 연산자로 봅니다.

`and`, `or`, `not in` 같은 파이썬의 일부 연산자는 “기호”(연산자 토큰) 대신 [키워드](#keywords) 토큰을 사용합니다.

세 개의 연속된 마침표(`...`) 시퀀스는 [`Ellipsis`](../builtins/constants.md#Ellipsis "Ellipsis") 리터럴이라는 특별한 의미를 갖습니다.
