<!-- 원문: https://www.postgresql.org/docs/19/textsearch-debugging.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 12.8. 텍스트 검색 테스트와 디버깅 {#TEXTSEARCH-DEBUGGING}

사용자 정의 텍스트 검색 구성의 동작은 혼란스러워지기 쉽습니다. 이 절에서 설명하는 함수는 텍스트 검색 객체를 테스트하는 데 유용합니다. 전체 구성을 테스트하거나 파서와 사전을 따로 테스트할 수 있습니다.

## 12.8.1. 구성 테스트 {#TEXTSEARCH-CONFIGURATION-TESTING}

함수 `ts_debug`를 사용하면 텍스트 검색 구성을 쉽게 테스트할 수 있습니다.

```text
ts_debug([ config regconfig, ] document text,
         OUT alias text,
         OUT description text,
         OUT token text,
         OUT dictionaries regdictionary[],
         OUT dictionary regdictionary,
         OUT lexemes text[])
         returns setof record
```

`ts_debug`는 파서가 생성하고 구성된 사전이 처리한 대로 `document`의 모든 토큰에 관한 정보를 표시합니다. `config`로 지정한 구성을 사용하며, 이 인수를 생략하면 `default_text_search_config`를 사용합니다.

`ts_debug`는 파서가 텍스트에서 식별한 각 토큰마다 행을 하나씩 반환합니다. 반환되는 열은 다음과 같습니다.

-   `alias text`: 토큰 타입의 짧은 이름

-   `description text`: 토큰 타입의 설명

-   `token text`: 토큰의 텍스트

-   `dictionaries regdictionary[]`: 이 토큰 타입에 대해 구성이 선택한 사전

-   `dictionary regdictionary`: 토큰을 인식한 사전. 인식한 사전이 없으면 `NULL`

-   `lexemes text[]`: 토큰을 인식한 사전이 생성한 어휘소. 인식한 사전이 없으면 `NULL`. 빈 배열(`{}`)은 불용어로 인식되었다는 의미

간단한 예는 다음과 같습니다.

```text
SELECT * FROM ts_debug('english', 'a fat  cat sat on a mat - it ate a fat rats');
   alias   |   description   | token |  dictionaries  |  dictionary  | lexemes
-----------+-----------------+-------+----------------+--------------+---------
 asciiword | Word, all ASCII | a     | {english_stem} | english_stem | {}
 blank     | Space symbols   |       | {}             |              |
 asciiword | Word, all ASCII | fat   | {english_stem} | english_stem | {fat}
 blank     | Space symbols   |       | {}             |              |
 asciiword | Word, all ASCII | cat   | {english_stem} | english_stem | {cat}
 blank     | Space symbols   |       | {}             |              |
 asciiword | Word, all ASCII | sat   | {english_stem} | english_stem | {sat}
 blank     | Space symbols   |       | {}             |              |
 asciiword | Word, all ASCII | on    | {english_stem} | english_stem | {}
 blank     | Space symbols   |       | {}             |              |
 asciiword | Word, all ASCII | a     | {english_stem} | english_stem | {}
 blank     | Space symbols   |       | {}             |              |
 asciiword | Word, all ASCII | mat   | {english_stem} | english_stem | {mat}
 blank     | Space symbols   |       | {}             |              |
 blank     | Space symbols   | -     | {}             |              |
 asciiword | Word, all ASCII | it    | {english_stem} | english_stem | {}
 blank     | Space symbols   |       | {}             |              |
 asciiword | Word, all ASCII | ate   | {english_stem} | english_stem | {ate}
 blank     | Space symbols   |       | {}             |              |
 asciiword | Word, all ASCII | a     | {english_stem} | english_stem | {}
 blank     | Space symbols   |       | {}             |              |
 asciiword | Word, all ASCII | fat   | {english_stem} | english_stem | {fat}
 blank     | Space symbols   |       | {}             |              |
 asciiword | Word, all ASCII | rats  | {english_stem} | english_stem | {rat}
```

더 폭넓은 시연을 위해 먼저 영어에 대한 `public.english` 구성과 Ispell 사전을 만듭니다.

```sql
CREATE TEXT SEARCH CONFIGURATION public.english ( COPY = pg_catalog.english );

CREATE TEXT SEARCH DICTIONARY english_ispell (
    TEMPLATE = ispell,
    DictFile = english,
    AffFile = english,
    StopWords = english
);

ALTER TEXT SEARCH CONFIGURATION public.english
   ALTER MAPPING FOR asciiword WITH english_ispell, english_stem;
```

```text
SELECT * FROM ts_debug('public.english', 'The Brightest supernovaes');
   alias   |   description   |    token    |         dictionaries          |   dictionary   |   lexemes
-----------+-----------------+-------------+-------------------------------+----------------+-------------
 asciiword | Word, all ASCII | The         | {english_ispell,english_stem} | english_ispell | {}
 blank     | Space symbols   |             | {}                            |                |
 asciiword | Word, all ASCII | Brightest   | {english_ispell,english_stem} | english_ispell | {bright}
 blank     | Space symbols   |             | {}                            |                |
 asciiword | Word, all ASCII | supernovaes | {english_ispell,english_stem} | english_stem   | {supernova}
```

