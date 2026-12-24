<!-- 원문: https://www.postgresql.org/docs/19/fuzzystrmatch.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.16. fuzzystrmatch: 문자열의 유사도와 거리 결정 {#FUZZYSTRMATCH}

`fuzzystrmatch` 모듈은 문자열 사이의 유사도와 거리를 결정하는 여러 함수를 제공합니다.

!!! caution "Caution"

    현재 `soundex`, `metaphone`, `dmetaphone`, `dmetaphone_alt` 함수는 멀티바이트 인코딩(예: UTF-8)에서 잘 동작하지 않습니다. 그런 데이터에는 `daitch_mokotoff`나 `levenshtein`을 사용하세요.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.16.1. Soundex {#FUZZYSTRMATCH-SOUNDEX}

Soundex 시스템은 비슷하게 들리는 이름을 같은 코드로 변환하여 일치시키는 방법입니다. 1880년, 1900년, 1910년의 미국 인구 조사에서 처음 사용되었습니다. Soundex는 영어가 아닌 이름에는 별로 유용하지 않다는 점에 유의하세요.

`fuzzystrmatch` 모듈은 Soundex 코드를 다루는 함수를 두 개 제공합니다.

```text
soundex(text) returns text
difference(text, text) returns int
```

`soundex` 함수는 문자열을 Soundex 코드로 변환합니다. `difference` 함수는 두 문자열을 Soundex 코드로 변환한 다음 일치하는 코드 위치의 수를 보고합니다. Soundex 코드는 네 문자이므로 결과의 범위는 0에서 4까지이며, 0은 전혀 일치하지 않음을, 4는 정확히 일치함을 나타냅니다. (따라서 이 함수의 이름은 잘못 붙여진 것입니다. `similarity`가 더 나은 이름이었을 것입니다.)

다음은 몇 가지 사용 예입니다.

```sql
SELECT soundex('hello world!');

SELECT soundex('Anne'), soundex('Ann'), difference('Anne', 'Ann');
SELECT soundex('Anne'), soundex('Andrew'), difference('Anne', 'Andrew');
SELECT soundex('Anne'), soundex('Margaret'), difference('Anne', 'Margaret');

CREATE TABLE s (nm text);

INSERT INTO s VALUES ('john');
INSERT INTO s VALUES ('joan');
INSERT INTO s VALUES ('wobbly');
INSERT INTO s VALUES ('jack');

SELECT * FROM s WHERE soundex(nm) = soundex('john');

SELECT * FROM s WHERE difference(s.nm, 'john') > 2;
```

## F.16.2. Daitch-Mokotoff Soundex {#FUZZYSTRMATCH-DAITCH-MOKOTOFF}

원래 Soundex 시스템과 마찬가지로 Daitch-Mokotoff Soundex는 비슷하게 들리는 이름을 같은 코드로 변환하여 일치시킵니다. 하지만 Daitch-Mokotoff Soundex는 원래 시스템보다 영어가 아닌 이름에 훨씬 더 유용합니다. 원래 시스템에 비해 크게 개선된 점은 다음과 같습니다.

-   코드가 의미 있는 처음 네 글자가 아니라 여섯 글자를 바탕으로 합니다.

-   한 글자 또는 글자 조합이 일곱 가지가 아니라 열 가지 가능한 코드로 매핑됩니다.

-   연속된 두 글자가 하나의 소리를 가지는 경우 하나의 숫자로 코드화됩니다.

-   한 글자 또는 글자 조합이 서로 다른 소리를 가질 수 있는 경우, 모든 가능성을 다루기 위해 여러 코드가 출력됩니다.

이 함수는 입력에 대한 Daitch-Mokotoff soundex 코드를 생성합니다.

```text
daitch_mokotoff(source text) returns text[]
```

그럴듯한 발음이 얼마나 많은지에 따라 결과에 하나 이상의 코드가 들어 있을 수 있으므로 배열로 표현됩니다.

Daitch-Mokotoff soundex 코드는 6자리로만 이루어지므로, `source`는 가급적 단어나 이름 하나여야 합니다.

몇 가지 예는 다음과 같습니다.

```text
SELECT daitch_mokotoff('George');
 daitch_mokotoff
-----------------
 {595000}

SELECT daitch_mokotoff('John');
 daitch_mokotoff
-----------------
 {160000,460000}

SELECT daitch_mokotoff('Bierschbach');
                      daitch_mokotoff
-----------------------------------------------------------
 {794575,794574,794750,794740,745750,745740,747500,747400}

SELECT daitch_mokotoff('Schwartzenegger');
 daitch_mokotoff
-----------------
 {479465}
```

단일 이름을 일치시킬 때는 반환된 텍스트 배열을 `&&` 연산자로 직접 비교할 수 있습니다. 겹치는 것이 하나라도 있으면 일치로 간주할 수 있습니다. 효율을 위해 GIN 인덱스를 사용할 수 있습니다. [65.4절](https://www.postgresql.org/docs/19/gin.html)과 다음 예를 참고하세요.

```sql
CREATE TABLE s (nm text);
CREATE INDEX ix_s_dm ON s USING gin (daitch_mokotoff(nm)) WITH (fastupdate = off);

INSERT INTO s (nm) VALUES
  ('Schwartzenegger'),
  ('John'),
  ('James'),
  ('Steinman'),
  ('Steinmetz');

SELECT * FROM s WHERE daitch_mokotoff(nm) && daitch_mokotoff('Swartzenegger');
SELECT * FROM s WHERE daitch_mokotoff(nm) && daitch_mokotoff('Jane');
SELECT * FROM s WHERE daitch_mokotoff(nm) && daitch_mokotoff('Jens');
```

임의의 개수의 이름을 임의의 순서로 인덱싱하고 일치시키려면 전문 검색 기능을 사용할 수 있습니다. [12장](textsearch.md)과 다음 예를 참고하세요.

```sql
CREATE FUNCTION soundex_tsvector(v_name text) RETURNS tsvector
BEGIN ATOMIC
  SELECT to_tsvector('simple',
                     string_agg(array_to_string(daitch_mokotoff(n), ' '), ' '))
  FROM regexp_split_to_table(v_name, '\s+') AS n;
END;

CREATE FUNCTION soundex_tsquery(v_name text) RETURNS tsquery
BEGIN ATOMIC
  SELECT string_agg('(' || array_to_string(daitch_mokotoff(n), '|') || ')', '&')::tsquery
  FROM regexp_split_to_table(v_name, '\s+') AS n;
END;

CREATE TABLE s (nm text);
CREATE INDEX ix_s_txt ON s USING gin (soundex_tsvector(nm)) WITH (fastupdate = off);

INSERT INTO s (nm) VALUES
  ('John Doe'),
  ('Jane Roe'),
  ('Public John Q.'),
  ('George Best'),
  ('John Yamson');

SELECT * FROM s WHERE soundex_tsvector(nm) @@ soundex_tsquery('john');
SELECT * FROM s WHERE soundex_tsvector(nm) @@ soundex_tsquery('jane doe');
SELECT * FROM s WHERE soundex_tsvector(nm) @@ soundex_tsquery('john public');
SELECT * FROM s WHERE soundex_tsvector(nm) @@ soundex_tsquery('besst, giorgio');
SELECT * FROM s WHERE soundex_tsvector(nm) @@ soundex_tsquery('Jameson John');
```

인덱스 재검사 중에 soundex 코드를 다시 계산하는 것을 피하려면, 표현식에 대한 인덱스 대신 별도의 열에 대한 인덱스를 사용할 수 있습니다. 여기에는 저장된 생성 열을 사용할 수 있습니다. [5.4절](ddl-generated-columns.md)을 참고하세요.

## F.16.3. Levenshtein {#FUZZYSTRMATCH-LEVENSHTEIN}

이 함수는 두 문자열 사이의 Levenshtein 거리를 계산합니다.

```text
levenshtein(source text, target text, ins_cost int, del_cost int, sub_cost int) returns int
levenshtein(source text, target text) returns int
levenshtein_less_equal(source text, target text, ins_cost int, del_cost int, sub_cost int, max_d int) returns int
levenshtein_less_equal(source text, target text, max_d int) returns int
```

`source`와 `target`은 모두 최대 255자인 null이 아닌 임의의 문자열일 수 있습니다. 비용 매개변수는 각각 문자 삽입, 삭제, 대체에 얼마의 비용을 매길지 지정합니다. 함수의 두 번째 버전처럼 비용 매개변수를 생략할 수 있으며, 그 경우 모두 기본값 1이 됩니다.

`levenshtein_less_equal`은 작은 거리에만 관심이 있을 때 사용하는, Levenshtein 함수의 가속 버전입니다. 실제 거리가 `max_d` 이하이면 `levenshtein_less_equal`은 정확한 거리를 반환하고, 그렇지 않으면 `max_d`보다 큰 어떤 값을 반환합니다. `max_d`가 음수이면 동작은 `levenshtein`과 같습니다.

예를 들면 다음과 같습니다.

```text
test=# SELECT levenshtein('GUMBO', 'GAMBOL');
 levenshtein
-------------
           2
(1 row)

test=# SELECT levenshtein('GUMBO', 'GAMBOL', 2, 1, 1);
 levenshtein
-------------
           3
(1 row)

test=# SELECT levenshtein_less_equal('extensive', 'exhaustive', 2);
 levenshtein_less_equal
------------------------
                      3
(1 row)

test=# SELECT levenshtein_less_equal('extensive', 'exhaustive', 4);
 levenshtein_less_equal
------------------------
                      4
(1 row)
```

## F.16.4. Metaphone {#FUZZYSTRMATCH-METAPHONE}

Metaphone은 Soundex와 마찬가지로 입력 문자열을 대표하는 코드를 구성한다는 아이디어를 바탕으로 합니다. 그러면 두 문자열의 코드가 같을 때 두 문자열이 비슷하다고 간주합니다.

이 함수는 입력 문자열의 metaphone 코드를 계산합니다.

```text
metaphone(source text, max_output_length int) returns text
```

`source`는 최대 255자인 null이 아닌 문자열이어야 합니다. `max_output_length`는 출력 metaphone 코드의 최대 길이를 설정합니다. 더 길면 출력이 이 길이로 잘립니다.

예를 들면 다음과 같습니다.

```text
test=# SELECT metaphone('GUMBO', 4);
 metaphone
-----------
 KM
(1 row)
```

## F.16.5. Double Metaphone {#FUZZYSTRMATCH-DOUBLE-METAPHONE}

Double Metaphone 시스템은 주어진 입력 문자열에 대해 두 개의 "비슷한 소리" 문자열, 즉 "주(primary)" 문자열과 "대체(alternate)" 문자열을 계산합니다. 대부분의 경우 둘은 같지만, 특히 영어가 아닌 이름의 경우 발음에 따라 조금 다를 수 있습니다. 다음 함수들은 주 코드와 대체 코드를 계산합니다.

```text
dmetaphone(source text) returns text
dmetaphone_alt(source text) returns text
```

입력 문자열의 길이에는 제한이 없습니다.

예를 들면 다음과 같습니다.

```text
test=# SELECT dmetaphone('gumbo');
 dmetaphone
------------
 KMP
(1 row)
```
