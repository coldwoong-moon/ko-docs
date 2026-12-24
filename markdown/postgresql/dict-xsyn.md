<!-- 원문: https://www.postgresql.org/docs/19/dict-xsyn.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.13. dict_xsyn: 예제 동의어 전문 검색 사전 {#DICT-XSYN}

`dict_xsyn`(확장 동의어 사전, Extended Synonym Dictionary)은 전문 검색을 위한 추가 사전 템플릿의 예입니다. 이 사전 유형은 단어를 그 동의어 그룹으로 바꾸므로, 단어의 동의어 중 어느 것을 사용해도 그 단어를 검색할 수 있게 해 줍니다.

## F.13.1. 구성 {#DICT-XSYN-CONFIG}

`dict_xsyn` 사전은 다음 옵션을 받습니다.

-   `matchorig`는 사전이 원래 단어를 받아들일지를 제어합니다. 기본값은 `true`입니다.

-   `matchsynonyms`는 사전이 동의어를 받아들일지를 제어합니다. 기본값은 `false`입니다.

-   `keeporig`는 사전의 출력에 원래 단어를 포함할지를 제어합니다. 기본값은 `true`입니다.

-   `keepsynonyms`는 사전의 출력에 동의어를 포함할지를 제어합니다. 기본값은 `true`입니다.

-   `rules`는 동의어 목록이 들어 있는 파일의 기본 이름입니다. 이 파일은 `$SHAREDIR/tsearch_data/`에 저장해야 합니다(여기에서 `$SHAREDIR`은 PostgreSQL 설치의 공유 데이터 디렉터리를 의미합니다). 파일 이름은 `.rules`로 끝나야 합니다(이는 `rules` 매개변수에 포함하지 않습니다).

규칙 파일의 형식은 다음과 같습니다.

-   각 줄은 단어 하나에 대한 동의어 그룹을 나타내며, 그 단어가 줄의 맨 앞에 옵니다. 동의어는 다음과 같이 공백으로 구분합니다.

    ```text
    word syn1 syn2 syn3
    ```

-   샵(`#`) 기호는 주석 구분자입니다. 줄의 어느 위치에나 나타날 수 있습니다. 줄의 나머지 부분은 건너뜁니다.

예는 `$SHAREDIR/tsearch_data/`에 설치되는 `xsyn_sample.rules`를 참고하세요.

## F.13.2. 사용법 {#DICT-XSYN-USAGE}

`dict_xsyn` 확장을 설치하면 텍스트 검색 템플릿 `xsyn_template`과 이를 바탕으로 기본 매개변수를 가진 사전 `xsyn`이 생성됩니다. 매개변수를 변경할 수 있습니다. 예를 들면 다음과 같습니다.

```text
mydb# ALTER TEXT SEARCH DICTIONARY xsyn (RULES='my_rules', KEEPORIG=false);
ALTER TEXT SEARCH DICTIONARY
```

또는 템플릿을 바탕으로 새 사전을 생성할 수도 있습니다.

사전을 테스트하려면 다음과 같이 해 볼 수 있습니다.

```text
mydb=# SELECT ts_lexize('xsyn', 'word');
      ts_lexize
-----------------------
 {syn1,syn2,syn3}

mydb# ALTER TEXT SEARCH DICTIONARY xsyn (RULES='my_rules', KEEPORIG=true);
ALTER TEXT SEARCH DICTIONARY

mydb=# SELECT ts_lexize('xsyn', 'word');
      ts_lexize
-----------------------
 {word,syn1,syn2,syn3}

mydb# ALTER TEXT SEARCH DICTIONARY xsyn (RULES='my_rules', KEEPORIG=false, MATCHSYNONYMS=true);
ALTER TEXT SEARCH DICTIONARY

mydb=# SELECT ts_lexize('xsyn', 'syn1');
      ts_lexize
-----------------------
 {syn1,syn2,syn3}

mydb# ALTER TEXT SEARCH DICTIONARY xsyn (RULES='my_rules', KEEPORIG=true, MATCHORIG=false, KEEPSYNONYMS=false);
ALTER TEXT SEARCH DICTIONARY

mydb=# SELECT ts_lexize('xsyn', 'syn1');
      ts_lexize
-----------------------
 {word}
```

실제 사용에서는 [12장](textsearch.md)에서 설명하는 것처럼 텍스트 검색 구성에 포함하게 됩니다. 이는 다음과 같은 모습일 수 있습니다.

```sql
ALTER TEXT SEARCH CONFIGURATION english
    ALTER MAPPING FOR word, asciiword WITH xsyn, english_stem;
```
