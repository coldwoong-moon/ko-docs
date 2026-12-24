<!-- 원문: https://www.postgresql.org/docs/19/intarray.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.19. intarray: 정수 배열 조작 {#INTARRAY}

`intarray` 모듈은 null이 없는 정수 배열을 조작하는 데 유용한 여러 함수와 연산자를 제공합니다. 일부 연산자를 사용하는 인덱스 검색도 지원합니다.

제공된 배열에 NULL 요소가 하나라도 들어 있으면 이 작업들은 모두 오류를 발생시킵니다.

이 작업 중 상당수는 1차원 배열에만 의미가 있습니다. 더 많은 차원의 입력 배열도 받아들이지만, 데이터는 저장 순서대로 된 선형 배열인 것처럼 취급됩니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.19.1. `intarray` 함수와 연산자 {#INTARRAY-FUNCS-OPS}

`intarray` 모듈이 제공하는 함수는 [표 F.8](#INTARRAY-FUNC-TABLE)에, 연산자는 [표 F.9](#INTARRAY-OP-TABLE)에 나와 있습니다.

<a id="INTARRAY-FUNC-TABLE"></a>**표 F.8. `intarray` 함수**

| 함수<br>설명<br>예 |
| --- |
| `icount ( integer[] )` → `integer`<br>배열의 요소 수를 반환합니다.<br>`icount('{1,2,3}'::integer[])` → `3` |
| `sort ( integer[], dir text )` → `integer[]`<br>배열을 오름차순이나 내림차순으로 정렬합니다. `dir`은 `asc`나 `desc`여야 합니다.<br>`sort('{1,3,2}'::integer[], 'desc')` → `{3,2,1}` |
| `sort ( integer[] )` → `integer[]`<br>`sort_asc ( integer[] )` → `integer[]`<br>오름차순으로 정렬합니다.<br>`sort(array[11,77,44])` → `{11,44,77}` |
| `sort_desc ( integer[] )` → `integer[]`<br>내림차순으로 정렬합니다.<br>`sort_desc(array[11,77,44])` → `{77,44,11}` |
| `uniq ( integer[] )` → `integer[]`<br>인접한 중복을 제거합니다. 모든 중복을 제거하기 위해 `sort`와 함께 사용하는 경우가 많습니다.<br>`uniq('{1,2,2,3,1,1}'::integer[])` → `{1,2,3,1}`<br>`uniq(sort('{1,2,3,2,1}'::integer[]))` → `{1,2,3}` |
| `idx ( integer[], item integer )` → `integer`<br>`item`과 일치하는 첫 번째 배열 요소의 인덱스를 반환하고, 일치하는 것이 없으면 0을 반환합니다.<br>`idx(array[11,22,33,22,11], 22)` → `2` |
| `subarray ( integer[], start integer, len integer )` → `integer[]`<br>위치 `start`에서 시작하고 요소가 `len`개인 배열의 부분을 추출합니다.<br>`subarray('{1,2,3,2,1}'::integer[], 2, 3)` → `{2,3,2}` |
| `subarray ( integer[], start integer )` → `integer[]`<br>위치 `start`에서 시작하는 배열의 부분을 추출합니다.<br>`subarray('{1,2,3,2,1}'::integer[], 2)` → `{2,3,2,1}` |
| `intset ( integer )` → `integer[]`<br>요소가 하나인 배열을 만듭니다.<br>`intset(42)` → `{42}` |

<a id="INTARRAY-OP-TABLE"></a>**표 F.9. `intarray` 연산자**

| 연산자<br>설명 |
| --- |
| `integer[] && integer[]` → `boolean`<br>배열이 겹치는가(공통 요소가 하나 이상 있는가)? |
| `integer[] @> integer[]` → `boolean`<br>왼쪽 배열이 오른쪽 배열을 포함하는가? |
| `integer[] <@ integer[]` → `boolean`<br>왼쪽 배열이 오른쪽 배열에 포함되는가? |
| `# integer[]` → `integer`<br>배열의 요소 수를 반환합니다. |
| `integer[] # integer` → `integer`<br>오른쪽 인수와 일치하는 첫 번째 배열 요소의 인덱스를 반환하고, 일치하는 것이 없으면 0을 반환합니다. (`idx` 함수와 같습니다.) |
| `integer[] + integer` → `integer[]`<br>배열의 끝에 요소를 추가합니다. |
| `integer[] + integer[]` → `integer[]`<br>배열을 연결합니다. |
| `integer[] - integer` → `integer[]`<br>오른쪽 인수와 일치하는 항목을 배열에서 제거합니다. |
| `integer[] - integer[]` → `integer[]`<br>왼쪽 배열에서 오른쪽 배열의 요소를 제거합니다. |
| `integer[] | integer` → `integer[]`<br>인수들의 합집합을 계산합니다. |
| `integer[] | integer[]` → `integer[]`<br>인수들의 합집합을 계산합니다. |
| `integer[] & integer[]` → `integer[]`<br>인수들의 교집합을 계산합니다. |
| `integer[] @@ query_int` → `boolean`<br>배열이 쿼리를 충족하는가? (아래 참고) |
| `query_int ~~ integer[]` → `boolean`<br>배열이 쿼리를 충족하는가? (`@@`의 교환자) |

연산자 `&&`, `@>`, `<@`는 null이 들어 있지 않은 정수 배열에서만 동작한다는 점을 제외하면 같은 이름의 PostgreSQL 내장 연산자와 동등합니다. 내장 연산자는 모든 배열 타입에서 동작합니다. 이 제한 덕분에 많은 경우 내장 연산자보다 빠릅니다.

`@@`와 `~~` 연산자는 배열이 *쿼리*를 충족하는지 테스트합니다. 쿼리는 특수한 데이터 타입 `query_int`의 값으로 표현됩니다. *쿼리*는 배열의 요소와 대조하여 검사하는 정수 값으로 이루어지며, 연산자 `&`(AND), `|`(OR), `!`(NOT)을 사용하여 결합할 수 있습니다. 필요에 따라 괄호를 사용할 수 있습니다. 예를 들어 쿼리 `1&(2|3)`은 1이 들어 있고 2나 3도 들어 있는 배열과 일치합니다.

## F.19.2. 인덱스 지원 {#INTARRAY-INDEX}

`intarray`는 `&&`, `@>`, `@@` 연산자와 일반 배열 동등성에 대한 인덱스 지원을 제공합니다.

매개변수화된 GiST 인덱스 연산자 클래스 두 개가 제공됩니다. `gist__int_ops`(기본으로 사용됨)는 작은 크기에서 중간 크기의 데이터 집합에 적합하고, `gist__intbig_ops`는 더 큰 시그니처를 사용하며 큰 데이터 집합(즉 서로 다른 배열 값이 많이 들어 있는 열)을 인덱싱하는 데 더 적합합니다. 구현은 손실이 있는 압축이 내장된 RD-tree 자료 구조를 사용합니다.

`gist__int_ops`는 정수 집합을 정수 범위의 배열로 근사합니다. 선택적 정수 매개변수 `numranges`는 인덱스 키 하나에 들어가는 범위의 최대 개수를 결정합니다. `numranges`의 기본값은 100입니다. 유효한 값은 1에서 253 사이입니다. 더 큰 배열을 GiST 인덱스 키로 사용하면 인덱스가 커지는 대신 검색이 더 정밀해집니다(인덱스의 더 작은 부분과 더 적은 힙 페이지를 스캔합니다).

`gist__intbig_ops`는 정수 집합을 비트맵 시그니처로 근사합니다. 선택적 정수 매개변수 `siglen`은 바이트 단위의 시그니처 길이를 결정합니다. 기본 시그니처 길이는 16바이트입니다. 시그니처 길이의 유효한 값은 1에서 2024바이트 사이입니다. 시그니처가 길수록 인덱스가 커지는 대신 검색이 더 정밀해집니다(인덱스의 더 작은 부분과 더 적은 힙 페이지를 스캔합니다).

기본값이 아닌 GIN 연산자 클래스 `gin__int_ops`도 있으며, 이 연산자들과 함께 `<@`도 지원합니다.

GiST 인덱싱과 GIN 인덱싱 가운데 어느 것을 선택할지는 다른 곳에서 설명하는 GiST와 GIN의 상대적인 성능 특성에 따라 달라집니다.

## F.19.3. 예제 {#INTARRAY-EXAMPLE}

```sql
-- a message can be in one or more "sections"
CREATE TABLE message (mid INT PRIMARY KEY, sections INT[], ...);

-- create specialized index with signature length of 32 bytes
CREATE INDEX message_rdtree_idx ON message USING GIST (sections gist__intbig_ops (siglen = 32));

-- select messages in section 1 OR 2 - OVERLAP operator
SELECT message.mid FROM message WHERE message.sections && '{1,2}';

-- select messages in sections 1 AND 2 - CONTAINS operator
SELECT message.mid FROM message WHERE message.sections @> '{1,2}';

-- the same, using QUERY operator
SELECT message.mid FROM message WHERE message.sections @@ '1&2'::query_int;
```

## F.19.4. 벤치마크 {#INTARRAY-BENCHMARK}

소스 디렉터리 `contrib/intarray/bench`에는 설치된 PostgreSQL 서버에 대해 실행할 수 있는 벤치마크 테스트 스위트가 들어 있습니다. (`DBD::Pg`도 설치되어 있어야 합니다.) 실행하려면 다음과 같이 합니다.

```text
cd .../contrib/intarray/bench
createdb TEST
psql -c "CREATE EXTENSION intarray" TEST
./create_test.pl | psql TEST
./bench.pl
```

`bench.pl` 스크립트에는 수많은 옵션이 있으며, 인수 없이 실행하면 표시됩니다.

## F.19.5. 저자 {#INTARRAY-AUTHORS}

모든 작업은 Teodor Sigaev([teodor@sigaev.ru](mailto:teodor@sigaev.ru))와 Oleg Bartunov([oleg@sai.msu.su](mailto:oleg@sai.msu.su))가 수행했습니다. 추가 정보는 [http://www.sai.msu.su/~megera/postgres/gist/](http://www.sai.msu.su/~megera/postgres/gist/)를 참고하세요. Andrey Oktyabrski는 새로운 함수와 연산을 추가하는 훌륭한 작업을 했습니다.
