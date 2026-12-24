<!-- 원문: https://www.postgresql.org/docs/19/ltree.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.22. ltree: 계층적 트리 형태의 데이터 타입 {#LTREE}

이 모듈은 계층적 트리 형태의 구조에 저장된 데이터의 레이블을 표현하는 데이터 타입 `ltree`를 구현합니다. 레이블 트리를 검색하는 광범위한 기능이 제공됩니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.22.1. 정의 {#LTREE-DEFINITIONS}

*레이블*은 영숫자, 밑줄, 하이픈의 시퀀스입니다. 유효한 영숫자 문자 범위는 데이터베이스 로케일에 따라 달라집니다. 예를 들어 C 로케일에서는 문자 `A-Za-z0-9_-`가 허용됩니다. 레이블의 길이는 1000자를 넘을 수 없습니다.

예: `42`, `Personal_Services`

*레이블 경로*는 점으로 구분한 0개 이상의 레이블의 시퀀스로, 예를 들면 `L1.L2.L3`이며, 계층적 트리의 루트에서 특정 노드까지의 경로를 나타냅니다. 레이블 경로의 길이는 레이블 65535개를 초과할 수 없습니다.

예: `Top.Countries.Europe.Russia`

`ltree` 모듈은 여러 데이터 타입을 제공합니다.

-   `ltree`는 레이블 경로를 저장합니다.

-   `lquery`는 `ltree` 값을 일치시키기 위한 정규 표현식 형태의 패턴을 나타냅니다. 단순한 단어는 경로 안의 그 레이블과 일치합니다. 별표(`*`)는 0개 이상의 레이블과 일치합니다. 이들을 점으로 연결하여 전체 레이블 경로와 일치해야 하는 패턴을 만들 수 있습니다. 예를 들면 다음과 같습니다.

    ```text
    foo         Match the exact label path foo
    *.foo.*     Match any label path containing the label foo
    *.foo       Match any label path whose last label is foo
    ```

    별표와 단순한 단어 모두에 수량자를 붙여 일치할 수 있는 레이블의 수를 제한할 수 있습니다.

    ```text
    *{n}        Match exactly n labels
    *{n,}       Match at least n labels
    *{n,m}      Match at least n but not more than m labels
    *{,m}       Match at most m labels — same as *{0,m}
    foo{n,m}    Match at least n but not more than m occurrences of foo
    foo{,}      Match any number of occurrences of foo, including zero
    ```

    명시적인 수량자가 없으면 별표의 기본값은 임의의 개수의 레이블과 일치하는 것(즉 `{,}`)이고, 별표가 아닌 항목의 기본값은 정확히 한 번 일치하는 것(즉 `{1}`)입니다.

    `lquery`에서 별표가 아닌 항목의 끝에 붙여 정확한 일치 이상을 일치시키게 하는 여러 수정자가 있습니다.

    ```text
    @           Match case-insensitively, for example a@ matches A
    *           Match any label with this prefix, for example foo* matches foobar
    %           Match initial underscore-separated words
    ```

    `%`의 동작은 조금 복잡합니다. 전체 레이블이 아니라 단어를 일치시키려고 합니다. 예를 들어 `foo_bar%`는 `foo_bar_baz`와 일치하지만 `foo_barbaz`와는 일치하지 않습니다. `*`와 결합하면 접두사 일치가 각 단어에 개별적으로 적용됩니다. 예를 들어 `foo_bar%*`는 `foo1_bar2_baz`와 일치하지만 `foo1_br2_baz`와는 일치하지 않습니다.

    또한 수정자가 붙었을 수도 있는, 별표가 아닌 여러 항목을 `|`(OR)로 구분하여 작성해 그 항목 중 어느 것이든 일치시킬 수 있으며, 별표가 아닌 그룹의 앞에 `!`(NOT)을 붙여 대안 중 어느 것과도 일치하지 않는 레이블을 일치시킬 수 있습니다. 수량자가 있으면 그룹의 끝에 옵니다. 이는 그룹 전체에 대한 일치의 수(즉 대안 중 어느 것과 일치하거나 일치하지 않는 레이블의 수)를 의미합니다.

    다음은 주석을 단 `lquery`의 예입니다.

    ```text
    Top.*{0,2}.sport*@.!football|tennis{1,}.Russ*|Spain
    a.  b.     c.      d.                   e.
    ```

    이 쿼리는 다음과 같은 모든 레이블 경로와 일치합니다.

    1.  레이블 `Top`으로 시작하고

    2.  그다음에 0개에서 2개의 레이블이 있고, 이어서

    3.  대소문자를 구분하지 않는 접두사 `sport`로 시작하는 레이블이 오고

    4.  그다음에 `football`과도 `tennis`와도 일치하지 않는 레이블이 하나 이상 있고

    5.  `Russ`로 시작하거나 `Spain`과 정확히 일치하는 레이블로 끝나는 경로.

-   `ltxtquery`는 `ltree` 값을 일치시키기 위한 전문 검색 형태의 패턴을 나타냅니다. `ltxtquery` 값에는 단어가 들어 있으며, 끝에 수정자 `@`, `*`, `%`가 붙을 수 있습니다. 수정자의 의미는 `lquery`에서와 같습니다. 단어는 `&`(AND), `|`(OR), `!`(NOT), 괄호로 결합할 수 있습니다. `lquery`와의 핵심적인 차이는 `ltxtquery`가 레이블 경로에서의 위치와 관계없이 단어를 일치시킨다는 것입니다.

    다음은 `ltxtquery`의 예입니다.

    ```text
    Europe & Russia*@ & !Transportation
    ```

    이는 레이블 `Europe`과 `Russia`로 시작하는(대소문자 구분 안 함) 레이블이 들어 있는 경로와 일치하지만, 레이블 `Transportation`이 들어 있는 경로와는 일치하지 않습니다. 경로 안에서 이 단어들의 위치는 중요하지 않습니다. 또한 `%`를 사용하면 위치와 관계없이 레이블 안의 밑줄로 구분된 어떤 단어와도 일치할 수 있습니다.

참고: `ltxtquery`는 기호 사이의 공백을 허용하지만 `ltree`와 `lquery`는 허용하지 않습니다.

## F.22.2. 연산자와 함수 {#LTREE-OPS-FUNCS}

`ltree` 타입에는 일반적인 비교 연산자 `=`, `<>`, `<`, `>`, `<=`, `>=`가 있습니다. 비교는 노드의 자식을 레이블 텍스트로 정렬한 트리 순회 순서로 정렬합니다. 또한 [표 F.12](#LTREE-OP-TABLE)에 나와 있는 특수 연산자를 사용할 수 있습니다.

<a id="LTREE-OP-TABLE"></a>**표 F.12. `ltree` 연산자**

| 연산자<br>설명 |
| --- |
| `ltree @> ltree` → `boolean`<br>왼쪽 인수가 오른쪽 인수의 조상인가(또는 같은가)? |
| `ltree <@ ltree` → `boolean`<br>왼쪽 인수가 오른쪽 인수의 자손인가(또는 같은가)? |
| `ltree ~ lquery` → `boolean`<br>`lquery ~ ltree` → `boolean`<br>`ltree`가 `lquery`와 일치하는가? |
| `ltree ? lquery[]` → `boolean`<br>`lquery[] ? ltree` → `boolean`<br>`ltree`가 배열의 `lquery` 중 어느 것과 일치하는가? |
| `ltree @ ltxtquery` → `boolean`<br>`ltxtquery @ ltree` → `boolean`<br>`ltree`가 `ltxtquery`와 일치하는가? |
| `ltree || ltree` → `ltree`<br>`ltree` 경로를 연결합니다. |
| `ltree || text` → `ltree`<br>`text || ltree` → `ltree`<br>텍스트를 `ltree`로 변환하고 연결합니다. |
| `ltree[] @> ltree` → `boolean`<br>`ltree <@ ltree[]` → `boolean`<br>배열에 `ltree`의 조상이 들어 있는가? |
| `ltree[] <@ ltree` → `boolean`<br>`ltree @> ltree[]` → `boolean`<br>배열에 `ltree`의 자손이 들어 있는가? |
| `ltree[] ~ lquery` → `boolean`<br>`lquery ~ ltree[]` → `boolean`<br>배열에 `lquery`와 일치하는 경로가 들어 있는가? |
| `ltree[] ? lquery[]` → `boolean`<br>`lquery[] ? ltree[]` → `boolean`<br>`ltree` 배열에 `lquery` 중 어느 것과 일치하는 경로가 들어 있는가? |
| `ltree[] @ ltxtquery` → `boolean`<br>`ltxtquery @ ltree[]` → `boolean`<br>배열에 `ltxtquery`와 일치하는 경로가 들어 있는가? |
| `ltree[] ?@> ltree` → `ltree`<br>`ltree`의 조상인 첫 번째 배열 항목을 반환하고, 없으면 `NULL`을 반환합니다. |
| `ltree[] ?<@ ltree` → `ltree`<br>`ltree`의 자손인 첫 번째 배열 항목을 반환하고, 없으면 `NULL`을 반환합니다. |
| `ltree[] ?~ lquery` → `ltree`<br>`lquery`와 일치하는 첫 번째 배열 항목을 반환하고, 없으면 `NULL`을 반환합니다. |
| `ltree[] ?@ ltxtquery` → `ltree`<br>`ltxtquery`와 일치하는 첫 번째 배열 항목을 반환하고, 없으면 `NULL`을 반환합니다. |

연산자 `<@`, `@>`, `@`, `~`에는 대응하는 `^<@`, `^@>`, `^@`, `^~`가 있으며, 이들은 인덱스를 사용하지 않는다는 점을 제외하면 같습니다. 이들은 테스트 목적으로만 유용합니다.

사용할 수 있는 함수는 [표 F.13](#LTREE-FUNC-TABLE)에 나와 있습니다.

<a id="LTREE-FUNC-TABLE"></a>**표 F.13. `ltree` 함수**

| 함수<br>설명<br>예 |
| --- |
| `subltree ( ltree, start integer, end integer )` → `ltree`<br>위치 `start`부터 위치 `end`-1까지(0부터 셈) `ltree`의 하위 경로를 반환합니다.<br>`subltree('Top.Child1.Child2', 1, 2)` → `Child1` |
| `subpath ( ltree, offset integer, len integer )` → `ltree`<br>위치 `offset`에서 시작하고 길이가 `len`인 `ltree`의 하위 경로를 반환합니다. `offset`이 음수이면 하위 경로는 경로의 끝에서 그만큼 떨어진 곳에서 시작합니다. `len`이 음수이면 경로의 끝에서 그 수만큼의 레이블을 뺍니다.<br>`subpath('Top.Child1.Child2', 0, 2)` → `Top.Child1` |
| `subpath ( ltree, offset integer )` → `ltree`<br>위치 `offset`에서 시작하여 경로의 끝까지 이어지는 `ltree`의 하위 경로를 반환합니다. `offset`이 음수이면 하위 경로는 경로의 끝에서 그만큼 떨어진 곳에서 시작합니다.<br>`subpath('Top.Child1.Child2', 1)` → `Child1.Child2` |
| `nlevel ( ltree )` → `integer`<br>경로에 있는 레이블의 수를 반환합니다.<br>`nlevel('Top.Child1.Child2')` → `3` |
| `index ( a ltree, b ltree )` → `integer`<br>`a`에서 `b`가 처음 나타나는 위치를 반환하고, 찾지 못하면 -1을 반환합니다.<br>`index('0.1.2.3.5.4.5.6.8.5.6.8', '5.6')` → `6` |
| `index ( a ltree, b ltree, offset integer )` → `integer`<br>`a`에서 `b`가 처음 나타나는 위치를 반환하고, 찾지 못하면 -1을 반환합니다. 검색은 위치 `offset`에서 시작합니다. 음수 `offset`은 경로의 끝에서 `-offset`개 레이블만큼 떨어진 곳에서 시작한다는 의미입니다.<br>`index('0.1.2.3.5.4.5.6.8.5.6.8', '5.6', -4)` → `9` |
| `text2ltree ( text )` → `ltree`<br>`text`를 `ltree`로 캐스트합니다. |
| `ltree2text ( ltree )` → `text`<br>`ltree`를 `text`로 캐스트합니다. |
| `lca ( ltree [, ltree [, ... ]] )` → `ltree`<br>경로들의 가장 긴 공통 조상을 계산합니다(최대 8개의 인수를 지원합니다).<br>`lca('1.2.3', '1.2.3.4.5.6')` → `1.2` |
| `lca ( ltree[] )` → `ltree`<br>배열에 있는 경로들의 가장 긴 공통 조상을 계산합니다.<br>`lca(array['1.2.3'::ltree,'1.2.3.4'])` → `1.2` |

## F.22.3. 인덱스 {#LTREE-INDEXES}

`ltree`는 표시된 연산자의 속도를 높일 수 있는 여러 유형의 인덱스를 지원합니다.

-   `ltree`에 대한 B-tree 인덱스: `<`, `<=`, `=`, `>=`, `>`

-   `ltree`에 대한 해시 인덱스: `=`

-   `ltree`에 대한 GiST 인덱스(`gist_ltree_ops` 연산자 클래스): `<`, `<=`, `=`, `>=`, `>`, `@>`, `<@`, `@`, `~`, `?`

    `gist_ltree_ops` GiST 연산자 클래스는 경로 레이블의 집합을 비트맵 시그니처로 근사합니다. 선택적 정수 매개변수 `siglen`은 바이트 단위의 시그니처 길이를 결정합니다. 기본 시그니처 길이는 8바이트입니다. 길이는 `int` 정렬(대부분의 머신에서 4바이트)의 양의 배수이며 최대 2024여야 합니다. 시그니처가 길수록 인덱스가 커지는 대신 검색이 더 정밀해집니다(인덱스의 더 작은 부분과 더 적은 힙 페이지를 스캔합니다).

    기본 시그니처 길이 8바이트로 이러한 인덱스를 생성하는 예입니다.

    ```sql
    CREATE INDEX path_gist_idx ON test USING GIST (path);
    ```

    시그니처 길이 100바이트로 이러한 인덱스를 생성하는 예입니다.

    ```sql
    CREATE INDEX path_gist_idx ON test USING GIST (path gist_ltree_ops(siglen=100));
    ```

-   `ltree[]`에 대한 GiST 인덱스(`gist__ltree_ops` 연산자 클래스): `ltree[] <@ ltree`, `ltree @> ltree[]`, `@`, `~`, `?`

    `gist__ltree_ops` GiST 연산자 클래스는 `gist_ltree_ops`와 비슷하게 동작하며, 역시 시그니처 길이를 매개변수로 받습니다. `gist__ltree_ops`에서 `siglen`의 기본값은 28바이트입니다.

    기본 시그니처 길이 28바이트로 이러한 인덱스를 생성하는 예입니다.

    ```sql
    CREATE INDEX path_gist_idx ON test USING GIST (array_path);
    ```

    시그니처 길이 100바이트로 이러한 인덱스를 생성하는 예입니다.

    ```sql
    CREATE INDEX path_gist_idx ON test USING GIST (array_path gist__ltree_ops(siglen=100));
    ```

    참고: 이 인덱스 유형은 손실이 있습니다.

## F.22.4. 예제 {#LTREE-EXAMPLE}

이 예는 다음 데이터를 사용합니다(소스 배포판의 `contrib/ltree/ltreetest.sql` 파일에서도 얻을 수 있습니다).

```sql
CREATE TABLE test (path ltree);
INSERT INTO test VALUES ('Top');
INSERT INTO test VALUES ('Top.Science');
INSERT INTO test VALUES ('Top.Science.Astronomy');
INSERT INTO test VALUES ('Top.Science.Astronomy.Astrophysics');
INSERT INTO test VALUES ('Top.Science.Astronomy.Cosmology');
INSERT INTO test VALUES ('Top.Hobbies');
INSERT INTO test VALUES ('Top.Hobbies.Amateurs_Astronomy');
INSERT INTO test VALUES ('Top.Collections');
INSERT INTO test VALUES ('Top.Collections.Pictures');
INSERT INTO test VALUES ('Top.Collections.Pictures.Astronomy');
INSERT INTO test VALUES ('Top.Collections.Pictures.Astronomy.Stars');
INSERT INTO test VALUES ('Top.Collections.Pictures.Astronomy.Galaxies');
INSERT INTO test VALUES ('Top.Collections.Pictures.Astronomy.Astronauts');
CREATE INDEX path_gist_idx ON test USING GIST (path);
CREATE INDEX path_idx ON test USING BTREE (path);
CREATE INDEX path_hash_idx ON test USING HASH (path);
```

이제 아래에 표시된 계층 구조를 설명하는 데이터로 채워진 테이블 `test`가 있습니다.

```text
                        Top
                     /   |  \
             Science Hobbies Collections
                 /       |              \
        Astronomy   Amateurs_Astronomy Pictures
           /  \                            |
Astrophysics  Cosmology                Astronomy
                                        /  |    \
                                 Galaxies Stars Astronauts
```

상속을 처리할 수 있습니다.

```text
ltreetest=> SELECT path FROM test WHERE path <@ 'Top.Science';
                path
------------------------------------
 Top.Science
 Top.Science.Astronomy
 Top.Science.Astronomy.Astrophysics
 Top.Science.Astronomy.Cosmology
(4 rows)
```

다음은 경로 일치의 몇 가지 예입니다.

```text
ltreetest=> SELECT path FROM test WHERE path ~ '*.Astronomy.*';
                     path
-----------------------------------------------
 Top.Science.Astronomy
 Top.Science.Astronomy.Astrophysics
 Top.Science.Astronomy.Cosmology
 Top.Collections.Pictures.Astronomy
 Top.Collections.Pictures.Astronomy.Stars
 Top.Collections.Pictures.Astronomy.Galaxies
 Top.Collections.Pictures.Astronomy.Astronauts
(7 rows)

ltreetest=> SELECT path FROM test WHERE path ~ '*.!pictures@.Astronomy.*';
                path
------------------------------------
 Top.Science.Astronomy
 Top.Science.Astronomy.Astrophysics
 Top.Science.Astronomy.Cosmology
(3 rows)
```

다음은 전문 검색의 몇 가지 예입니다.

```text
ltreetest=> SELECT path FROM test WHERE path @ 'Astro*% & !pictures@';
                path
------------------------------------
 Top.Science.Astronomy
 Top.Science.Astronomy.Astrophysics
 Top.Science.Astronomy.Cosmology
 Top.Hobbies.Amateurs_Astronomy
(4 rows)

ltreetest=> SELECT path FROM test WHERE path @ 'Astro* & !pictures@';
                path
------------------------------------
 Top.Science.Astronomy
 Top.Science.Astronomy.Astrophysics
 Top.Science.Astronomy.Cosmology
(3 rows)
```

함수를 사용한 경로 구성입니다.

```text
ltreetest=> SELECT subpath(path,0,2)||'Space'||subpath(path,2) FROM test WHERE path <@ 'Top.Science.Astronomy';
                 ?column?
------------------------------------------
 Top.Science.Space.Astronomy
 Top.Science.Space.Astronomy.Astrophysics
 Top.Science.Space.Astronomy.Cosmology
(3 rows)
```

경로의 지정한 위치에 레이블을 삽입하는 SQL 함수를 생성하면 이를 단순화할 수 있습니다.

```text
CREATE FUNCTION ins_label(ltree, int, text) RETURNS ltree
    AS 'SELECT subpath($1, 0, $2) || $3 || subpath($1, $2);'
    LANGUAGE SQL IMMUTABLE;

ltreetest=> SELECT ins_label(path,2,'Space') FROM test WHERE path <@ 'Top.Science.Astronomy';
                ins_label
------------------------------------------
 Top.Science.Space.Astronomy
 Top.Science.Space.Astronomy.Astrophysics
 Top.Science.Space.Astronomy.Cosmology
(3 rows)
```

## F.22.5. 변환 {#LTREE-TRANSFORMS}

`ltree_plpython3u` 확장은 PL/Python용 `ltree` 타입의 변환을 구현합니다. 이를 설치하고 함수를 생성할 때 지정하면 `ltree` 값이 Python 리스트로 매핑됩니다. (하지만 그 반대는 현재 지원되지 않습니다.)

## F.22.6. 저자 {#LTREE-AUTHORS}

모든 작업은 Teodor Sigaev([teodor@stack.net](mailto:teodor@stack.net))와 Oleg Bartunov([oleg@sai.msu.su](mailto:oleg@sai.msu.su))가 수행했습니다. 추가 정보는 [http://www.sai.msu.su/~megera/postgres/gist/](http://www.sai.msu.su/~megera/postgres/gist/)를 참고하세요. 저자들은 유익한 논의를 해 준 Eugeny Rodichev에게 감사드립니다. 의견과 버그 보고를 환영합니다.