이 예제에서 단어 `Brightest`는 파서가 `ASCII word`(별칭 `asciiword`)로 인식했습니다. 이 토큰 타입의 사전 목록은 `english_ispell`과 `english_stem`입니다. 이 단어는 `english_ispell`이 인식하여 명사 `bright`로 줄였습니다. 단어 `supernovaes`는 `english_ispell` 사전이 알지 못하므로 다음 사전으로 전달되었고, 다행히 인식되었습니다(사실 `english_stem`은 모든 것을 인식하는 Snowball 사전입니다. 그래서 사전 목록의 끝에 배치했습니다).

단어 `The`는 `english_ispell` 사전이 불용어([12.6.1절](textsearch-dictionaries.md#TEXTSEARCH-STOPWORDS))로 인식했으므로 인덱싱되지 않습니다. 구성이 공백에 대한 사전을 전혀 제공하지 않으므로 공백도 버려집니다.

보고 싶은 열을 명시적으로 지정하여 출력의 너비를 줄일 수 있습니다.

```text
SELECT alias, token, dictionary, lexemes
FROM ts_debug('public.english', 'The Brightest supernovaes');
   alias   |    token    |   dictionary   |   lexemes
-----------+-------------+----------------+-------------
 asciiword | The         | english_ispell | {}
 blank     |             |                |
 asciiword | Brightest   | english_ispell | {bright}
 blank     |             |                |
 asciiword | supernovaes | english_stem   | {supernova}
```

## 12.8.2. 파서 테스트 {#TEXTSEARCH-PARSER-TESTING}

다음 함수를 사용하면 텍스트 검색 파서를 직접 테스트할 수 있습니다.

```text
ts_parse(parser_name text, txt text,
         OUT tokid integer, OUT token text) returns setof record
ts_parse(parser_oid oid, txt text,
         OUT tokid integer, OUT token text) returns setof record
```

`ts_parse`는 문서 `txt`를 구문 분석하고, 구문 분석으로 생성된 각 토큰마다 하나씩 일련의 레코드를 반환합니다. 각 레코드에는 할당된 토큰 타입을 보여 주는 `tokid`와 토큰의 텍스트인 `token`이 포함됩니다. 예를 들면 다음과 같습니다.

```text
SELECT * FROM ts_parse('default', '123 - a number');
 tokid | token
-------+--------
    22 | 123
    12 |
    12 | -
     1 | a
    12 |
     1 | number
```

```text
ts_token_type(parser_name text, OUT tokid integer,
              OUT alias text, OUT description text) returns setof record
ts_token_type(parser_oid oid, OUT tokid integer,
              OUT alias text, OUT description text) returns setof record
```

`ts_token_type`은 지정한 파서가 인식할 수 있는 각 토큰 타입을 설명하는 테이블을 반환합니다. 각 토큰 타입에 대해 테이블은 파서가 그 타입의 토큰에 레이블을 붙이는 데 사용하는 정수 `tokid`, 구성 명령에서 토큰 타입의 이름이 되는 `alias`, 짧은 `description`을 제공합니다. 예를 들면 다음과 같습니다.

```text
SELECT * FROM ts_token_type('default');
 tokid |      alias      |               description
-------+-----------------+------------------------------------------
     1 | asciiword       | Word, all ASCII
     2 | word            | Word, all letters
     3 | numword         | Word, letters and digits
     4 | email           | Email address
     5 | url             | URL
     6 | host            | Host
     7 | sfloat          | Scientific notation
     8 | version         | Version number
     9 | hword_numpart   | Hyphenated word part, letters and digits
    10 | hword_part      | Hyphenated word part, all letters
    11 | hword_asciipart | Hyphenated word part, all ASCII
    12 | blank           | Space symbols
    13 | tag             | XML tag
    14 | protocol        | Protocol head
    15 | numhword        | Hyphenated word, letters and digits
    16 | asciihword      | Hyphenated word, all ASCII
    17 | hword           | Hyphenated word, all letters
    18 | url_path        | URL path
    19 | file            | File or path name
    20 | float           | Decimal notation
    21 | int             | Signed integer
    22 | uint            | Unsigned integer
    23 | entity          | XML entity
```

## 12.8.3. 사전 테스트 {#TEXTSEARCH-DICTIONARY-TESTING}

`ts_lexize` 함수는 사전 테스트를 쉽게 합니다.

```text
ts_lexize(dict regdictionary, token text) returns text[]
```

`ts_lexize`는 입력 `token`이 사전에 알려져 있으면 어휘소의 배열을 반환하고, 토큰이 사전에 알려져 있지만 불용어이면 빈 배열을 반환하며, 알 수 없는 단어이면 `NULL`을 반환합니다.

예를 들면 다음과 같습니다.

```text
SELECT ts_lexize('english_stem', 'stars');
 ts_lexize
-----------
 {star}

SELECT ts_lexize('english_stem', 'a');
 ts_lexize
-----------
 {}
```

!!! note "Note"

    `ts_lexize` 함수는 텍스트가 아니라 단일 *토큰*을 기대합니다. 다음은 이것이 혼란스러울 수 있는 경우입니다.

    ```text
    SELECT ts_lexize('thesaurus_astro', 'supernovae stars') is null;
     ?column?
    ----------
     t
    ```

    시소러스 사전 `thesaurus_astro`는 구문 `supernovae stars`를 알고 있지만, `ts_lexize`는 입력 텍스트를 구문 분석하지 않고 단일 토큰으로 취급하므로 실패합니다. 시소러스 사전을 테스트하려면 `plainto_tsquery`나 `to_tsvector`를 사용하세요. 예를 들면 다음과 같습니다.

    ```text
    SELECT plainto_tsquery('supernovae stars');
     plainto_tsquery
    -----------------
     'sn'
    ```
