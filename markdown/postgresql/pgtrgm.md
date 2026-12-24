<!-- 원문: https://www.postgresql.org/docs/19/pgtrgm.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.37. pg_trgm: 트라이그램 일치를 사용한 텍스트 유사도 지원 {#PGTRGM}

`pg_trgm` 모듈은 트라이그램 일치를 바탕으로 영숫자 텍스트의 유사도를 결정하는 함수와 연산자, 그리고 비슷한 문자열을 빠르게 검색하는 것을 지원하는 인덱스 연산자 클래스를 제공합니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.37.1. 트라이그램(또는 트라이그래프) 개념 {#PGTRGM-CONCEPTS}

트라이그램은 문자열에서 가져온 연속된 세 문자의 그룹입니다. 두 문자열이 공유하는 트라이그램의 수를 세어 두 문자열의 유사도를 측정할 수 있습니다. 이 간단한 아이디어는 많은 자연어에서 단어의 유사도를 측정하는 데 매우 효과적인 것으로 밝혀졌습니다.

!!! note "Note"

    `pg_trgm`은 문자열에서 트라이그램을 추출할 때 단어가 아닌 문자(영숫자가 아닌 문자)를 무시합니다. 문자열에 들어 있는 트라이그램의 집합을 결정할 때 각 단어는 앞에 공백 두 개, 뒤에 공백 한 개가 붙은 것으로 간주됩니다. 예를 들어 문자열 "`cat`"의 트라이그램 집합은 "` c`", " `ca`", "`cat`", "`at` "입니다. 문자열 "`foo|bar`"의 트라이그램 집합은 "` f`", " `fo`", "`foo`", "`oo` ", "` b`", " `ba`", "`bar`", "`ar` "입니다.

## F.37.2. 함수와 연산자 {#PGTRGM-FUNCS-OPS}

`pg_trgm` 모듈이 제공하는 함수는 [표 F.27](#PGTRGM-FUNC-TABLE)에, 연산자는 [표 F.28](#PGTRGM-OP-TABLE)에 나와 있습니다.

<a id="PGTRGM-FUNC-TABLE"></a>**표 F.27. `pg_trgm` 함수**

| 함수<br>설명 |
| --- |
| `similarity ( text, text )` → `real`<br>두 인수가 얼마나 비슷한지 나타내는 숫자를 반환합니다. 결과의 범위는 0(두 문자열이 완전히 다름을 나타냄)에서 1(두 문자열이 동일함을 나타냄)까지입니다. |
| `show_trgm ( text )` → `text[]`<br>지정한 문자열에 있는 모든 트라이그램의 배열을 반환합니다. (실제로는 디버깅을 제외하면 거의 유용하지 않습니다.) |
| `word_similarity ( text, text )` → `real`<br>첫 번째 문자열의 트라이그램 집합과, 두 번째 문자열의 순서 있는 트라이그램 집합의 임의의 연속된 범위 사이의 가장 큰 유사도를 나타내는 숫자를 반환합니다. 자세한 내용은 아래의 설명을 참고하세요. |
| `strict_word_similarity ( text, text )` → `real`<br>`word_similarity`와 같지만 범위 경계가 단어 경계와 일치하도록 강제합니다. 단어에 걸친 트라이그램은 없으므로, 이 함수는 실제로 첫 번째 문자열과 두 번째 문자열의 임의의 연속된 단어 범위 사이의 가장 큰 유사도를 반환합니다. |
| `show_limit ()` → `real`<br>`%` 연산자가 사용하는 현재 유사도 임곗값을 반환합니다. 이는 예를 들어 두 단어가 서로의 철자 오류로 간주될 만큼 충분히 비슷하다고 판단하기 위한 최소 유사도를 설정합니다. (*사용 중단됨*. 대신 `SHOW pg_trgm.similarity_threshold`를 사용하세요.) |
| `set_limit ( real )` → `real`<br>`%` 연산자가 사용하는 현재 유사도 임곗값을 설정합니다. 임곗값은 0과 1 사이여야 합니다(기본값은 0.3). 전달된 것과 같은 값을 반환합니다. (*사용 중단됨*. 대신 `SET pg_trgm.similarity_threshold`를 사용하세요.) |

다음 예를 살펴보세요.

```bash
# SELECT word_similarity('word', 'two words');
 word_similarity
-----------------
             0.8
(1 row)
```

첫 번째 문자열에서 트라이그램 집합은 `{" w"," wo","wor","ord","rd "}`입니다. 두 번째 문자열에서 순서 있는 트라이그램 집합은 `{" t"," tw","two","wo "," w"," wo","wor","ord","rds","ds "}`입니다. 두 번째 문자열의 순서 있는 트라이그램 집합에서 가장 비슷한 범위는 `{" w"," wo","wor","ord"}`이며 유사도는 `0.8`입니다.

이 함수는 첫 번째 문자열과 두 번째 문자열의 임의의 부분 문자열 사이의 가장 큰 유사도로 대략 이해할 수 있는 값을 반환합니다. 하지만 이 함수는 범위의 경계에 패딩을 추가하지 않습니다. 따라서 일치하지 않는 단어 경계를 제외하고, 두 번째 문자열에 있는 추가 문자의 수는 고려되지 않습니다.

한편 `strict_word_similarity`는 두 번째 문자열에서 단어의 범위를 선택합니다. 위의 예에서 `strict_word_similarity`는 단어 하나로 된 범위 `'words'`를 선택하며, 그 트라이그램 집합은 `{" w"," wo","wor","ord","rds","ds "}`입니다.

```bash
# SELECT strict_word_similarity('word', 'two words'), similarity('word', 'words');
 strict_word_similarity | similarity
------------------------+------------
               0.571429 |   0.571429
(1 row)
```

따라서 `strict_word_similarity` 함수는 전체 단어에 대한 유사도를 찾는 데 유용하고, `word_similarity`는 단어의 일부에 대한 유사도를 찾는 데 더 적합합니다.

<a id="PGTRGM-OP-TABLE"></a>**표 F.28. `pg_trgm` 연산자**

| 연산자<br>설명 |
| --- |
| `text % text` → `boolean`<br>인수들의 유사도가 `pg_trgm.similarity_threshold`로 설정한 현재 유사도 임곗값보다 크면 `true`를 반환합니다. |
| `text <% text` → `boolean`<br>첫 번째 인수의 트라이그램 집합과 두 번째 인수의 순서 있는 트라이그램 집합의 연속된 범위 사이의 유사도가 `pg_trgm.word_similarity_threshold` 매개변수로 설정한 현재 단어 유사도 임곗값보다 크면 `true`를 반환합니다. |
| `text %> text` → `boolean`<br>`<%` 연산자의 교환자입니다. |
| `text <<% text` → `boolean`<br>두 번째 인수에 단어 경계와 일치하는 순서 있는 트라이그램 집합의 연속된 범위가 있고, 첫 번째 인수의 트라이그램 집합에 대한 그 유사도가 `pg_trgm.strict_word_similarity_threshold` 매개변수로 설정한 현재 엄격한 단어 유사도 임곗값보다 크면 `true`를 반환합니다. |
| `text %>> text` → `boolean`<br>`<<%` 연산자의 교환자입니다. |
| `text <-> text` → `real`<br>인수들 사이의 "거리", 즉 1에서 `similarity()` 값을 뺀 값을 반환합니다. |
| `text <<-> text` → `real`<br>인수들 사이의 "거리", 즉 1에서 `word_similarity()` 값을 뺀 값을 반환합니다. |
| `text <->> text` → `real`<br>`<<->` 연산자의 교환자입니다. |
| `text <<<-> text` → `real`<br>인수들 사이의 "거리", 즉 1에서 `strict_word_similarity()` 값을 뺀 값을 반환합니다. |
| `text <->>> text` → `real`<br>`<<<->` 연산자의 교환자입니다. |

## F.37.3. GUC 매개변수 {#PGTRGM-GUC}

<a id="GUC-PGTRGM-SIMILARITY-THRESHOLD"></a>`pg_trgm.similarity_threshold` (`real`)
:   `%` 연산자가 사용하는 현재 유사도 임곗값을 설정합니다. 임곗값은 0과 1 사이여야 합니다(기본값은 0.3).

<a id="GUC-PGTRGM-WORD-SIMILARITY-THRESHOLD"></a>`pg_trgm.word_similarity_threshold` (`real`)
:   `<%`와 `%>` 연산자가 사용하는 현재 단어 유사도 임곗값을 설정합니다. 임곗값은 0과 1 사이여야 합니다(기본값은 0.6).

<a id="GUC-PGTRGM-STRICT-WORD-SIMILARITY-THRESHOLD"></a>`pg_trgm.strict_word_similarity_threshold` (`real`)
:   `<<%`와 `%>>` 연산자가 사용하는 현재 엄격한 단어 유사도 임곗값을 설정합니다. 임곗값은 0과 1 사이여야 합니다(기본값은 0.5).

## F.37.4. 인덱스 지원 {#PGTRGM-INDEX}

`pg_trgm` 모듈은 매우 빠른 유사도 검색을 위해 텍스트 열에 인덱스를 만들 수 있게 하는 GiST 및 GIN 인덱스 연산자 클래스를 제공합니다. 이 인덱스 유형은 위에서 설명한 유사도 연산자를 지원하며, 추가로 `LIKE`, `ILIKE`, `~`, `~*`, `=` 쿼리에 대한 트라이그램 기반 인덱스 검색도 지원합니다. `pg_trgm`의 기본 빌드에서 유사도 비교는 대소문자를 구분하지 않습니다. 부등 연산자는 지원되지 않습니다. 등호 연산자의 경우 이 인덱스들이 일반 B-tree 인덱스만큼 효율적이지 않을 수 있다는 점에 유의하세요.

예를 들면 다음과 같습니다.

```sql
CREATE TABLE test_trgm (t text);
CREATE INDEX trgm_idx ON test_trgm USING GIST (t gist_trgm_ops);
```

또는 다음과 같이 할 수도 있습니다.

```sql
CREATE INDEX trgm_idx ON test_trgm USING GIN (t gin_trgm_ops);
```

`gist_trgm_ops` GiST 연산자 클래스는 트라이그램의 집합을 비트맵 시그니처로 근사합니다. 선택적 정수 매개변수 `siglen`은 시그니처 길이를 바이트 단위로 결정합니다. 기본 길이는 12바이트입니다. 시그니처 길이의 유효한 값은 1바이트에서 2024바이트 사이입니다. 시그니처가 길수록 검색이 더 정밀해지지만(인덱스의 더 작은 부분과 더 적은 힙 페이지를 스캔), 인덱스가 더 커집니다.

시그니처 길이가 32바이트인 그러한 인덱스를 만드는 예는 다음과 같습니다.

```sql
CREATE INDEX trgm_idx ON test_trgm USING GIST (t gist_trgm_ops(siglen=32));
```

이제 유사도 검색에 사용할 수 있는 `t` 열의 인덱스가 생깁니다. 일반적인 쿼리는 다음과 같습니다.

```sql
SELECT t, similarity(t, 'word') AS sml
  FROM test_trgm
  WHERE t % 'word'
  ORDER BY sml DESC, t;
```

이 쿼리는 텍스트 열에서 `word`와 충분히 비슷한 모든 값을 가장 잘 일치하는 것부터 가장 덜 일치하는 것 순으로 정렬하여 반환합니다. 인덱스를 사용하여 매우 큰 데이터 집합에서도 빠르게 수행됩니다.

위 쿼리의 변형은 다음과 같습니다.

```sql
SELECT t, t <-> 'word' AS dist
  FROM test_trgm
  ORDER BY dist LIMIT 10;
```

이는 GiST 인덱스로는 상당히 효율적으로 구현할 수 있지만 GIN 인덱스로는 그렇지 않습니다. 가장 가까운 일치 항목을 소수만 원하는 경우에는 보통 첫 번째 형식보다 낫습니다.

단어 유사도나 엄격한 단어 유사도에도 `t` 열의 인덱스를 사용할 수 있습니다. 일반적인 쿼리는 다음과 같습니다.

```sql
SELECT t, word_similarity('word', t) AS sml
  FROM test_trgm
  WHERE 'word' <% t
  ORDER BY sml DESC, t;
```

그리고 다음은

```sql
SELECT t, strict_word_similarity('word', t) AS sml
  FROM test_trgm
  WHERE 'word' <<% t
  ORDER BY sml DESC, t;
```

이 쿼리는 텍스트 열에서, 해당하는 순서 있는 트라이그램 집합에 `word`의 트라이그램 집합과 충분히 비슷한 연속된 범위가 있는 모든 값을 가장 잘 일치하는 것부터 가장 덜 일치하는 것 순으로 정렬하여 반환합니다. 인덱스를 사용하여 매우 큰 데이터 집합에서도 빠르게 수행됩니다.

위 쿼리의 가능한 변형은 다음과 같습니다.

```sql
SELECT t, 'word' <<-> t AS dist
  FROM test_trgm
  ORDER BY dist LIMIT 10;
```

그리고 다음은

```sql
SELECT t, 'word' <<<-> t AS dist
  FROM test_trgm
  ORDER BY dist LIMIT 10;
```

이는 GiST 인덱스로는 상당히 효율적으로 구현할 수 있지만 GIN 인덱스로는 그렇지 않습니다.

PostgreSQL 9.1부터 이 인덱스 유형은 `LIKE`와 `ILIKE`에 대한 인덱스 검색도 지원합니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM test_trgm WHERE t LIKE '%foo%bar';
```

인덱스 검색은 검색 문자열에서 트라이그램을 추출한 다음 인덱스에서 이를 찾는 방식으로 동작합니다. 검색 문자열에 트라이그램이 많을수록 인덱스 검색이 더 효과적입니다. B-tree 기반 검색과 달리 검색 문자열이 왼쪽에 고정되어 있을 필요가 없습니다.

PostgreSQL 9.3부터 이 인덱스 유형은 정규식 일치(`~`와 `~*` 연산자)에 대한 인덱스 검색도 지원합니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM test_trgm WHERE t ~ '(foo|bar)';
```

인덱스 검색은 정규식에서 트라이그램을 추출한 다음 인덱스에서 이를 찾는 방식으로 동작합니다. 정규식에서 추출할 수 있는 트라이그램이 많을수록 인덱스 검색이 더 효과적입니다. B-tree 기반 검색과 달리 검색 문자열이 왼쪽에 고정되어 있을 필요가 없습니다.

`LIKE` 검색과 정규식 검색 모두에서, 추출할 수 있는 트라이그램이 없는 패턴은 전체 인덱스 스캔으로 퇴화한다는 점을 염두에 두세요.

GiST 인덱싱과 GIN 인덱싱 가운데 어느 것을 선택할지는 다른 곳에서 설명하는 GiST와 GIN의 상대적인 성능 특성에 따라 달라집니다.

## F.37.5. 텍스트 검색 통합 {#PGTRGM-TEXT-SEARCH}

트라이그램 일치는 전문 검색 인덱스와 함께 사용할 때 매우 유용한 도구입니다. 특히 전문 검색 메커니즘으로는 직접 일치하지 않는, 철자가 틀린 입력 단어를 인식하는 데 도움이 될 수 있습니다.

첫 번째 단계는 문서에 있는 모든 고유한 단어가 들어 있는 보조 테이블을 생성하는 것입니다.

```sql
CREATE TABLE words AS SELECT word FROM
        ts_stat('SELECT to_tsvector(''simple'', bodytext) FROM documents');
```

여기서 `documents`는 검색하려는 텍스트 필드 `bodytext`가 있는 테이블입니다. 언어별 구성을 사용하는 대신 `to_tsvector` 함수와 함께 `simple` 구성을 사용하는 이유는 원래의(어간을 추출하지 않은) 단어 목록이 필요하기 때문입니다.

다음으로 단어 열에 트라이그램 인덱스를 만듭니다.

```sql
CREATE INDEX words_idx ON words USING GIN (word gin_trgm_ops);
```

이제 앞의 예와 비슷한 `SELECT` 쿼리를 사용하여 사용자 검색어에서 철자가 틀린 단어의 철자를 제안할 수 있습니다. 유용한 추가 테스트는 선택된 단어의 길이도 철자가 틀린 단어와 비슷할 것을 요구하는 것입니다.

!!! note "Note"

    `words` 테이블은 별도의 정적 테이블로 생성되었으므로, 문서 모음에 대해 적당히 최신 상태를 유지하도록 주기적으로 다시 생성해야 합니다. 정확히 최신 상태로 유지하는 것은 보통 필요하지 않습니다.

## F.37.6. 참조 대상 {#PGTRGM-REFERENCES}

GiST 개발 사이트 [http://www.sai.msu.su/~megera/postgres/gist/](http://www.sai.msu.su/~megera/postgres/gist/)

Tsearch2 개발 사이트 [http://www.sai.msu.su/~megera/postgres/gist/tsearch/V2/](http://www.sai.msu.su/~megera/postgres/gist/tsearch/V2/)

## F.37.7. 저자 {#PGTRGM-AUTHORS}

Oleg Bartunov [oleg@sai.msu.su](mailto:oleg@sai.msu.su), 모스크바, 모스크바 대학교, 러시아

Teodor Sigaev [teodor@sigaev.ru](mailto:teodor@sigaev.ru), 모스크바, Delta-Soft Ltd., 러시아

Alexander Korotkov [a.korotkov@postgrespro.ru](mailto:a.korotkov@postgrespro.ru), 모스크바, Postgres Professional, 러시아

문서: Christopher Kings-Lynne

이 모듈은 러시아 모스크바의 Delta-Soft Ltd.가 후원합니다.
