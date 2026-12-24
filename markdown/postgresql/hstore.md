<!-- 원문: https://www.postgresql.org/docs/19/hstore.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.17. hstore: hstore 키/값 데이터 타입 {#HSTORE}

이 모듈은 하나의 PostgreSQL 값 안에 키/값 쌍의 집합을 저장하기 위한 `hstore` 데이터 타입을 구현합니다. 이는 거의 검사하지 않는 어트리뷰트가 많은 행이나 반정형 데이터와 같은 다양한 시나리오에서 유용할 수 있습니다. 키와 값은 단순한 텍스트 문자열입니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.17.1. `hstore` 외부 표현 {#HSTORE-EXTERNAL-REP}

입력과 출력에 사용하는 `hstore`의 텍스트 표현에는 쉼표로 구분된 `key => value` 쌍이 0개 이상 포함됩니다. 몇 가지 예는 다음과 같습니다.

```text
k => v
foo => bar, baz => whatever
"1-a" => "anything at all"
```

쌍의 순서는 의미가 없습니다(출력에서 재현되지 않을 수도 있습니다). 쌍 사이나 `=>` 기호 주위의 공백은 무시됩니다. 공백, 쉼표, `=`, `>`가 포함된 키와 값은 큰따옴표로 묶으세요. 키나 값에 큰따옴표나 백슬래시를 포함하려면 백슬래시로 이스케이프하세요.

`hstore`의 각 키는 고유합니다. 중복된 키로 `hstore`를 선언하면 하나만 `hstore`에 저장되며 어느 것이 유지될지는 보장되지 않습니다.

```text
SELECT 'a=>1,a=>2'::hstore;
  hstore
----------
 "a"=>"1"
```

값은 SQL `NULL`일 수 있습니다(키는 그럴 수 없습니다). 예를 들면 다음과 같습니다.

```text
key => NULL
```

`NULL` 키워드는 대소문자를 구분하지 않습니다. 일반 문자열 "NULL"로 취급하려면 `NULL`을 큰따옴표로 묶으세요.

!!! note "Note"

    `hstore` 텍스트 형식을 입력에 사용할 때는 필요한 따옴표 처리나 이스케이프가 이루어지기 *전에* 적용된다는 점을 염두에 두세요. 매개변수를 통해 `hstore` 리터럴을 전달하면 추가 처리가 필요하지 않습니다. 하지만 따옴표로 묶인 리터럴 상수로 전달하면 작은따옴표 문자를 올바르게 이스케이프해야 합니다. 문자열 상수의 처리에 관한 자세한 내용은 [4.1.2.1절](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS)을 참고하세요.

출력에서는 꼭 필요하지 않더라도 항상 큰따옴표가 키와 값을 둘러쌉니다.

## F.17.2. `hstore` 연산자와 함수 {#HSTORE-OPS-FUNCS}

`hstore` 모듈이 제공하는 연산자는 [표 F.6](#HSTORE-OP-TABLE)에, 함수는 [표 F.7](#HSTORE-FUNC-TABLE)에 나와 있습니다.

<a id="HSTORE-OP-TABLE"></a>**표 F.6. `hstore` 연산자**

| 연산자<br>설명<br>예 |
| --- |
| `hstore -> text` → `text`<br>지정한 키와 연관된 값을 반환하며, 키가 없으면 `NULL`을 반환합니다.<br>`'a=>x, b=>y'::hstore -> 'a'` → `x` |
| `hstore -> text[]` → `text[]`<br>지정한 키들과 연관된 값들을 반환하며, 키가 없으면 `NULL`을 반환합니다.<br>`'a=>x, b=>y, c=>z'::hstore -> ARRAY['c','a']` → `{"z","x"}` |
| `hstore || hstore` → `hstore`<br>두 `hstore`를 연결합니다.<br>`'a=>b, c=>d'::hstore || 'c=>x, d=>q'::hstore` → `"a"=>"b", "c"=>"x", "d"=>"q"` |
| `hstore ? text` → `boolean`<br>`hstore`에 키가 들어 있는가?<br>`'a=>1'::hstore ? 'a'` → `t` |
| `hstore ?& text[]` → `boolean`<br>`hstore`에 지정한 키가 모두 들어 있는가?<br>`'a=>1,b=>2'::hstore ?& ARRAY['a','b']` → `t` |
| `hstore ?| text[]` → `boolean`<br>`hstore`에 지정한 키 가운데 하나라도 들어 있는가?<br>`'a=>1,b=>2'::hstore ?| ARRAY['b','c']` → `t` |
| `hstore @> hstore` → `boolean`<br>왼쪽 피연산자가 오른쪽 피연산자를 포함하는가?<br>`'a=>b, b=>1, c=>NULL'::hstore @> 'b=>1'` → `t` |
| `hstore <@ hstore` → `boolean`<br>왼쪽 피연산자가 오른쪽 피연산자에 포함되는가?<br>`'a=>c'::hstore <@ 'a=>b, b=>1, c=>NULL'` → `f` |
| `hstore - text` → `hstore`<br>왼쪽 피연산자에서 키를 삭제합니다.<br>`'a=>1, b=>2, c=>3'::hstore - 'b'::text` → `"a"=>"1", "c"=>"3"` |
| `hstore - text[]` → `hstore`<br>왼쪽 피연산자에서 키들을 삭제합니다.<br>`'a=>1, b=>2, c=>3'::hstore - ARRAY['a','b']` → `"c"=>"3"` |
| `hstore - hstore` → `hstore`<br>왼쪽 피연산자에서 오른쪽 피연산자의 쌍과 일치하는 쌍을 삭제합니다.<br>`'a=>1, b=>2, c=>3'::hstore - 'a=>4, b=>2'::hstore` → `"a"=>"1", "c"=>"3"` |
| `anyelement #= hstore` → `anyelement`<br>왼쪽 피연산자(복합 타입이어야 함)의 필드를 `hstore`의 일치하는 값으로 대체합니다.<br>`ROW(1,3) #= 'f1=>11'::hstore` → `(11,3)` |
| `%% hstore` → `text[]`<br>`hstore`를 키와 값이 번갈아 나오는 배열로 변환합니다.<br>`%% 'a=>foo, b=>bar'::hstore` → `{a,foo,b,bar}` |
| `%# hstore` → `text[]`<br>`hstore`를 2차원 키/값 배열로 변환합니다.<br>`%# 'a=>foo, b=>bar'::hstore` → `{{a,foo},{b,bar}}` |

<a id="HSTORE-FUNC-TABLE"></a>**표 F.7. `hstore` 함수**

| 함수<br>설명<br>예 |
| --- |
| `hstore ( record )` → `hstore`<br>레코드나 행에서 `hstore`를 만듭니다.<br>`hstore(ROW(1,2))` → `"f1"=>"1", "f2"=>"2"` |
| `hstore ( text[] )` → `hstore`<br>배열에서 `hstore`를 만듭니다. 배열은 키/값 배열이거나 2차원 배열일 수 있습니다.<br>`hstore(ARRAY['a','1','b','2'])` → `"a"=>"1", "b"=>"2"`<br>`hstore(ARRAY[['c','3'],['d','4']])` → `"c"=>"3", "d"=>"4"` |
| `hstore ( text[], text[] )` → `hstore`<br>별도의 키 배열과 값 배열에서 `hstore`를 만듭니다.<br>`hstore(ARRAY['a','b'], ARRAY['1','2'])` → `"a"=>"1", "b"=>"2"` |
| `hstore ( text, text )` → `hstore`<br>항목이 하나인 `hstore`를 만듭니다.<br>`hstore('a', 'b')` → `"a"=>"b"` |
| `akeys ( hstore )` → `text[]`<br>`hstore`의 키를 배열로 추출합니다.<br>`akeys('a=>1,b=>2')` → `{a,b}` |
| `skeys ( hstore )` → `setof text`<br>`hstore`의 키를 집합으로 추출합니다.<br>`skeys('a=>1,b=>2')` →<br>`a`<br>`b` |
| `avals ( hstore )` → `text[]`<br>`hstore`의 값을 배열로 추출합니다.<br>`avals('a=>1,b=>2')` → `{1,2}` |
| `svals ( hstore )` → `setof text`<br>`hstore`의 값을 집합으로 추출합니다.<br>`svals('a=>1,b=>2')` →<br>`1`<br>`2` |
| `hstore_to_array ( hstore )` → `text[]`<br>`hstore`의 키와 값을 키와 값이 번갈아 나오는 배열로 추출합니다.<br>`hstore_to_array('a=>1,b=>2')` → `{a,1,b,2}` |
| `hstore_to_matrix ( hstore )` → `text[]`<br>`hstore`의 키와 값을 2차원 배열로 추출합니다.<br>`hstore_to_matrix('a=>1,b=>2')` → `{{a,1},{b,2}}` |
| `hstore_to_json ( hstore )` → `json`<br>`hstore`를 `json` 값으로 변환하며, 널이 아닌 모든 값을 JSON 문자열로 변환합니다.<br>이 함수는 `hstore` 값을 `json`으로 캐스트할 때 암시적으로 사용됩니다.<br>`hstore_to_json('"a key"=>1, b=>t, c=>null, d=>12345, e=>012345, f=>1.234, g=>2.345e+4')` → `{"a key": "1", "b": "t", "c": null, "d": "12345", "e": "012345", "f": "1.234", "g": "2.345e+4"}` |
| `hstore_to_jsonb ( hstore )` → `jsonb`<br>`hstore`를 `jsonb` 값으로 변환하며, 널이 아닌 모든 값을 JSON 문자열로 변환합니다.<br>이 함수는 `hstore` 값을 `jsonb`로 캐스트할 때 암시적으로 사용됩니다.<br>`hstore_to_jsonb('"a key"=>1, b=>t, c=>null, d=>12345, e=>012345, f=>1.234, g=>2.345e+4')` → `{"a key": "1", "b": "t", "c": null, "d": "12345", "e": "012345", "f": "1.234", "g": "2.345e+4"}` |
| `hstore_to_json_loose ( hstore )` → `json`<br>`hstore`를 `json` 값으로 변환하지만, 숫자 값과 불리언 값을 구별하여 JSON에서 따옴표로 묶이지 않게 하려고 시도합니다.<br>`hstore_to_json_loose('"a key"=>1, b=>t, c=>null, d=>12345, e=>012345, f=>1.234, g=>2.345e+4')` → `{"a key": 1, "b": true, "c": null, "d": 12345, "e": "012345", "f": 1.234, "g": 2.345e+4}` |
| `hstore_to_jsonb_loose ( hstore )` → `jsonb`<br>`hstore`를 `jsonb` 값으로 변환하지만, 숫자 값과 불리언 값을 구별하여 JSON에서 따옴표로 묶이지 않게 하려고 시도합니다.<br>`hstore_to_jsonb_loose('"a key"=>1, b=>t, c=>null, d=>12345, e=>012345, f=>1.234, g=>2.345e+4')` → `{"a key": 1, "b": true, "c": null, "d": 12345, "e": "012345", "f": 1.234, "g": 2.345e+4}` |
| `slice ( hstore, text[] )` → `hstore`<br>지정한 키만 들어 있는 `hstore`의 부분 집합을 추출합니다.<br>`slice('a=>1,b=>2,c=>3'::hstore, ARRAY['b','c','x'])` → `"b"=>"2", "c"=>"3"` |
| `each ( hstore )` → `setof record ( key text, value text )`<br>`hstore`의 키와 값을 레코드의 집합으로 추출합니다.<br>`SELECT * FROM each('a=>1,b=>2')` →<br>` key | value`<br>`-----+-------`<br>` a   | 1`<br>` b   | 2` |
| `exist ( hstore, text )` → `boolean`<br>`hstore`에 키가 들어 있는가?<br>`exist('a=>1', 'a')` → `t` |
| `defined ( hstore, text )` → `boolean`<br>`hstore`에 키에 대한 `NULL`이 아닌 값이 들어 있는가?<br>`defined('a=>NULL', 'a')` → `f` |
| `delete ( hstore, text )` → `hstore`<br>키가 일치하는 쌍을 삭제합니다.<br>`delete('a=>1,b=>2', 'b')` → `"a"=>"1"` |
| `delete ( hstore, text[] )` → `hstore`<br>키가 일치하는 쌍들을 삭제합니다.<br>`delete('a=>1,b=>2,c=>3', ARRAY['a','b'])` → `"c"=>"3"` |
| `delete ( hstore, hstore )` → `hstore`<br>두 번째 인수에 있는 쌍과 일치하는 쌍을 삭제합니다.<br>`delete('a=>1,b=>2', 'a=>4,b=>2'::hstore)` → `"a"=>"1"` |
| `populate_record ( anyelement, hstore )` → `anyelement`<br>왼쪽 피연산자(복합 타입이어야 함)의 필드를 `hstore`의 일치하는 값으로 대체합니다.<br>`populate_record(ROW(1,2), 'f1=>42'::hstore)` → `(42,2)` |

이러한 연산자와 함수 외에도 `hstore` 타입의 값에는 첨자를 사용할 수 있으므로 연관 배열처럼 동작할 수 있습니다. `text` 타입의 첨자를 하나만 지정할 수 있으며, 이는 키로 해석되어 해당 값을 가져오거나 저장합니다. 예를 들면 다음과 같습니다.

```text
CREATE TABLE mytable (h hstore);
INSERT INTO mytable VALUES ('a=>b, c=>d');
SELECT h['a'] FROM mytable;
 h
---
 b
(1 row)

UPDATE mytable SET h['c'] = 'new';
SELECT h FROM mytable;
          h
----------------------
 "a"=>"b", "c"=>"new"
(1 row)
```

첨자를 사용한 가져오기는 첨자가 `NULL`이거나 해당 키가 `hstore`에 존재하지 않으면 `NULL`을 반환합니다. (따라서 첨자를 사용한 가져오기는 `->` 연산자와 크게 다르지 않습니다.) 첨자를 사용한 업데이트는 첨자가 `NULL`이면 실패합니다. 그렇지 않으면 해당 키의 값을 대체하며, 키가 아직 존재하지 않으면 `hstore`에 항목을 추가합니다.

## F.17.3. 인덱스 {#HSTORE-INDEXES}

`hstore`는 `@>`, `?`, `?&`, `?|` 연산자에 대한 GiST 및 GIN 인덱스를 지원합니다. 예를 들면 다음과 같습니다.

```sql
CREATE INDEX hidx ON testhstore USING GIST (h);

CREATE INDEX hidx ON testhstore USING GIN (h);
```

`gist_hstore_ops` GiST 연산자 클래스는 키/값 쌍의 집합을 비트맵 시그니처로 근사합니다. 선택적 정수 매개변수 `siglen`은 시그니처 길이를 바이트 단위로 결정합니다. 기본 길이는 16바이트입니다. 시그니처 길이의 유효한 값은 1바이트에서 2024바이트 사이입니다. 시그니처가 길수록 검색이 더 정밀해지지만(인덱스의 더 작은 부분과 더 적은 힙 페이지를 스캔), 인덱스가 더 커집니다.

시그니처 길이가 32바이트인 그러한 인덱스를 만드는 예는 다음과 같습니다.

```sql
CREATE INDEX hidx ON testhstore USING GIST (h gist_hstore_ops(siglen=32));
```

`hstore`는 `=` 연산자에 대한 `btree`나 `hash` 인덱스도 지원합니다. 이렇게 하면 `hstore` 열을 `UNIQUE`로 선언하거나 `GROUP BY`, `ORDER BY`, `DISTINCT` 표현식에서 사용할 수 있습니다. `hstore` 값의 정렬 순서는 특별히 유용하지 않지만, 이 인덱스들은 동등성 조회에 유용할 수 있습니다. `=` 비교를 위한 인덱스는 다음과 같이 만듭니다.

```sql
CREATE INDEX hidx ON testhstore USING BTREE (h);

CREATE INDEX hidx ON testhstore USING HASH (h);
```

## F.17.4. 예제 {#HSTORE-EXAMPLES}

키를 추가하거나 기존 키를 새 값으로 업데이트하려면 다음과 같이 합니다.

```sql
UPDATE tab SET h['c'] = '3';
```

같은 작업을 하는 또 다른 방법은 다음과 같습니다.

```sql
UPDATE tab SET h = h || hstore('c', '3');
```

한 번의 작업에서 여러 키를 추가하거나 변경하려면 첨자를 사용하는 것보다 연결 방식이 더 효율적입니다.

```sql
UPDATE tab SET h = h || hstore(ARRAY['q', 'w'], ARRAY['11', '12']);
```

키를 삭제하려면 다음과 같이 합니다.

```sql
UPDATE tab SET h = delete(h, 'k1');
```

`record`를 `hstore`로 변환하려면 다음과 같이 합니다.

```text
CREATE TABLE test (col1 integer, col2 text, col3 text);
INSERT INTO test VALUES (123, 'foo', 'bar');

SELECT hstore(t) FROM test AS t;
                   hstore
---------------------------------------------
 "col1"=>"123", "col2"=>"foo", "col3"=>"bar"
(1 row)
```

`hstore`를 미리 정의된 `record` 타입으로 변환하려면 다음과 같이 합니다.

```text
CREATE TABLE test (col1 integer, col2 text, col3 text);

SELECT * FROM populate_record(null::test,
                              '"col1"=>"456", "col2"=>"zzz"');
 col1 | col2 | col3
------+------+------
  456 | zzz  |
(1 row)
```

`hstore`의 값을 사용하여 기존 레코드를 수정하려면 다음과 같이 합니다.

```text
CREATE TABLE test (col1 integer, col2 text, col3 text);
INSERT INTO test VALUES (123, 'foo', 'bar');

SELECT (r).* FROM (SELECT t #= '"col3"=>"baz"' AS r FROM test t) s;
 col1 | col2 | col3
------+------+------
  123 | foo  | baz
(1 row)
```

## F.17.5. 통계 {#HSTORE-STATISTICS}

`hstore` 타입은 본질적으로 자유로우므로 서로 다른 키가 많이 들어 있을 수 있습니다. 유효한 키인지 확인하는 것은 애플리케이션의 몫입니다. 다음 예는 키를 확인하고 통계를 얻는 여러 기법을 보여 줍니다.

간단한 예는 다음과 같습니다.

```sql
SELECT * FROM each('aaa=>bq, b=>NULL, ""=>1');
```

테이블을 사용하는 예는 다음과 같습니다.

```sql
CREATE TABLE stat AS SELECT (each(h)).key, (each(h)).value FROM testhstore;
```

온라인 통계의 예는 다음과 같습니다.

```text
SELECT key, count(*) FROM
  (SELECT (each(h)).key FROM testhstore) AS stat
  GROUP BY key
  ORDER BY count DESC, key;
    key    | count
-----------+-------
 line      |   883
 query     |   207
 pos       |   203
 node      |   202
 space     |   197
 status    |   195
 public    |   194
 title     |   190
 org       |   189
...................
```

## F.17.6. 호환성 {#HSTORE-COMPATIBILITY}

PostgreSQL 9.0부터 `hstore`는 이전 버전과 다른 내부 표현을 사용합니다. (덤프에 사용되는) 텍스트 표현은 변경되지 않았으므로 덤프/복원 업그레이드에는 장애가 되지 않습니다.

바이너리 업그레이드의 경우 새 코드가 이전 형식의 데이터를 인식하게 하여 상위 호환성을 유지합니다. 이 때문에 새 코드가 아직 수정하지 않은 데이터를 처리할 때 약간의 성능 저하가 발생합니다. 다음과 같이 `UPDATE` 문을 실행하여 테이블 열의 모든 값을 강제로 업그레이드할 수 있습니다.

```sql
UPDATE tablename SET hstorecol = hstorecol || '';
```

또 다른 방법은 다음과 같습니다.

```sql
ALTER TABLE tablename ALTER hstorecol TYPE hstore USING hstorecol || '';
```

`ALTER TABLE` 방법은 테이블에 대한 `ACCESS EXCLUSIVE` 잠금이 필요하지만, 이전 행 버전으로 테이블을 부풀리지 않습니다.

## F.17.7. 변환 {#HSTORE-TRANSFORMS}

PL/Perl과 PL/Python 언어에서 `hstore` 타입의 변환(transform)을 구현하는 추가 확장을 사용할 수 있습니다. PL/Perl용 확장은 `hstore_plperl`과 `hstore_plperlu`이며, 각각 신뢰할 수 있는 PL/Perl과 신뢰할 수 없는 PL/Perl을 위한 것입니다. 이 변환을 설치하고 함수를 만들 때 지정하면 `hstore` 값이 Perl 해시에 매핑됩니다. PL/Python용 확장은 `hstore_plpython3u`입니다. 이를 사용하면 `hstore` 값이 Python 딕셔너리에 매핑됩니다.

## F.17.8. 저자 {#HSTORE-AUTHORS}

Oleg Bartunov [oleg@sai.msu.su](mailto:oleg@sai.msu.su), 모스크바, 모스크바 대학교, 러시아

Teodor Sigaev [teodor@sigaev.ru](mailto:teodor@sigaev.ru), 모스크바, Delta-Soft Ltd., 러시아

추가 개선: Andrew Gierth [andrew@tao11.riddles.org.uk](mailto:andrew@tao11.riddles.org.uk), 영국
