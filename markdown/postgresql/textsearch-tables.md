<!-- 원문: https://www.postgresql.org/docs/19/textsearch-tables.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 12.2. 테이블과 인덱스 {#TEXTSEARCH-TABLES}

앞 절의 예제는 단순한 상수 문자열을 사용한 전문 매칭을 보여 주었습니다. 이 절에서는 선택적으로 인덱스를 사용하여 테이블 데이터를 검색하는 방법을 보여 줍니다.

## 12.2.1. 테이블 검색 {#TEXTSEARCH-TABLES-SEARCH}

인덱스 없이 전문 검색을 할 수 있습니다. `body` 필드에 단어 `friend`가 들어 있는 각 행의 `title`을 출력하는 간단한 쿼리는 다음과 같습니다.

```sql
SELECT title
FROM pgweb
WHERE to_tsvector('english', body) @@ to_tsquery('english', 'friend');
```

이 쿼리는 `friends`와 `friendly` 같은 관련 단어도 찾습니다. 이 단어들은 모두 같은 정규화된 어휘소로 줄어들기 때문입니다.

위 쿼리는 문자열을 구문 분석하고 정규화하는 데 `english` 구성을 사용하도록 지정합니다. 또는 구성 매개변수를 생략할 수 있습니다.

```sql
SELECT title
FROM pgweb
WHERE to_tsvector(body) @@ to_tsquery('friend');
```

이 쿼리는 [default_text_search_config](runtime-config-client.md#GUC-DEFAULT-TEXT-SEARCH-CONFIG)에 설정된 구성을 사용합니다.

더 복잡한 예는 `title`이나 `body`에 `create`와 `table`이 들어 있는 가장 최근 문서 열 개를 선택하는 것입니다.

```sql
SELECT title
FROM pgweb
WHERE to_tsvector(title || ' ' || body) @@ to_tsquery('create & table')
ORDER BY last_mod_date DESC
LIMIT 10;
```

명확하게 하기 위해, 두 필드 가운데 하나에 `NULL`이 들어 있는 행을 찾는 데 필요한 `coalesce` 함수 호출은 생략했습니다.

이 쿼리들은 인덱스 없이도 작동하지만, 가끔 하는 임시 검색을 제외하면 대부분의 애플리케이션에서 이 방법은 너무 느립니다. 텍스트 검색을 실용적으로 사용하려면 보통 인덱스를 만들어야 합니다.

## 12.2.2. 인덱스 만들기 {#TEXTSEARCH-TABLES-INDEX}

텍스트 검색의 속도를 높이기 위해 GIN 인덱스([12.9절](textsearch-indexes.md))를 만들 수 있습니다.

```sql
CREATE INDEX pgweb_idx ON pgweb USING GIN (to_tsvector('english', body));
```

인수가 2개인 버전의 `to_tsvector`를 사용했다는 점에 주목하세요. 구성 이름을 지정하는 텍스트 검색 함수만 표현식 인덱스([11.7절](indexes-expressional.md))에 사용할 수 있습니다. 인덱스 내용이 [default_text_search_config](runtime-config-client.md#GUC-DEFAULT-TEXT-SEARCH-CONFIG)의 영향을 받지 않아야 하기 때문입니다. 영향을 받는다면 서로 다른 항목에 서로 다른 텍스트 검색 구성으로 만든 `tsvector`가 들어 있을 수 있고 어느 것이 어느 것인지 추측할 방법이 없으므로, 인덱스 내용이 일관되지 않을 수 있습니다. 그런 인덱스를 올바르게 덤프하고 복원하는 것은 불가능합니다.

위의 인덱스에서 인수가 두 개인 버전의 `to_tsvector`를 사용했으므로, 같은 구성 이름으로 인수가 2개인 버전의 `to_tsvector`를 사용하는 쿼리 참조만 그 인덱스를 사용합니다. 즉, `WHERE to_tsvector('english', body) @@ 'a & b'`는 인덱스를 사용할 수 있지만 `WHERE to_tsvector(body) @@ 'a & b'`는 사용할 수 없습니다. 이렇게 하면 인덱스 항목을 만드는 데 사용한 것과 같은 구성에서만 인덱스가 사용됩니다.

구성 이름을 다른 열로 지정하는 더 복잡한 표현식 인덱스를 설정할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE INDEX pgweb_idx ON pgweb USING GIN (to_tsvector(config_name, body));
```

여기에서 `config_name`은 `pgweb` 테이블의 열입니다. 이렇게 하면 각 인덱스 항목에 어떤 구성이 사용되었는지 기록하면서 같은 인덱스에 여러 구성을 섞을 수 있습니다. 예를 들어 문서 모음에 서로 다른 언어의 문서가 들어 있을 때 유용합니다. 역시 인덱스를 사용하려는 쿼리는 `WHERE to_tsvector(config_name, body) @@ 'a & b'`처럼 일치하도록 작성해야 합니다.

인덱스는 열들을 연결할 수도 있습니다.

```sql
CREATE INDEX pgweb_idx ON pgweb USING GIN (to_tsvector('english', title || ' ' || body));
```

또 다른 방법은 `to_tsvector`의 출력을 담을 별도의 `tsvector` 열을 만드는 것입니다. 이 열을 원본 데이터에 맞게 자동으로 최신 상태로 유지하려면 저장형 생성된 열을 사용하세요. 다음 예제는 `title`과 `body`를 연결한 것이며, `coalesce`를 사용하여 한 필드가 `NULL`일 때도 다른 필드가 여전히 인덱싱되도록 합니다.

```sql
ALTER TABLE pgweb
    ADD COLUMN textsearchable_index_col tsvector
               GENERATED ALWAYS AS (to_tsvector('english', coalesce(title, '') || ' ' || coalesce(body, ''))) STORED;
```

그런 다음 검색 속도를 높이기 위해 GIN 인덱스를 만듭니다.

```sql
CREATE INDEX textsearch_idx ON pgweb USING GIN (textsearchable_index_col);
```

이제 빠른 전문 검색을 수행할 준비가 되었습니다.

```sql
SELECT title
FROM pgweb
WHERE textsearchable_index_col @@ to_tsquery('create & table')
ORDER BY last_mod_date DESC
LIMIT 10;
```

표현식 인덱스에 비해 별도의 열을 사용하는 방법의 장점 하나는 인덱스를 사용하기 위해 쿼리에서 텍스트 검색 구성을 명시적으로 지정할 필요가 없다는 것입니다. 위의 예제에 나온 것처럼 쿼리는 `default_text_search_config`에 의존할 수 있습니다. 또 다른 장점은 인덱스 일치를 확인하기 위해 `to_tsvector` 호출을 다시 할 필요가 없으므로 검색이 더 빠르다는 것입니다. (이는 GIN 인덱스보다 GiST 인덱스를 사용할 때 더 중요합니다. [12.9절](textsearch-indexes.md)을 참고하세요.) 하지만 표현식 인덱스 방법은 설정하기가 더 간단하고, `tsvector` 표현이 명시적으로 저장되지 않으므로 디스크 공간이 더 적게 필요합니다.
