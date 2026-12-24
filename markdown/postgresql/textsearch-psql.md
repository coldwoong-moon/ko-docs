<!-- 원문: https://www.postgresql.org/docs/19/textsearch-psql.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 12.10. psql 지원 {#TEXTSEARCH-PSQL}

텍스트 검색 구성 객체에 관한 정보는 psql에서 다음 명령 집합을 사용하여 얻을 수 있습니다.

```text
\dF{d,p,t}[+] [PATTERN]
```

선택적 `+`를 붙이면 더 자세한 내용을 생성합니다.

선택적 매개변수 `PATTERN`은 텍스트 검색 객체의 이름일 수 있으며, 선택적으로 스키마로 한정할 수 있습니다. `PATTERN`을 생략하면 보이는 모든 객체에 관한 정보를 표시합니다. `PATTERN`은 정규 표현식일 수 있으며, 스키마 이름과 객체 이름에 대해 *별도의* 패턴을 제공할 수 있습니다. 다음 예제는 이를 보여 줍니다.

```text
=> \dF *fulltext*
       List of text search configurations
 Schema |  Name        | Description
--------+--------------+-------------
 public | fulltext_cfg |
```

```text
=> \dF *.fulltext*
       List of text search configurations
 Schema   |  Name        | Description
----------+----------------------------
 fulltext | fulltext_cfg |
 public   | fulltext_cfg |
```

사용할 수 있는 명령은 다음과 같습니다.

`\dF[+] [PATTERN]`
:   텍스트 검색 구성을 나열합니다(더 자세히 보려면 `+`를 추가하세요).

    ```text
    => \dF russian
                List of text search configurations
       Schema   |  Name   |            Description
    ------------+---------+------------------------------------
     pg_catalog | russian | configuration for russian language

    => \dF+ russian
    Text search configuration "pg_catalog.russian"
    Parser: "pg_catalog.default"
          Token      | Dictionaries
    -----------------+--------------
     asciihword      | english_stem
     asciiword       | english_stem
     email           | simple
     file            | simple
     float           | simple
     host            | simple
     hword           | russian_stem
     hword_asciipart | english_stem
     hword_numpart   | simple
     hword_part      | russian_stem
     int             | simple
     numhword        | simple
     numword         | simple
     sfloat          | simple
     uint            | simple
     url             | simple
     url_path        | simple
     version         | simple
     word            | russian_stem
    ```

`\dFd[+] [PATTERN]`
:   텍스트 검색 사전을 나열합니다(더 자세히 보려면 `+`를 추가하세요).

    ```text
    => \dFd
                                 List of text search dictionaries
       Schema   |      Name       |                        Description
    ------------+-----------------+-----------------------------------------------------------
     pg_catalog | arabic_stem     | snowball stemmer for arabic language
     pg_catalog | armenian_stem   | snowball stemmer for armenian language
     pg_catalog | basque_stem     | snowball stemmer for basque language
     pg_catalog | catalan_stem    | snowball stemmer for catalan language
     pg_catalog | danish_stem     | snowball stemmer for danish language
     pg_catalog | dutch_stem      | snowball stemmer for dutch language
     pg_catalog | english_stem    | snowball stemmer for english language
     pg_catalog | esperanto_stem  | snowball stemmer for esperanto language
     pg_catalog | estonian_stem   | snowball stemmer for estonian language
     pg_catalog | finnish_stem    | snowball stemmer for finnish language
     pg_catalog | french_stem     | snowball stemmer for french language
     pg_catalog | german_stem     | snowball stemmer for german language
     pg_catalog | greek_stem      | snowball stemmer for greek language
     pg_catalog | hindi_stem      | snowball stemmer for hindi language
     pg_catalog | hungarian_stem  | snowball stemmer for hungarian language
     pg_catalog | indonesian_stem | snowball stemmer for indonesian language
     pg_catalog | irish_stem      | snowball stemmer for irish language
     pg_catalog | italian_stem    | snowball stemmer for italian language
     pg_catalog | lithuanian_stem | snowball stemmer for lithuanian language
     pg_catalog | nepali_stem     | snowball stemmer for nepali language
     pg_catalog | norwegian_stem  | snowball stemmer for norwegian language
     pg_catalog | polish_stem     | snowball stemmer for polish language
     pg_catalog | portuguese_stem | snowball stemmer for portuguese language
     pg_catalog | romanian_stem   | snowball stemmer for romanian language
     pg_catalog | russian_stem    | snowball stemmer for russian language
     pg_catalog | serbian_stem    | snowball stemmer for serbian language
     pg_catalog | simple          | simple dictionary: just lower case and check for stopword
     pg_catalog | spanish_stem    | snowball stemmer for spanish language
     pg_catalog | swedish_stem    | snowball stemmer for swedish language
     pg_catalog | tamil_stem      | snowball stemmer for tamil language
     pg_catalog | turkish_stem    | snowball stemmer for turkish language
     pg_catalog | yiddish_stem    | snowball stemmer for yiddish language
    ```

`\dFp[+] [PATTERN]`
:   텍스트 검색 파서를 나열합니다(더 자세히 보려면 `+`를 추가하세요).

    ```text
    => \dFp
            List of text search parsers
       Schema   |  Name   |     Description
    ------------+---------+---------------------
     pg_catalog | default | default word parser
    => \dFp+
        Text search parser "pg_catalog.default"
         Method      |    Function    | Description
    -----------------+----------------+-------------
     Start parse     | prsd_start     |
     Get next token  | prsd_nexttoken |
     End parse       | prsd_end       |
     Get headline    | prsd_headline  |
     Get token types | prsd_lextype   |

            Token types for parser "pg_catalog.default"
       Token name    |               Description
    -----------------+------------------------------------------
     asciihword      | Hyphenated word, all ASCII
     asciiword       | Word, all ASCII
     blank           | Space symbols
     email           | Email address
     entity          | XML entity
     file            | File or path name
     float           | Decimal notation
     host            | Host
     hword           | Hyphenated word, all letters
     hword_asciipart | Hyphenated word part, all ASCII
     hword_numpart   | Hyphenated word part, letters and digits
     hword_part      | Hyphenated word part, all letters
     int             | Signed integer
     numhword        | Hyphenated word, letters and digits
     numword         | Word, letters and digits
     protocol        | Protocol head
     sfloat          | Scientific notation
     tag             | XML tag
     uint            | Unsigned integer
     url             | URL
     url_path        | URL path
     version         | Version number
     word            | Word, all letters
    (23 rows)
    ```

`\dFt[+] [PATTERN]`
:   텍스트 검색 템플릿을 나열합니다(더 자세히 보려면 `+`를 추가하세요).

    ```text
    => \dFt
                               List of text search templates
       Schema   |   Name    |                        Description
    ------------+-----------+-----------------------------------------------------------
     pg_catalog | ispell    | ispell dictionary
     pg_catalog | simple    | simple dictionary: just lower case and check for stopword
     pg_catalog | snowball  | snowball stemmer
     pg_catalog | synonym   | synonym dictionary: replace word by its synonym
     pg_catalog | thesaurus | thesaurus dictionary: phrase by phrase substitution
    ```
