<!-- 원문: https://docs.python.org/3.15/library/unicodedata.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `unicodedata` — 유니코드 데이터베이스

---

이 모듈은 모든 유니코드 문자의 문자 속성을 정의하는 유니코드 문자 데이터베이스(UCD)에 액세스할 수 있게 해줍니다. 이 데이터베이스에 포함된 데이터는 [UCD 버전 17.0.0](https://www.unicode.org/Public/17.0.0/ucd)에서 컴파일되었습니다.

이 모듈은 유니코드 표준 부속서 #44, [“유니코드 문자 데이터베이스”](https://www.unicode.org/reports/tr44/)에서 정의한 것과 같은 이름과 기호를 사용합니다.

더 보기

유니코드와 이 모듈의 사용법에 대한 자세한 내용은 [유니코드 HOWTO](../howto/unicode.md#unicode-howto).

|  |  |
| --- | --- |
| **Lookup** | |
| [`lookup(name)`](#unicodedata.lookup "unicodedata.lookup") | 이름으로 문자를 조회합니다 |
| [`name(chr)`](#unicodedata.name "unicodedata.name") | 문자에 할당된 이름을 반환합니다 |
| **숫자 값** | |
| [`decimal(chr)`](#unicodedata.decimal "unicodedata.decimal") | 문자의 십진수(decimal) 값 |
| [`digit(chr)`](#unicodedata.digit "unicodedata.digit") | 문자의 디짓(digit) 값 |
| [`numeric(chr)`](#unicodedata.numeric "unicodedata.numeric") | 문자의 숫자(numeric) 값 |
| **Properties** | |
| [`bidirectional(chr)`](#unicodedata.bidirectional "unicodedata.bidirectional") | 문자의 양방향 클래스 |
| [`block(chr)`](#unicodedata.block "unicodedata.block") | 문자의 유니코드 블록 |
| [`category(chr)`](#unicodedata.category "unicodedata.category") | 문자의 일반 범주 |
| [`combining(chr)`](#unicodedata.combining "unicodedata.combining") | 문자의 정준 결합 클래스 |
| [`decomposition(chr)`](#unicodedata.decomposition "unicodedata.decomposition") | 문자 분해 매핑 |
| [`east_asian_width(chr)`](#unicodedata.east_asian_width "unicodedata.east_asian_width") | 문자의 동아시아 너비 |
| [`extended_pictographic(chr)`](#unicodedata.extended_pictographic "unicodedata.extended_pictographic") | 문자에 Extended_Pictographic 속성이 있는지 확인합니다 |
| [`grapheme_cluster_break(chr)`](#unicodedata.grapheme_cluster_break "unicodedata.grapheme_cluster_break") | 문자의 Grapheme_Cluster_Break 속성 |
| [`indic_conjunct_break(chr)`](#unicodedata.indic_conjunct_break "unicodedata.indic_conjunct_break") | 문자의 Indic_Conjunct_Break 속성 |
| [`isxidcontinue(chr)`](#unicodedata.isxidcontinue "unicodedata.isxidcontinue") | 문자가 유효한 식별자 후속 문자인지 확인합니다 |
| [`isxidstart(chr)`](#unicodedata.isxidstart "unicodedata.isxidstart") | 문자가 유효한 식별자 시작 문자인지 확인합니다 |
| [`mirrored(chr)`](#unicodedata.mirrored "unicodedata.mirrored") | 문자의 미러링 속성 |
| **Normalization** | |
| [`normalize(form, unistr)`](#unicodedata.normalize "unicodedata.normalize") | 문자열의 정규화된 형식을 반환합니다 |
| [`is_normalized(form, unistr)`](#unicodedata.is_normalized "unicodedata.is_normalized") | 유니코드 문자열이 정규화되었는지 확인합니다 |
| **텍스트 분할** | |
| [`iter_graphemes(unistr)`](#unicodedata.iter_graphemes "unicodedata.iter_graphemes") | 문자열의 자소 클러스터를 이터레이트 합니다 |

**unicodedata.lookup(*name*, */*)**
  이름으로 문자를 조회합니다. 주어진 이름의 문자를 찾으면, 해당 문자를 반환합니다. 찾지 못하면, [`KeyError`](../builtins/exceptions.md#KeyError "KeyError")가 발생합니다. 예를 들어:

  ```python
  >>> unicodedata.lookup('LEFT CURLY BRACKET')
  '{'
  ```

  이 함수가 반환하는 문자는 문자열 리터럴의 `\N` 이스케이프 시퀀스가 생성하는 것과 같습니다. 예를 들어:

  ```python
  >>> unicodedata.lookup('MIDDLE DOT') == '\N{MIDDLE DOT}'
  True
  ```

  버전 3.3에서 변경: 이름 별칭 [[1]](#id4) 과 명명된 시퀀스 [[2]](#id5) 가 추가되었습니다.

**unicodedata.name(*chr*, *default=None*, */*)**
  문자 *chr*에 할당된 이름을 문자열로 반환합니다. 이름이 정의되지 않았으면, *default*가 반환되거나, 제공되지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 예를 들어:

  ```python
  >>> unicodedata.name('½')
  'VULGAR FRACTION ONE HALF'
  >>> unicodedata.name('\uFFFF', 'fallback')
  'fallback'
  ```

**unicodedata.decimal(*chr*, *default=None*, */*)**
  문자 *chr*에 할당된 십진수(decimal) 값을 정수로 반환합니다. 그러한 값이 정의되지 않았으면, *default*가 반환되거나, 제공되지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 예를 들어:

  ```python
  >>> unicodedata.decimal('\N{ARABIC-INDIC DIGIT NINE}')
  9
  >>> unicodedata.decimal('\N{SUPERSCRIPT NINE}', -1)
  -1
  ```

**unicodedata.digit(*chr*, *default=None*, */*)**
  문자 *chr*에 할당된 디짓(digit) 값을 정수로 반환합니다. 그러한 값이 정의되지 않았으면, *default*가 반환되거나, 제공되지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다:

  ```python
  >>> unicodedata.digit('\N{SUPERSCRIPT NINE}')
  9
  ```

**unicodedata.numeric(*chr*, *default=None*, */*)**
  문자 *chr*에 할당된 숫자(numeric) 값을 float로 반환합니다. 그러한 값이 정의되지 않았으면, *default*가 반환되거나, 제공되지 않으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다:

  ```python
  >>> unicodedata.numeric('½')
  0.5
  ```

**unicodedata.category(*chr*, */*)**
  문자 *chr*에 할당된 일반 범주를 문자열로 반환합니다. 일반 범주 이름은 두 글자로 구성됩니다. 범주 코드의 목록은 [유니코드 문자 데이터베이스 설명서의 일반 범주 값 절](https://www.unicode.org/reports/tr44/#General_Category_Values)을 참조하세요. 예를 들어:

  ```python
  >>> unicodedata.category('A')  # 'L'etter, 'u'ppercase
  'Lu'
  ```

**unicodedata.bidirectional(*chr*, */*)**
  문자 *chr*에 할당된 양방향 클래스를 문자열로 반환합니다. 그러한 값이 정의되지 않았으면, 빈 문자열이 반환됩니다. 양방향 코드의 목록은 [유니코드 문자 데이터베이스의 양방향 클래스 값 절](https://www.unicode.org/reports/tr44/#Bidi_Class_Values) 설명서를 참조하세요. 예를 들어:

  ```python
  >>> unicodedata.bidirectional('\N{ARABIC-INDIC DIGIT SEVEN}') # 'A'rabic, 'N'umber
  'AN'
  ```

**unicodedata.combining(*chr*, */*)**
  문자 *chr*에 할당된 정준 결합 클래스를 정수로 반환합니다. 결합 클래스가 정의되지 않았으면 `0`을 반환합니다. 자세한 정보는 [유니코드 문자 데이터베이스의 정준 결합 클래스 값 절](https://www.unicode.org/reports/tr44/#Canonical_Combining_Class_Values)을 참조하세요.

**unicodedata.east_asian_width(*chr*, */*)**
  문자 *chr*에 할당된 동아시아 너비를 문자열로 반환합니다. 너비의 목록이나 자세한 정보는 [유니코드 표준 부속서 #11](https://www.unicode.org/reports/tr11/)을 참조하세요.

**unicodedata.block(*chr*, */*)**
  문자 *chr*에 할당된 [블록](https://www.unicode.org/versions/Unicode17.0.0/core-spec/chapter-3/#G64189)을 반환합니다. 예를 들어:

  ```python
  >>> unicodedata.block('S')
  'Basic Latin'
  ```

  버전 3.15에 추가.

**unicodedata.mirrored(*chr*, */*)**
  문자 *chr*에 할당된 미러링 속성을 정수로 반환합니다. 문자가 양방향 텍스트에서 “미러링된” 문자로 식별되었으면 `1`을, 그렇지 않으면 `0`을 반환합니다. 예를 들어:

  ```python
  >>> unicodedata.mirrored('>')
  1
  ```

**unicodedata.isxidstart(*chr*, */*)**
  *chr*이 [유니코드 표준 부속서 #31](https://www.unicode.org/reports/tr31/)에 따른 유효한 식별자 시작 문자이면, 즉 `XID_Start` 속성이 있으면 `True`를 반환합니다. 그렇지 않으면 `False`를 반환합니다. 예를 들어:

  ```python
  >>> unicodedata.isxidstart('S')
  True
  >>> unicodedata.isxidstart('0')
  False
  ```

  버전 3.15에 추가.

**unicodedata.isxidcontinue(*chr*, */*)**
  *chr*이 [유니코드 표준 부속서 #31](https://www.unicode.org/reports/tr31/)에 따른 유효한 식별자 문자이면, 즉 `XID_Continue` 속성이 있으면 `True`를 반환합니다. 그렇지 않으면 `False`를 반환합니다. 예를 들어:

  ```python
  >>> unicodedata.isxidcontinue('S')
  True
  >>> unicodedata.isxidcontinue(' ')
  False
  ```

  버전 3.15에 추가.

**unicodedata.decomposition(*chr*, */*)**
  문자 *chr*에 할당된 문자 분해 매핑을 문자열로 반환합니다. 그러한 매핑이 정의되지 않은 경우 빈 문자열이 반환됩니다. 예를 들어:

  ```python
  >>> unicodedata.decomposition('Ã')
  '0041 0303'
  ```

**unicodedata.grapheme_cluster_break(*chr*, */*)**
  문자에 할당된 Grapheme_Cluster_Break 속성을 반환합니다.

  버전 3.15에 추가.

**unicodedata.indic_conjunct_break(*chr*, */*)**
  문자에 할당된 Indic_Conjunct_Break 속성을 반환합니다.

  버전 3.15에 추가.

**unicodedata.extended_pictographic(*chr*, */*)**
  문자에 Extended_Pictographic 속성이 있으면 `True`를, 그렇지 않으면 `False`를 반환합니다.

  버전 3.15에 추가.

**unicodedata.normalize(*form*, *unistr*, */*)**
  유니코드 문자열 *unistr*에 대한 정규화 형식(normal form) *form*을 반환합니다. *form*의 유효한 값은 ‘NFC’, ‘NFKC’, ‘NFD’ 및 ‘NFKD’ 입니다.

  유니코드 표준은 정준 동등성(canonical equivalence) 및 호환 동등성(compatibility equivalence)의 정의를 기반으로, 유니코드 문자열의 다양한 정규화 형식을 정의합니다. 유니코드에서, 여러 문자를 다양한 방법으로 표현할 수 있습니다. 예를 들어, U+00C7 (LATIN CAPITAL LETTER C WITH CEDILLA) 은 시퀀스 U+0043 (LATIN CAPITAL LETTER C) U+0327 (COMBINING CEDILLA) 로도 표현할 수 있습니다.

  각 문자에는, 두 개의 정규화 형식이 있습니다: 정규화 형식 C와 정규화 형식 D. 정규화 형식 D(NFD)는 정준 분해라고도 하며, 각 문자를 분해된 형식으로 변환합니다. 정규화 형식 C(NFC)는 먼저 정준 분해를 적용한 다음, 미리 결합한 문자로 다시 조합합니다.

  이 두 형식 외에도, 호환성 동등성을 기반으로 하는 두 가지 추가 정규화 형식이 있습니다. 유니코드에서는, 일반적으로 다른 문자와 통합되었을 특정 문자들이 지원됩니다. 예를 들어, U+2160(ROMAN NUMERAL ONE)은 실제로 U+0049(LATIN CAPITAL LETTER I)와 같은 것입니다. 그러나 기존 문자 집합(예를 들어, gb2312)과의 호환성을 위해 유니코드에서 지원됩니다.

  정규화 형식 KD(NFKD)는 호환성 분해를 적용합니다. 즉, 모든 호환성 문자를 동등한 문자로 치환합니다. 정규화 형식 KC(NFKC)는 먼저 호환성 분해를 적용한 다음, 정준 결합을 적용합니다.

  두 개의 유니코드 문자열이 정규화되고, 사람이 보기에 같아 보여도, 하나가 결합한 문자를 갖고 다른 것은 그렇지 않으면, 같다고 비교되지 않을 수 있습니다.

**unicodedata.is_normalized(*form*, *unistr*, */*)**
  유니코드 문자열 *unistr*이 정규화 형식 *form*인지를 반환합니다. *form*의 유효한 값은 ‘NFC’, ‘NFKC’, ‘NFD’ 및 ‘NFKD’ 입니다.

  버전 3.8에 추가.

**unicodedata.iter_graphemes(*unistr*, *start=0*, *end=sys.maxsize*, */*)**
  자소 클러스터를 이터레이트 하는 이터레이터를 반환합니다. 선택적 *start*가 있으면, 그 위치에서 이터레이션을 시작합니다. 선택적 *end*가 있으면, 그 위치에서 이터레이션을 중지합니다.

  방출된 항목을 문자열로 변환하면 자소 클러스터에 해당하는 부분 문자열을 반환합니다. 항목의 `start`와 `end` 어트리뷰트는 자소 클러스터의 시작과 끝을 나타냅니다.

  유니코드 표준 부속서 #29, [“유니코드 텍스트 분할”](https://www.unicode.org/reports/tr29/)이 정의하는 확장 자소 클러스터 규칙을 사용합니다.

  버전 3.15에 추가.

또한, 이 모듈은 다음 상수를 노출합니다:

**unicodedata.unidata_version**
  이 모듈에 사용된 유니코드 데이터베이스의 버전.

**unicodedata.ucd_3_2_0**
  이것은 전체 모듈의 메서드 대부분을 가지는 객체이지만, 대신 유니코드 데이터베이스 버전 3.2를 사용합니다. 이 특정 버전의 유니코드 데이터베이스가 필요한 응용 프로그램(가령 IDNA)을 위한 것입니다.

각주

[[1](#id1)]

<https://www.unicode.org/Public/17.0.0/ucd/NameAliases.txt>

[[2](#id2)]

<https://www.unicode.org/Public/17.0.0/ucd/NamedSequences.txt>
