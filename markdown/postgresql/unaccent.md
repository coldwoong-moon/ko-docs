<!-- 원문: https://www.postgresql.org/docs/19/unaccent.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.50. unaccent: 발음 구별 기호를 제거하는 텍스트 검색 사전 {#UNACCENT}

`unaccent`는 어휘소에서 악센트(발음 구별 기호)를 제거하는 텍스트 검색 사전입니다. 이는 필터링 사전입니다. 즉 사전의 일반적인 동작과 달리, 그 출력이 항상 (있으면) 다음 사전으로 전달됩니다. 이를 통해 전문 검색에서 악센트를 구분하지 않는 처리를 할 수 있습니다.

`unaccent`의 현재 구현은 `thesaurus` 사전의 정규화 사전으로 사용할 수 없습니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.50.1. 구성 {#UNACCENT-CONFIGURATION}

`unaccent` 사전은 다음 옵션을 받습니다.

-   `RULES`는 변환 규칙 목록이 들어 있는 파일의 기본 이름입니다. 이 파일은 `$SHAREDIR/tsearch_data/`에 저장해야 합니다(여기에서 `$SHAREDIR`은 PostgreSQL 설치의 공유 데이터 디렉터리를 의미합니다). 파일 이름은 `.rules`로 끝나야 합니다(이는 `RULES` 매개변수에 포함하지 않습니다).

규칙 파일의 형식은 다음과 같습니다.

-   각 줄은 악센트가 있는 문자와 그 뒤에 오는 악센트가 없는 문자로 이루어진 변환 규칙 하나를 나타냅니다. 첫 번째 문자가 두 번째 문자로 변환됩니다. 예를 들면 다음과 같습니다.

    ```text
    À        A
    Á        A
    Â        A
    Ã        A
    Ä        A
    Å        A
    Æ        AE
    ```

    두 문자는 공백으로 구분해야 하며, 줄의 앞이나 뒤에 있는 공백은 무시됩니다.

-   또는 한 줄에 문자가 하나만 주어지면 그 문자가 나타나는 곳은 모두 삭제됩니다. 이는 악센트가 별도의 문자로 표현되는 언어에서 유용합니다.

-   실제로 각 "문자"는 공백이 들어 있지 않은 임의의 문자열일 수 있으므로, `unaccent` 사전은 발음 구별 기호 제거 외에 다른 종류의 부분 문자열 대체에도 사용할 수 있습니다.

-   숫자 기호와 같은 일부 문자는 변환 규칙에 공백이 필요할 수 있습니다. 이 경우 변환된 문자를 큰따옴표로 둘러쌀 수 있습니다. 변환된 문자에 큰따옴표를 포함할 때는 두 번째 큰따옴표로 이스케이프해야 합니다. 예를 들면 다음과 같습니다.

    ```text
    ¼      " 1/4"
    ½      " 1/2"
    ¾      " 3/4"
    “       """"
    ”       """"
    ```

-   다른 PostgreSQL 텍스트 검색 구성 파일과 마찬가지로 규칙 파일은 UTF-8 인코딩으로 저장해야 합니다. 데이터는 로드될 때 현재 데이터베이스의 인코딩으로 자동 변환됩니다. 변환할 수 없는 문자가 들어 있는 줄은 조용히 무시되므로, 규칙 파일에는 현재 인코딩에 적용할 수 없는 규칙이 들어 있어도 됩니다.

대부분의 유럽 언어에 바로 유용한 더 완전한 예는 `unaccent` 모듈을 설치할 때 `$SHAREDIR/tsearch_data/`에 설치되는 `unaccent.rules`에서 찾을 수 있습니다. 이 규칙 파일은 악센트가 있는 문자를 악센트가 없는 같은 문자로 변환하고, 합자를 동등한 일련의 단순한 문자로 확장합니다(예를 들어 Æ를 AE로).

## F.50.2. 사용법 {#UNACCENT-USAGE}

`unaccent` 확장을 설치하면 텍스트 검색 템플릿 `unaccent`와 이를 바탕으로 한 사전 `unaccent`가 생성됩니다. `unaccent` 사전에는 기본 매개변수 설정 `RULES='unaccent'`가 있으므로 표준 `unaccent.rules` 파일과 함께 즉시 사용할 수 있습니다. 원한다면 매개변수를 변경할 수 있습니다. 예를 들면 다음과 같습니다.

```text
mydb=# ALTER TEXT SEARCH DICTIONARY unaccent (RULES='my_rules');
```

또는 템플릿을 바탕으로 새 사전을 생성할 수도 있습니다.

사전을 테스트하려면 다음과 같이 해 볼 수 있습니다.

```text
mydb=# SELECT ts_lexize('unaccent', 'Hôtel');
 ts_lexize
-----------
 {Hotel}
(1 row)
```

다음은 `unaccent` 사전을 텍스트 검색 구성에 삽입하는 방법을 보여 주는 예입니다.

```text
mydb=# CREATE TEXT SEARCH CONFIGURATION fr ( COPY = french );
mydb=# ALTER TEXT SEARCH CONFIGURATION fr
        ALTER MAPPING FOR hword, hword_part, word
        WITH unaccent, french_stem;
mydb=# SELECT to_tsvector('fr', 'Hôtels de la Mer');
    to_tsvector
-------------------
 'hotel':1 'mer':4
(1 row)

mydb=# SELECT to_tsvector('fr', 'Hôtel de la Mer') @@ to_tsquery('fr', 'Hotels');
 ?column?
----------
 t
(1 row)

mydb=# SELECT ts_headline('fr', 'Hôtel de la Mer', to_tsquery('fr', 'Hotels'));
      ts_headline
------------------------
 <b>Hôtel</b> de la Mer
(1 row)
```

## F.50.3. 함수 {#UNACCENT-FUNCTIONS}

`unaccent()` 함수는 주어진 문자열에서 악센트(발음 구별 기호)를 제거합니다. 기본적으로 `unaccent` 유형 사전의 래퍼이지만, 일반적인 텍스트 검색 문맥 밖에서도 사용할 수 있습니다.

```text
unaccent([dictionary regdictionary, ] string text) returns text
```

`dictionary` 인수를 생략하면 `unaccent`라는 이름을 가지고 `unaccent()` 함수 자체와 같은 스키마에 있는 텍스트 검색 사전이 사용됩니다.

예를 들면 다음과 같습니다.

```sql
SELECT unaccent('unaccent', 'Hôtel');
SELECT unaccent('Hôtel');
```
