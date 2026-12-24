<!-- 원문: https://www.postgresql.org/docs/19/textsearch-features.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 12.4. 추가 기능 {#TEXTSEARCH-FEATURES}

이 절에서는 텍스트 검색과 관련하여 유용한 추가 함수와 연산자를 설명합니다.

## 12.4.1. 문서 조작 {#TEXTSEARCH-MANIPULATE-TSVECTOR}

[12.3.1절](textsearch-controls.md#TEXTSEARCH-PARSING-DOCUMENTS)에서는 원시 텍스트 문서를 `tsvector` 값으로 변환하는 방법을 보여 주었습니다. PostgreSQL은 이미 `tsvector` 형식인 문서를 조작하는 데 사용할 수 있는 함수와 연산자도 제공합니다.

`tsvector || tsvector`
:   `tsvector` 연결 연산자는 인수로 주어진 두 벡터의 어휘소와 위치 정보를 결합한 벡터를 반환합니다. 위치와 가중치 레이블은 연결하는 동안 유지됩니다. 오른쪽 벡터에 나타나는 위치는 왼쪽 벡터에 언급된 가장 큰 위치만큼 이동되므로, 결과는 원래의 두 문서 문자열을 연결한 것에 `to_tsvector`를 수행한 결과와 거의 동등합니다. (이 동등성은 정확하지 않습니다. 왼쪽 인수의 끝에서 제거된 불용어는 결과에 영향을 주지 않지만, 텍스트 연결을 사용했다면 오른쪽 인수의 어휘소 위치에 영향을 주었을 것이기 때문입니다.)

    `to_tsvector`를 적용하기 전에 텍스트를 연결하는 대신 벡터 형식에서 연결을 사용하는 장점 하나는 문서의 서로 다른 부분을 서로 다른 구성으로 구문 분석할 수 있다는 것입니다. 또한 `setweight` 함수는 주어진 벡터의 모든 어휘소를 같은 방식으로 표시하므로, 문서의 서로 다른 부분에 서로 다른 가중치로 레이블을 붙이려면 연결하기 전에 텍스트를 구문 분석하고 `setweight`를 수행해야 합니다.

`setweight(vector tsvector, weight "char") returns tsvector`
:   `setweight`는 모든 위치에 주어진 `weight`(`A`, `B`, `C`, `D` 가운데 하나)로 레이블을 붙인 입력 벡터의 복사본을 반환합니다. (`D`는 새 벡터의 기본값이므로 출력에 표시되지 않습니다.) 이 레이블은 벡터를 연결할 때 유지되므로, 순위 함수에서 문서의 서로 다른 부분에서 온 단어에 서로 다른 가중치를 줄 수 있습니다.

    가중치 레이블은 *어휘소*가 아니라 *위치*에 적용된다는 점에 유의하세요. 입력 벡터에서 위치가 제거되었으면 `setweight`는 아무 일도 하지 않습니다.

`length(vector tsvector) returns integer`
:   벡터에 저장된 어휘소의 수를 반환합니다.

`strip(vector tsvector) returns tsvector`
:   주어진 벡터와 같은 어휘소를 나열하지만 위치나 가중치 정보가 없는 벡터를 반환합니다. 결과는 보통 제거되지 않은 벡터보다 훨씬 작지만 덜 유용하기도 합니다. 관련성 순위 매기기는 제거된 벡터에서 제거되지 않은 벡터만큼 잘 작동하지 않습니다. 또한 `<->`(FOLLOWED BY) `tsquery` 연산자는 어휘소가 나타난 위치 사이의 거리를 결정할 수 없으므로 제거된 입력과 절대 일치하지 않습니다.

`tsvector` 관련 함수의 전체 목록은 [표 9.43](functions-textsearch.md#TEXTSEARCH-FUNCTIONS-TABLE)에 있습니다.

## 12.4.2. 쿼리 조작 {#TEXTSEARCH-MANIPULATE-TSQUERY}

[12.3.2절](textsearch-controls.md#TEXTSEARCH-PARSING-QUERIES)에서는 원시 텍스트 쿼리를 `tsquery` 값으로 변환하는 방법을 보여 주었습니다. PostgreSQL은 이미 `tsquery` 형식인 쿼리를 조작하는 데 사용할 수 있는 함수와 연산자도 제공합니다.

`tsquery && tsquery`
:   주어진 두 쿼리의 AND 조합을 반환합니다.

`tsquery || tsquery`
:   주어진 두 쿼리의 OR 조합을 반환합니다.

`!! tsquery`
:   주어진 쿼리의 부정(NOT)을 반환합니다.

`tsquery <-> tsquery`
:   `<->`(FOLLOWED BY) `tsquery` 연산자를 사용하여, 주어진 첫 번째 쿼리와 일치하는 항목 바로 뒤에 주어진 두 번째 쿼리와 일치하는 항목이 오는 것을 검색하는 쿼리를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    SELECT to_tsquery('fat') <-> to_tsquery('cat | rat');
              ?column?
    ----------------------------
     'fat' <-> ( 'cat' | 'rat' )
    ```

`tsquery_phrase(query1 tsquery, query2 tsquery [, distance integer ]) returns tsquery`
:   `<N> tsquery` 연산자를 사용하여, 주어진 첫 번째 쿼리와 일치하는 항목 뒤에 정확히 `distance`개 어휘소의 거리를 두고 주어진 두 번째 쿼리와 일치하는 항목이 오는 것을 검색하는 쿼리를 반환합니다. 예를 들면 다음과 같습니다.

    ```text
    SELECT tsquery_phrase(to_tsquery('fat'), to_tsquery('cat'), 10);
      tsquery_phrase
    ------------------
     'fat' <10> 'cat'
    ```

`numnode(query tsquery) returns integer`
:   `tsquery`에 있는 노드(어휘소와 연산자)의 수를 반환합니다. 이 함수는 `query`가 의미 있는지(> 0을 반환) 또는 불용어만 들어 있는지(0을 반환) 확인하는 데 유용합니다. 예는 다음과 같습니다.

    ```text
    SELECT numnode(plainto_tsquery('the any'));
    NOTICE:  query contains only stopword(s) or doesn't contain lexeme(s), ignored
     numnode
    ---------
           0

    SELECT numnode('foo & bar'::tsquery);
     numnode
    ---------
           3
    ```

`querytree(query tsquery) returns text`
:   인덱스를 검색하는 데 사용할 수 있는 `tsquery` 부분을 반환합니다. 이 함수는 불용어만 들어 있거나 부정된 용어만 들어 있는 쿼리처럼 인덱스를 사용할 수 없는 쿼리를 감지하는 데 유용합니다. 예를 들면 다음과 같습니다.

    ```text
    SELECT querytree(to_tsquery('defined'));
     querytree
    -----------
     'defin'

    SELECT querytree(to_tsquery('!defined'));
     querytree
    -----------
     T
    ```

### 12.4.2.1. 쿼리 다시 쓰기 {#TEXTSEARCH-QUERY-REWRITING}

`ts_rewrite` 계열 함수는 주어진 `tsquery`에서 대상 하위 쿼리가 나타나는 곳을 검색하고, 나타날 때마다 대체 하위 쿼리로 바꿉니다. 본질적으로 이 연산은 부분 문자열 바꾸기의 `tsquery` 전용 버전입니다. 대상과 대체의 조합은 *쿼리 다시 쓰기 규칙*으로 생각할 수 있습니다. 이런 다시 쓰기 규칙의 모음은 강력한 검색 보조 수단이 될 수 있습니다. 예를 들어 동의어(예: `new york`, `big apple`, `nyc`, `gotham`)를 사용하여 검색을 확장하거나, 검색을 좁혀 사용자를 어떤 인기 주제로 안내할 수 있습니다. 이 기능과 시소러스 사전([12.6.4절](textsearch-dictionaries.md#TEXTSEARCH-THESAURUS))은 기능이 어느 정도 겹칩니다. 하지만 다시 쓰기 규칙 집합은 다시 인덱싱하지 않고 즉시 수정할 수 있는 반면, 시소러스를 갱신한 내용이 효과를 내려면 다시 인덱싱해야 합니다.

`ts_rewrite (query tsquery, target tsquery, substitute tsquery) returns tsquery`
:   이 형식의 `ts_rewrite`는 단순히 단일 다시 쓰기 규칙을 적용합니다. `query`에서 `target`이 나타나는 모든 곳이 `substitute`로 바뀝니다. 예를 들면 다음과 같습니다.

    ```text
    SELECT ts_rewrite('a & b'::tsquery, 'a'::tsquery, 'c'::tsquery);
     ts_rewrite
    ------------
     'b' & 'c'
    ```

`ts_rewrite (query tsquery, select text) returns tsquery`
:   이 형식의 `ts_rewrite`는 시작 `query`와 텍스트 문자열로 주어지는 SQL `select` 명령을 받습니다. `select`는 `tsquery` 타입의 열 두 개를 산출해야 합니다. `select` 결과의 각 행에 대해, 현재 `query` 값 안에서 첫 번째 열 값(대상)이 나타나는 곳을 두 번째 열 값(대체)으로 바꿉니다. 예를 들면 다음과 같습니다.

    ```text
    CREATE TABLE aliases (t tsquery PRIMARY KEY, s tsquery);
    INSERT INTO aliases VALUES('a', 'c');

    SELECT ts_rewrite('a & b'::tsquery, 'SELECT t,s FROM aliases');
     ts_rewrite
    ------------
     'b' & 'c'
    ```

    이런 식으로 여러 다시 쓰기 규칙을 적용할 때는 적용 순서가 중요할 수 있다는 점에 유의하세요. 따라서 실제로는 원본 쿼리에서 어떤 정렬 키로 `ORDER BY`를 하는 것이 좋습니다.

실제 천문학 예를 살펴보겠습니다. 테이블 기반 다시 쓰기 규칙을 사용하여 쿼리 `supernovae`를 확장합니다.

```text
CREATE TABLE aliases (t tsquery primary key, s tsquery);
INSERT INTO aliases VALUES(to_tsquery('supernovae'), to_tsquery('supernovae|sn'));

SELECT ts_rewrite(to_tsquery('supernovae & crab'), 'SELECT * FROM aliases');
           ts_rewrite
---------------------------------
 'crab' & ( 'supernova' | 'sn' )
```

테이블을 갱신하기만 하면 다시 쓰기 규칙을 변경할 수 있습니다.

```text
UPDATE aliases
SET s = to_tsquery('supernovae|sn & !nebulae')
WHERE t = to_tsquery('supernovae');

SELECT ts_rewrite(to_tsquery('supernovae & crab'), 'SELECT * FROM aliases');
                 ts_rewrite
---------------------------------------------
 'crab' & ( 'supernova' | 'sn' & !'nebula' )
```

다시 쓰기 규칙이 많으면 모든 규칙에 대해 일치 가능성을 확인하므로 다시 쓰기가 느릴 수 있습니다. 명백히 후보가 아닌 규칙을 걸러 내기 위해 `tsquery` 타입의 포함 연산자를 사용할 수 있습니다. 아래 예제에서는 원래 쿼리와 일치할 수 있는 규칙만 선택합니다.

```text
SELECT ts_rewrite('a & b'::tsquery,
                  'SELECT t,s FROM aliases WHERE ''a & b''::tsquery @> t');
 ts_rewrite
------------
 'b' & 'c'
```

## 12.4.3. 자동 갱신을 위한 트리거 {#TEXTSEARCH-UPDATE-TRIGGERS}

!!! note "Note"

    이 절에서 설명하는 방법은 [12.2.2절](textsearch-tables.md#TEXTSEARCH-TABLES-INDEX)에서 설명하는 저장형 생성된 열의 사용으로 대체되어 더 이상 사용되지 않습니다.

문서의 `tsvector` 표현을 저장하는 데 별도의 열을 사용하면, 문서 내용 열이 바뀔 때 `tsvector` 열을 갱신하는 트리거를 만들어야 합니다. 이를 위해 두 가지 내장 트리거 함수를 사용하거나 직접 작성할 수 있습니다.

```text
tsvector_update_trigger(tsvector_column_name,​ config_name, text_column_name [, ... ])
tsvector_update_trigger_column(tsvector_column_name,​ config_column_name, text_column_name [, ... ])
```

이 트리거 함수들은 `CREATE TRIGGER` 명령에 지정된 매개변수의 제어에 따라, 하나 이상의 텍스트 열에서 `tsvector` 열을 자동으로 계산합니다. 사용 예는 다음과 같습니다.

```text
CREATE TABLE messages (
    title       text,
    body        text,
    tsv         tsvector
);

CREATE TRIGGER tsvectorupdate BEFORE INSERT OR UPDATE
ON messages FOR EACH ROW EXECUTE FUNCTION
tsvector_update_trigger(tsv, 'pg_catalog.english', title, body);

INSERT INTO messages VALUES('title here', 'the body text is here');

SELECT * FROM messages;
   title    |         body          |            tsv
------------+-----------------------+----------------------------
 title here | the body text is here | 'bodi':4 'text':5 'titl':1

SELECT title, body FROM messages WHERE tsv @@ to_tsquery('title & body');
   title    |         body
------------+-----------------------
 title here | the body text is here
```

이 트리거를 만들고 나면 애플리케이션이 신경 쓰지 않아도 `title`이나 `body`의 모든 변경 사항이 자동으로 `tsv`에 반영됩니다.

첫 번째 트리거 인수는 갱신할 `tsvector` 열의 이름이어야 합니다. 두 번째 인수는 변환을 수행하는 데 사용할 텍스트 검색 구성을 지정합니다. `tsvector_update_trigger`의 경우 구성 이름은 단순히 두 번째 트리거 인수로 주어집니다. `search_path`가 바뀌어도 트리거 동작이 바뀌지 않도록 위에 나온 것처럼 스키마로 한정해야 합니다. `tsvector_update_trigger_column`의 경우 두 번째 트리거 인수는 다른 테이블 열의 이름이며, 그 열은 `regconfig` 타입이어야 합니다. 이렇게 하면 행별로 구성을 선택할 수 있습니다. 나머지 인수는 텍스트 열(`text`, `varchar`, `char` 타입)의 이름입니다. 이 열들은 주어진 순서대로 문서에 포함됩니다. NULL 값은 건너뜁니다(하지만 다른 열은 여전히 인덱싱됩니다).

이 내장 트리거의 한계는 모든 입력 열을 똑같이 취급한다는 것입니다. 열을 서로 다르게 처리하려면(예: 제목에 본문과 다른 가중치를 주려면) 사용자 정의 트리거를 작성해야 합니다. 다음은 PL/pgSQL을 트리거 언어로 사용하는 예입니다.

```sql
CREATE FUNCTION messages_trigger() RETURNS trigger AS $$
BEGIN
  new.tsv :=
     setweight(to_tsvector('pg_catalog.english', coalesce(new.title,'')), 'A') ||
     setweight(to_tsvector('pg_catalog.english', coalesce(new.body,'')), 'D');
  RETURN new;
END
$$ LANGUAGE plpgsql;

CREATE TRIGGER tsvectorupdate BEFORE INSERT OR UPDATE
    ON messages FOR EACH ROW EXECUTE FUNCTION messages_trigger();
```

트리거 안에서 `tsvector` 값을 만들 때는, 열의 내용이 `default_text_search_config`의 변경에 영향을 받지 않도록 구성 이름을 명시적으로 지정하는 것이 중요하다는 점을 명심하세요. 그렇게 하지 않으면 덤프와 복원 후에 검색 결과가 바뀌는 등의 문제가 생길 가능성이 높습니다.

## 12.4.4. 문서 통계 수집 {#TEXTSEARCH-STATISTICS}

함수 `ts_stat`은 구성을 확인하고 불용어 후보를 찾는 데 유용합니다.

```text
ts_stat(query text, [ weights text, ]
        OUT word text, OUT ndoc integer,
        OUT nentry integer) returns setof record
```

`query`는 단일 `tsvector` 열을 반환해야 하는 SQL 쿼리가 들어 있는 텍스트 값입니다. `ts_stat`은 쿼리를 실행하고 `tsvector` 데이터에 들어 있는 서로 다른 각 어휘소(단어)에 관한 통계를 반환합니다. 반환되는 열은 다음과 같습니다.

-   `word text`: 어휘소의 값

-   `ndoc integer`: 단어가 나타난 문서(`tsvector`)의 수

-   `nentry integer`: 단어가 나타난 총 횟수

`weights`를 제공하면 그 가중치 가운데 하나를 가진 것만 셉니다.

예를 들어 문서 모음에서 가장 자주 나오는 단어 열 개를 찾으려면 다음과 같이 합니다.

```sql
SELECT * FROM ts_stat('SELECT vector FROM apod')
ORDER BY nentry DESC, ndoc DESC, word
LIMIT 10;
```

같은 작업을 하되 가중치가 `A`나 `B`인 단어만 세면 다음과 같습니다.

```sql
SELECT * FROM ts_stat('SELECT vector FROM apod', 'ab')
ORDER BY nentry DESC, ndoc DESC, word
LIMIT 10;
```
