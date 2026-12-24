<!-- 원문: https://docs.python.org/3.15/library/token.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `token` — 파이썬 구문 분석 트리에 사용되는 상수

**소스 코드:** [Lib/token.py](https://github.com/python/cpython/tree/3.15/Lib/token.py)

---

이 모듈은 구문 분석 트리의 말단 노드의 숫자 값을 나타내는 상수를 제공합니다 (터미널 토큰). 언어 문법의 문맥에서 이름의 정의는 파이썬 배포판의 `Grammar/Tokens` 파일을 참조하십시오. 이름이 매핑되는 특정 숫자 값은 파이썬 버전 간에 변경될 수 있습니다.

이 모듈은 숫자 코드에서 이름으로의 매핑과 몇몇 함수도 제공합니다. 이 함수는 파이썬 C 헤더 파일의 정의를 반영합니다.

토큰의 값은 토크나이저 옵션에 따라 달라질 수 있음에 유의하십시오. 예를 들어, `"+"` 토큰은 [`PLUS`](#token.PLUS "token.PLUS")나 [`OP`](#token.OP "token.OP")로 보고될 수 있고, `"match"` 토큰은 [`NAME`](#token.NAME "token.NAME")이나 [`SOFT_KEYWORD`](#token.SOFT_KEYWORD "token.SOFT_KEYWORD")일 수 있습니다.

**token.tok_name**
  이 모듈에 정의된 상수의 숫자 값을 다시 이름 문자열로 매핑하여 사람이 읽을 수 있는 구문 분석 트리 표현을 생성할 수 있도록 하는 딕셔너리.

**token.ISTERMINAL(*x*)**
  터미널 토큰값이면 `True`를 반환합니다.

**token.ISNONTERMINAL(*x*)**
  비 터미널 토큰값이면 `True`를 반환합니다.

**token.ISEOF(*x*)**
  *x*가 입력의 마지막을 나타내는 표시면 `True`를 반환합니다.

토큰 상수는 다음과 같습니다:

**token.NAME**
  [식별자나 키워드](../reference/lexical_analysis.md#identifiers)를 나타내는 토큰값.

**token.NUMBER**
  [숫자 리터럴](../reference/lexical_analysis.md#numbers)을 나타내는 토큰값

**token.STRING**
  [포맷 문자열 리터럴](../reference/lexical_analysis.md#f-strings)을 제외한 [문자열이나 바이트열 리터럴](../reference/lexical_analysis.md#strings)을 나타내는 토큰값. 토큰 문자열은 해석되지 않습니다: 둘러싸는 따옴표와 접두사(있다면)를 포함합니다; 역슬래시는 이스케이프 시퀀스를 처리하지 않고 있는 그대로 포함됩니다.

**token.OP**
  [연산자](../reference/lexical_analysis.md#operators)나 [구분자](../reference/lexical_analysis.md#delimiters)를 나타내는 일반적인 토큰값.

  이 값은 [`tokenize`](tokenize.md#module-tokenize "tokenize: Lexical scanner for Python source code.") 모듈에서만 보고됩니다. 내부적으로, 토크나이저는 대신 [정확한 토큰 유형](#token-operators-delimiters)을 사용합니다.

**token.COMMENT**
  주석을 나타내는 데 사용되는 토큰값. 구문 분석기는 `COMMENT` 토큰을 무시합니다.

**token.NEWLINE**
  [논리적 줄](../reference/lexical_analysis.md#logical-lines)의 끝을 나타내는 토큰값.

**token.NL**
  비종결 줄넘김을 나타내는데 사용되는 토큰값. `NL` 토큰은 코드의 논리적 줄이 여러 물리적 줄로 이어질 때 생성됩니다. 구문 분석기는 `NL` 토큰을 무시합니다.

**token.INDENT**
  [들여쓰기 된 블록](../reference/lexical_analysis.md#indentation)의 시작을 나타내기 위해 [논리적 줄](../reference/lexical_analysis.md#logical-lines)의 처음에 사용되는 토큰값.

**token.DEDENT**
  [들여쓰기 된 블록](../reference/lexical_analysis.md#indentation)의 끝을 나타내기 위해 [논리적 줄](../reference/lexical_analysis.md#logical-lines)의 처음에 사용되는 토큰값.

**token.FSTRING_START**
  [f-문자열 리터럴](../reference/lexical_analysis.md#f-strings)의 시작을 나타내는 데 사용되는 토큰값.

  토큰 문자열은 접두사와 여는 따옴표(들)를 포함하지만, 리터럴의 내용은 전혀 포함하지 않습니다.

**token.FSTRING_MIDDLE**
  포맷 명세를 포함하여, [f-문자열 리터럴](../reference/lexical_analysis.md#f-strings) 안의 리터럴 텍스트에 사용되는 토큰값.

  치환 필드(즉, f-문자열의 리터럴이 아닌 부분)는 다른 표현식과 같은 토큰을 사용하며, [`LBRACE`](#token.LBRACE "token.LBRACE"), [`RBRACE`](#token.RBRACE "token.RBRACE"), [`EXCLAMATION`](#token.EXCLAMATION "token.EXCLAMATION") 및 [`COLON`](#token.COLON "token.COLON") 토큰으로 구분됩니다.

**token.FSTRING_END**
  [f-string](../reference/lexical_analysis.md#f-strings)의 끝을 나타내는 데 사용되는 토큰값.

  토큰 문자열은 닫는 따옴표(들)를 포함합니다.

**token.TSTRING_START**
  템플릿 문자열 리터럴의 시작을 나타내는 데 사용되는 토큰값.

  토큰 문자열은 접두사와 여는 따옴표(들)를 포함하지만, 리터럴의 내용은 전혀 포함하지 않습니다.

  버전 3.14에 추가.

**token.TSTRING_MIDDLE**
  포맷 명세를 포함하여, 템플릿 문자열 리터럴 안의 리터럴 텍스트에 사용되는 토큰값.

  치환 필드(즉, t-문자열의 리터럴이 아닌 부분)는 다른 표현식과 같은 토큰을 사용하며, [`LBRACE`](#token.LBRACE "token.LBRACE"), [`RBRACE`](#token.RBRACE "token.RBRACE"), [`EXCLAMATION`](#token.EXCLAMATION "token.EXCLAMATION") 및 [`COLON`](#token.COLON "token.COLON") 토큰으로 구분됩니다.

  버전 3.14에 추가.

**token.TSTRING_END**
  템플릿 문자열 리터럴의 끝을 나타내는 데 사용되는 토큰값.

  토큰 문자열은 닫는 따옴표(들)를 포함합니다.

  버전 3.14에 추가.

**token.ENDMARKER**
  입력의 끝을 나타내는 토큰값. [최상위 문법 규칙](../reference/toplevel_components.md#top-level)에서 사용됩니다.

**token.ENCODING**
  소스 바이트열을 텍스트로 디코딩하는 데 사용되는 인코딩을 나타내는 토큰값. [`tokenize.tokenize()`](tokenize.md#tokenize.tokenize "tokenize.tokenize")에 의해 반환되는 첫 번째 토큰은 항상 `ENCODING` 토큰입니다.

  이 토큰 유형은 C 토크나이저가 사용하지 않지만 [`tokenize`](tokenize.md#module-tokenize "tokenize: Lexical scanner for Python source code.") 모듈에 필요합니다.

다음 토큰 유형은 [`tokenize`](tokenize.md#module-tokenize "tokenize: Lexical scanner for Python source code.") 모듈이 생성하지 않으며, 토크나이저나 구문 분석기에서의 특별한 용도를 위해 정의되었습니다:

**token.TYPE_IGNORE**
  `type: ignore` 주석이 인식되었음을 나타내는 토큰값. 이러한 토큰은 [`PyCF_TYPE_COMMENTS`](ast.md#ast.PyCF_TYPE_COMMENTS "ast.PyCF_TYPE_COMMENTS") 플래그가 있는 경우에만 일반 [`COMMENT`](#token.COMMENT "token.COMMENT") 토큰 대신 생성됩니다.

**token.TYPE_COMMENT**
  형 주석이 인식되었음을 나타내는 토큰값. 이러한 토큰은 [`PyCF_TYPE_COMMENTS`](ast.md#ast.PyCF_TYPE_COMMENTS "ast.PyCF_TYPE_COMMENTS") 플래그가 있는 경우에만 일반 [`COMMENT`](#token.COMMENT "token.COMMENT") 토큰 대신 생성됩니다.

**token.SOFT_KEYWORD**
  [소프트 키워드](../reference/lexical_analysis.md#soft-keywords)를 나타내는 토큰값.

  토크나이저는 이 값을 절대 생성하지 않습니다. 소프트 키워드인지 확인하려면, [`NAME`](#token.NAME "token.NAME") 토큰의 문자열을 [`keyword.issoftkeyword()`](keyword.md#keyword.issoftkeyword "keyword.issoftkeyword")에 전달하십시오.

**token.ERRORTOKEN**
  잘못된 입력을 나타내는 데 사용되는 토큰값.

  [`tokenize`](tokenize.md#module-tokenize "tokenize: Lexical scanner for Python source code.") 모듈은 일반적으로 이 토큰을 방출하는 대신 예외를 발생시켜 에러를 나타냅니다. 나중에 구문 분석기가 거부하는 문자열을 가진 [`OP`](#token.OP "token.OP")나 [`NAME`](#token.NAME "token.NAME")과 같은 토큰을 방출할 수도 있습니다.

나머지 토큰은 특정 [연산자](../reference/lexical_analysis.md#operators)와 [구분자](../reference/lexical_analysis.md#delimiters)를 나타냅니다. ([`tokenize`](tokenize.md#module-tokenize "tokenize: Lexical scanner for Python source code.") 모듈은 이들을 [`OP`](#token.OP "token.OP")로 보고합니다; 자세한 내용은 `tokenize` 설명서의 `exact_type`을 참조하세요.)

| 토큰 | 값 |
| --- | --- |
| **token.LPAR** | `"("` |
| **token.RPAR** | `")"` |
| **token.LSQB** | `"["` |
| **token.RSQB** | `"]"` |
| **token.COLON** | `":"` |
| **token.COMMA** | `","` |
| **token.SEMI** | `";"` |
| **token.PLUS** | `"+"` |
| **token.MINUS** | `"-"` |
| **token.STAR** | `"*"` |
| **token.SLASH** | `"/"` |
| **token.VBAR** | `"|"` |
| **token.AMPER** | `"&"` |
| **token.LESS** | `"<"` |
| **token.GREATER** | `">"` |
| **token.EQUAL** | `"="` |
| **token.DOT** | `"."` |
| **token.PERCENT** | `"%"` |
| **token.LBRACE** | `"{"` |
| **token.RBRACE** | `"}"` |
| **token.EQEQUAL** | `"=="` |
| **token.NOTEQUAL** | `"!="` |
| **token.LESSEQUAL** | `"<="` |
| **token.GREATEREQUAL** | `">="` |
| **token.TILDE** | `"~"` |
| **token.CIRCUMFLEX** | `"^"` |
| **token.LEFTSHIFT** | `"<<"` |
| **token.RIGHTSHIFT** | `">>"` |
| **token.DOUBLESTAR** | `"**"` |
| **token.PLUSEQUAL** | `"+="` |
| **token.MINEQUAL** | `"-="` |
| **token.STAREQUAL** | `"*="` |
| **token.SLASHEQUAL** | `"/="` |
| **token.PERCENTEQUAL** | `"%="` |
| **token.AMPEREQUAL** | `"&="` |
| **token.VBAREQUAL** | `"|="` |
| **token.CIRCUMFLEXEQUAL** | `"^="` |
| **token.LEFTSHIFTEQUAL** | `"<<="` |
| **token.RIGHTSHIFTEQUAL** | `">>="` |
| **token.DOUBLESTAREQUAL** | `"**="` |
| **token.DOUBLESLASH** | `"//"` |
| **token.DOUBLESLASHEQUAL** | `"//="` |
| **token.AT** | `"@"` |
| **token.ATEQUAL** | `"@="` |
| **token.RARROW** | `"->"` |
| **token.ELLIPSIS** | `"..."` |
| **token.COLONEQUAL** | `":="` |
| **token.EXCLAMATION** | `"!"` |

다음과 같은 토큰이 아닌 상수가 제공됩니다:

**token.N_TOKENS**
  이 모듈에 정의된 토큰 유형의 수.

**token.EXACT_TOKEN_TYPES**
  토큰의 문자열 표현을 숫자 코드로 매핑하는 딕셔너리.

  버전 3.8에 추가.

버전 3.5에서 변경: `AWAIT` 와 `ASYNC` 토큰이 추가되었습니다.

버전 3.7에서 변경: [`COMMENT`](#token.COMMENT "token.COMMENT"), [`NL`](#token.NL "token.NL") 및 [`ENCODING`](#token.ENCODING "token.ENCODING") 토큰이 추가되었습니다.

버전 3.7에서 변경: `AWAIT` 와 `ASYNC` 토큰이 제거되었습니다. “async”와 “await”는 이제 [`NAME`](#token.NAME "token.NAME") 토큰으로 토큰화됩니다.

버전 3.8에서 변경: [`TYPE_COMMENT`](#token.TYPE_COMMENT "token.TYPE_COMMENT"), [`TYPE_IGNORE`](#token.TYPE_IGNORE "token.TYPE_IGNORE"), [`COLONEQUAL`](#token.COLONEQUAL "token.COLONEQUAL")이 추가되었습니다. `AWAIT`와 `ASYNC` 토큰을 다시 추가했습니다 (`feature_version`을 6 이하로 설정하여 [`ast.parse()`](ast.md#ast.parse "ast.parse")로 구형 파이썬 버전의 구문 분석을 지원하는 데 필요합니다).

버전 3.12에서 변경: [`EXCLAMATION`](#token.EXCLAMATION "token.EXCLAMATION")을 추가했습니다.

버전 3.13에서 변경: `AWAIT` 와 `ASYNC` 토큰을 다시 제거했습니다.
