<!-- 원문: https://www.postgresql.org/docs/19/textsearch-parsers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 12.5. 파서 {#TEXTSEARCH-PARSERS}

텍스트 검색 파서는 원시 문서 텍스트를 *토큰*으로 나누고 각 토큰의 타입을 식별하는 역할을 하며, 가능한 타입의 집합은 파서 자체가 정의합니다. 파서는 텍스트를 전혀 수정하지 않고 단지 그럴듯한 단어 경계를 식별할 뿐이라는 점에 유의하세요. 이처럼 범위가 제한되어 있으므로 사용자 정의 사전에 비해 애플리케이션별 사용자 정의 파서는 덜 필요합니다. 현재 PostgreSQL은 내장 파서를 하나만 제공하며, 이 파서는 다양한 애플리케이션에 유용한 것으로 알려져 있습니다.

내장 파서의 이름은 `pg_catalog.default`입니다. [표 12.1](#TEXTSEARCH-DEFAULT-PARSER)에 나온 23개의 토큰 타입을 인식합니다.

<a id="TEXTSEARCH-DEFAULT-PARSER"></a>**표 12.1. 기본 파서의 토큰 타입**

| 별칭 | 설명 | 예제 |
| --- | --- | --- |
| `asciiword` | 단어, 모두 ASCII 문자 | `elephant` |
| `word` | 단어, 모두 문자 | `mañana` |
| `numword` | 단어, 문자와 숫자 | `beta1` |
| `asciihword` | 하이픈으로 연결된 단어, 모두 ASCII | `up-to-date` |
| `hword` | 하이픈으로 연결된 단어, 모두 문자 | `lógico-matemática` |
| `numhword` | 하이픈으로 연결된 단어, 문자와 숫자 | `postgresql-beta1` |
| `hword_asciipart` | 하이픈으로 연결된 단어의 부분, 모두 ASCII | `postgresql-beta1` 맥락의 `postgresql` |
| `hword_part` | 하이픈으로 연결된 단어의 부분, 모두 문자 | `lógico-matemática` 맥락의 `lógico`나 `matemática` |
| `hword_numpart` | 하이픈으로 연결된 단어의 부분, 문자와 숫자 | `postgresql-beta1` 맥락의 `beta1` |
| `email` | 이메일 주소 | `foo@example.com` |
| `protocol` | 프로토콜 헤드 | `http://` |
| `url` | URL | `example.com/stuff/index.html` |
| `host` | 호스트 | `example.com` |
| `url_path` | URL 경로 | URL 맥락의 `/stuff/index.html` |
| `file` | 파일 또는 경로 이름 | URL 안에 있지 않은 경우 `/usr/local/foo.txt` |
| `sfloat` | 과학적 표기법 | `-1.234e56` |
| `float` | 십진 표기법 | `-1.234` |
| `int` | 부호 있는 정수 | `-1234` |
| `uint` | 부호 없는 정수 | `1234` |
| `version` | 버전 번호 | `8.3.0` |
| `tag` | XML 태그 | `<a href="dictionaries.html">` |
| `entity` | XML 엔티티 | `&amp;` |
| `blank` | 공백 기호 | (달리 인식되지 않는 모든 공백이나 문장 부호) |

!!! note "Note"

    파서의 "문자" 개념은 데이터베이스의 로캘 설정, 구체적으로 `lc_ctype`에 따라 결정됩니다. 기본 ASCII 문자만 들어 있는 단어를 구별하는 것이 유용할 때가 있으므로, 이런 단어는 별도의 토큰 타입으로 보고됩니다. 대부분의 유럽 언어에서는 토큰 타입 `word`와 `asciiword`를 똑같이 취급해야 합니다.

    `email`은 [RFC 5322](https://datatracker.ietf.org/doc/html/rfc5322)에 정의된 유효한 이메일 문자를 모두 지원하지는 않습니다. 구체적으로 이메일 사용자 이름에서 지원되는 영숫자가 아닌 문자는 마침표, 대시, 밑줄뿐입니다.

    `tag`는 [W3C Recommendation, XML](https://www.w3.org/TR/xml/)에 정의된 유효한 태그 이름을 모두 지원하지는 않습니다. 구체적으로 지원되는 태그 이름은 ASCII 문자, 밑줄, 콜론으로 시작하고 문자, 숫자, 하이픈, 밑줄, 마침표, 콜론만 들어 있는 것뿐입니다. `tag`에는 `<!--`로 시작하고 `-->`로 끝나는 XML 주석과 XML 선언도 포함됩니다(하지만 여기에는 `<?x`로 시작하고 `>`로 끝나는 모든 것이 포함된다는 점에 유의하세요).

파서가 같은 텍스트 부분에서 겹치는 토큰을 생성할 수 있습니다. 예를 들어 하이픈으로 연결된 단어는 전체 단어와 각 구성 요소로 모두 보고됩니다.

```text
SELECT alias, description, token FROM ts_debug('foo-bar-beta1');
      alias      |               description                |     token
-----------------+------------------------------------------+---------------
 numhword        | Hyphenated word, letters and digits      | foo-bar-beta1
 hword_asciipart | Hyphenated word part, all ASCII          | foo
 blank           | Space symbols                            | -
 hword_asciipart | Hyphenated word part, all ASCII          | bar
 blank           | Space symbols                            | -
 hword_numpart   | Hyphenated word part, letters and digits | beta1
```

이 동작은 전체 복합어와 구성 요소 모두에 대해 검색이 작동하게 하므로 바람직합니다. 다음은 또 다른 유익한 예입니다.

```text
SELECT alias, description, token FROM ts_debug('http://example.com/stuff/index.html');
  alias   |  description  |            token
----------+---------------+------------------------------
 protocol | Protocol head | http://
 url      | URL           | example.com/stuff/index.html
 host     | Host          | example.com
 url_path | URL path      | /stuff/index.html
```
