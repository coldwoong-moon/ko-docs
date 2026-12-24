<!-- 원문: https://www.postgresql.org/docs/19/rules-views.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 39.2. 뷰와 규칙 시스템 {#RULES-VIEWS}

PostgreSQL의 뷰는 규칙 시스템을 사용하여 구현됩니다. 뷰는 기본적으로 `ON SELECT DO INSTEAD` 규칙이 있는 (실제 저장 공간이 없는) 빈 테이블입니다. 관례적으로 그 규칙의 이름은 `_RETURN`입니다. 따라서 다음과 같은 뷰는

```sql
CREATE VIEW myview AS SELECT * FROM mytab;
```

다음과 거의 같은 것입니다.

```sql
CREATE TABLE myview (same column list as mytab);
CREATE RULE "_RETURN" AS ON SELECT TO myview DO INSTEAD
    SELECT * FROM mytab;
```

다만 테이블은 `ON SELECT` 규칙을 가질 수 없으므로 실제로 이렇게 작성할 수는 없습니다.

뷰에는 다른 종류의 `DO INSTEAD` 규칙도 있을 수 있으며, 이를 통해 기반 저장 공간이 없는데도 뷰에 대해 `INSERT`, `UPDATE`, `DELETE` 명령을 수행할 수 있습니다. 이는 아래의 [39.2.4절](#RULES-VIEWS-UPDATE)에서 더 다룹니다.

## 39.2.1. `SELECT` 규칙의 동작 방식 {#RULES-SELECT}

`ON SELECT` 규칙은 주어진 명령이 `INSERT`, `UPDATE`, `DELETE`이더라도 마지막 단계로 모든 쿼리에 적용됩니다. 또한 새 쿼리 트리를 만드는 대신 쿼리 트리를 제자리에서 수정한다는 점에서 다른 명령 타입에 대한 규칙과 의미가 다릅니다. 따라서 `SELECT` 규칙을 먼저 설명합니다.

현재 `ON SELECT` 규칙에는 동작이 하나만 있을 수 있으며, 그것은 `INSTEAD`인 무조건적 `SELECT` 동작이어야 합니다. 이 제한은 규칙을 일반 사용자에게 개방해도 될 만큼 안전하게 만들기 위해 필요했으며, `ON SELECT` 규칙이 뷰처럼 동작하도록 제한합니다.

이 장의 예는 몇 가지 계산을 하는 조인 뷰 두 개와, 이 뷰들을 다시 사용하는 몇 개의 뷰입니다. 처음 두 뷰 중 하나는 나중에 `INSERT`, `UPDATE`, `DELETE` 작업에 대한 규칙을 추가하여 사용자 정의되므로, 최종 결과는 약간의 마법 같은 기능을 갖춘 실제 테이블처럼 동작하는 뷰가 됩니다. 이는 시작하기에 그리 단순한 예가 아니어서 내용에 들어가기가 더 어렵습니다. 하지만 머릿속에서 뒤섞일 수 있는 여러 다른 예를 드는 것보다, 단계별로 다루는 모든 점을 포괄하는 예 하나를 드는 것이 더 낫습니다.

처음 두 규칙 시스템 설명에서 필요한 실제 테이블은 다음과 같습니다.

```sql
CREATE TABLE shoe_data (
    shoename   text,          -- primary key
    sh_avail   integer,       -- available number of pairs
    slcolor    text,          -- preferred shoelace color
    slminlen   real,          -- minimum shoelace length
    slmaxlen   real,          -- maximum shoelace length
    slunit     text           -- length unit
);

CREATE TABLE shoelace_data (
    sl_name    text,          -- primary key
    sl_avail   integer,       -- available number of pairs
    sl_color   text,          -- shoelace color
    sl_len     real,          -- shoelace length
    sl_unit    text           -- length unit
);

CREATE TABLE unit (
    un_name    text,          -- primary key
    un_fact    real           -- factor to transform to cm
);
```

보다시피 이들은 신발 가게 데이터를 나타냅니다.

뷰는 다음과 같이 생성합니다.

```sql
CREATE VIEW shoe AS
    SELECT sh.shoename,
           sh.sh_avail,
           sh.slcolor,
           sh.slminlen,
           sh.slminlen * un.un_fact AS slminlen_cm,
           sh.slmaxlen,
           sh.slmaxlen * un.un_fact AS slmaxlen_cm,
           sh.slunit
      FROM shoe_data sh, unit un
     WHERE sh.slunit = un.un_name;

CREATE VIEW shoelace AS
    SELECT s.sl_name,
           s.sl_avail,
           s.sl_color,
           s.sl_len,
           s.sl_unit,
           s.sl_len * u.un_fact AS sl_len_cm
      FROM shoelace_data s, unit u
     WHERE s.sl_unit = u.un_name;

CREATE VIEW shoe_ready AS
    SELECT rsh.shoename,
           rsh.sh_avail,
           rsl.sl_name,
           rsl.sl_avail,
           least(rsh.sh_avail, rsl.sl_avail) AS total_avail
      FROM shoe rsh, shoelace rsl
     WHERE rsl.sl_color = rsh.slcolor
       AND rsl.sl_len_cm >= rsh.slminlen_cm
       AND rsl.sl_len_cm <= rsh.slmaxlen_cm;
```

`shoelace` 뷰(가장 단순한 뷰)에 대한 `CREATE VIEW` 명령은 릴레이션 `shoelace`와, 쿼리의 범위 테이블에서 릴레이션 `shoelace`가 참조될 때마다 적용해야 하는 재작성 규칙이 있음을 알려 주는 `pg_rewrite` 항목을 생성합니다. 이 규칙에는 규칙 조건이 없으며(현재 `SELECT` 규칙에는 규칙 조건이 있을 수 없으므로 나중에 `SELECT`가 아닌 규칙과 함께 다룹니다) `INSTEAD`입니다. 규칙 조건은 쿼리 조건과 같지 않다는 점에 유의하세요. 이 규칙의 동작에는 쿼리 조건이 있습니다. 규칙의 동작은 뷰 생성 명령에 있는 `SELECT` 문의 사본인 쿼리 트리 하나입니다.

!!! note "Note"

    `pg_rewrite` 항목에서 볼 수 있는 `NEW`와 `OLD`에 대한 두 개의 추가 범위 테이블 항목은 `SELECT` 규칙에서는 관심의 대상이 아닙니다.

이제 `unit`, `shoe_data`, `shoelace_data`를 채우고 뷰에 대해 간단한 쿼리를 실행합니다.

```text
INSERT INTO unit VALUES ('cm', 1.0);
INSERT INTO unit VALUES ('m', 100.0);
INSERT INTO unit VALUES ('inch', 2.54);

INSERT INTO shoe_data VALUES ('sh1', 2, 'black', 70.0, 90.0, 'cm');
INSERT INTO shoe_data VALUES ('sh2', 0, 'black', 30.0, 40.0, 'inch');
INSERT INTO shoe_data VALUES ('sh3', 4, 'brown', 50.0, 65.0, 'cm');
INSERT INTO shoe_data VALUES ('sh4', 3, 'brown', 40.0, 50.0, 'inch');

INSERT INTO shoelace_data VALUES ('sl1', 5, 'black', 80.0, 'cm');
INSERT INTO shoelace_data VALUES ('sl2', 6, 'black', 100.0, 'cm');
INSERT INTO shoelace_data VALUES ('sl3', 0, 'black', 35.0 , 'inch');
INSERT INTO shoelace_data VALUES ('sl4', 8, 'black', 40.0 , 'inch');
INSERT INTO shoelace_data VALUES ('sl5', 4, 'brown', 1.0 , 'm');
INSERT INTO shoelace_data VALUES ('sl6', 0, 'brown', 0.9 , 'm');
INSERT INTO shoelace_data VALUES ('sl7', 7, 'brown', 60 , 'cm');
INSERT INTO shoelace_data VALUES ('sl8', 1, 'brown', 40 , 'inch');

SELECT * FROM shoelace;

 sl_name   | sl_avail | sl_color | sl_len | sl_unit | sl_len_cm
-----------+----------+----------+--------+---------+-----------
 sl1       |        5 | black    |     80 | cm      |        80
 sl2       |        6 | black    |    100 | cm      |       100
 sl7       |        7 | brown    |     60 | cm      |        60
 sl3       |        0 | black    |     35 | inch    |      88.9
 sl4       |        8 | black    |     40 | inch    |     101.6
 sl8       |        1 | brown    |     40 | inch    |     101.6
 sl5       |        4 | brown    |      1 | m       |       100
 sl6       |        0 | brown    |    0.9 | m       |        90
(8 rows)
```

이는 이 뷰들에 대해 할 수 있는 가장 단순한 `SELECT`이므로, 이 기회에 뷰 규칙의 기초를 설명합니다. `SELECT * FROM shoelace`는 파서가 해석하여 다음 쿼리 트리를 생성했습니다.

```sql
SELECT shoelace.sl_name, shoelace.sl_avail,
       shoelace.sl_color, shoelace.sl_len,
       shoelace.sl_unit, shoelace.sl_len_cm
  FROM shoelace shoelace;
```

그리고 이것이 규칙 시스템에 주어집니다. 규칙 시스템은 범위 테이블을 훑으면서 어떤 릴레이션에 대한 규칙이 있는지 확인합니다. (지금까지 유일한) `shoelace`에 대한 범위 테이블 항목을 처리할 때, 다음 쿼리 트리를 가진 `_RETURN` 규칙을 찾습니다.

```sql
SELECT s.sl_name, s.sl_avail,
       s.sl_color, s.sl_len, s.sl_unit,
       s.sl_len * u.un_fact AS sl_len_cm
  FROM shoelace old, shoelace new,
       shoelace_data s, unit u
 WHERE s.sl_unit = u.un_name;
```

뷰를 확장하기 위해 재작성기는 단순히 규칙의 동작 쿼리 트리가 들어 있는 서브쿼리 범위 테이블 항목을 만들고, 뷰를 참조하던 원래의 범위 테이블 항목을 이것으로 대체합니다. 그 결과로 재작성된 쿼리 트리는 다음과 같이 입력한 것과 거의 같습니다.

```sql
SELECT shoelace.sl_name, shoelace.sl_avail,
       shoelace.sl_color, shoelace.sl_len,
       shoelace.sl_unit, shoelace.sl_len_cm
  FROM (SELECT s.sl_name,
               s.sl_avail,
               s.sl_color,
               s.sl_len,
               s.sl_unit,
               s.sl_len * u.un_fact AS sl_len_cm
          FROM shoelace_data s, unit u
         WHERE s.sl_unit = u.un_name) shoelace;
```

하지만 한 가지 차이가 있습니다. 서브쿼리의 범위 테이블에는 `shoelace old`와 `shoelace new`라는 두 개의 추가 항목이 있습니다. 이 항목들은 서브쿼리의 조인 트리나 대상 목록에서 참조되지 않으므로 쿼리에 직접 참여하지 않습니다. 재작성기는 이들을 사용하여 뷰를 참조하던 범위 테이블 항목에 원래 있던 접근 권한 검사 정보를 저장합니다. 이렇게 하면 재작성된 쿼리에서 뷰를 직접 사용하지 않더라도, 실행기는 사용자가 뷰에 접근할 적절한 권한을 가지고 있는지 여전히 검사합니다.

이것이 첫 번째로 적용된 규칙입니다. 규칙 시스템은 최상위 쿼리의 나머지 범위 테이블 항목(이 예에는 더 없습니다)을 계속 확인하고, 추가된 서브쿼리의 범위 테이블 항목도 재귀적으로 확인하여 그중 뷰를 참조하는 것이 있는지 봅니다. (하지만 `old`나 `new`는 확장하지 않습니다. 그렇지 않으면 무한 재귀가 생길 것입니다!) 이 예에서는 `shoelace_data`나 `unit`에 대한 재작성 규칙이 없으므로 재작성이 완료되며, 위의 것이 플래너에 주어지는 최종 결과입니다.

이제 현재 가게에 있는 신발 중 (색과 길이가) 맞는 신발 끈이 있고, 정확히 맞는 쌍의 총 수가 2 이상인 신발을 찾는 쿼리를 작성하려고 합니다.

```text
SELECT * FROM shoe_ready WHERE total_avail >= 2;

 shoename | sh_avail | sl_name | sl_avail | total_avail
----------+----------+---------+----------+-------------
 sh1      |        2 | sl1     |        5 |           2
 sh3      |        4 | sl7     |        7 |           4
(2 rows)
```

이번에 파서의 출력은 다음 쿼리 트리입니다.

```sql
SELECT shoe_ready.shoename, shoe_ready.sh_avail,
       shoe_ready.sl_name, shoe_ready.sl_avail,
       shoe_ready.total_avail
  FROM shoe_ready shoe_ready
 WHERE shoe_ready.total_avail >= 2;
```

첫 번째로 적용되는 규칙은 `shoe_ready` 뷰에 대한 규칙이며, 그 결과 다음 쿼리 트리가 됩니다.

```sql
SELECT shoe_ready.shoename, shoe_ready.sh_avail,
       shoe_ready.sl_name, shoe_ready.sl_avail,
       shoe_ready.total_avail
  FROM (SELECT rsh.shoename,
               rsh.sh_avail,
               rsl.sl_name,
               rsl.sl_avail,
               least(rsh.sh_avail, rsl.sl_avail) AS total_avail
          FROM shoe rsh, shoelace rsl
         WHERE rsl.sl_color = rsh.slcolor
           AND rsl.sl_len_cm >= rsh.slminlen_cm
           AND rsl.sl_len_cm <= rsh.slmaxlen_cm) shoe_ready
 WHERE shoe_ready.total_avail >= 2;
```

마찬가지로 `shoe`와 `shoelace`에 대한 규칙이 서브쿼리의 범위 테이블로 대체되어, 세 수준의 최종 쿼리 트리가 됩니다.

```sql
SELECT shoe_ready.shoename, shoe_ready.sh_avail,
       shoe_ready.sl_name, shoe_ready.sl_avail,
       shoe_ready.total_avail
  FROM (SELECT rsh.shoename,
               rsh.sh_avail,
               rsl.sl_name,
               rsl.sl_avail,
               least(rsh.sh_avail, rsl.sl_avail) AS total_avail
          FROM (SELECT sh.shoename,
                       sh.sh_avail,
                       sh.slcolor,
                       sh.slminlen,
                       sh.slminlen * un.un_fact AS slminlen_cm,
                       sh.slmaxlen,
                       sh.slmaxlen * un.un_fact AS slmaxlen_cm,
                       sh.slunit
                  FROM shoe_data sh, unit un
                 WHERE sh.slunit = un.un_name) rsh,
               (SELECT s.sl_name,
                       s.sl_avail,
                       s.sl_color,
                       s.sl_len,
                       s.sl_unit,
                       s.sl_len * u.un_fact AS sl_len_cm
                  FROM shoelace_data s, unit u
                 WHERE s.sl_unit = u.un_name) rsl
         WHERE rsl.sl_color = rsh.slcolor
           AND rsl.sl_len_cm >= rsh.slminlen_cm
           AND rsl.sl_len_cm <= rsh.slmaxlen_cm) shoe_ready
 WHERE shoe_ready.total_avail >= 2;
```

이는 비효율적으로 보일 수 있지만, 플래너는 서브쿼리를 "끌어올려" 이를 단일 수준의 쿼리 트리로 합친 다음, 직접 작성한 것과 똑같이 조인을 계획합니다. 따라서 쿼리 트리를 합치는 것은 재작성 시스템이 신경 쓰지 않아도 되는 최적화입니다.

## 39.2.2. `SELECT`가 아닌 문의 뷰 규칙 {#RULES-VIEWS-NON-SELECT}

위의 뷰 규칙 설명에서는 쿼리 트리의 두 가지 세부 사항을 다루지 않았습니다. 명령 타입과 결과 릴레이션입니다. 사실 뷰 규칙에는 명령 타입이 필요하지 않지만, 결과 릴레이션이 뷰이면 특별한 주의가 필요하므로 결과 릴레이션은 쿼리 재작성기의 동작 방식에 영향을 줄 수 있습니다.

`SELECT`의 쿼리 트리와 다른 명령의 쿼리 트리 사이에는 몇 가지 차이만 있습니다. 당연히 명령 타입이 다르며, `SELECT`가 아닌 명령의 경우 결과 릴레이션이 결과가 들어갈 범위 테이블 항목을 가리킵니다. 그 밖의 모든 것은 완전히 같습니다. 따라서 `a`와 `b` 열이 있는 두 테이블 `t1`과 `t2`가 있을 때, 다음 두 문의 쿼리 트리는

```sql
SELECT t2.b FROM t1, t2 WHERE t1.a = t2.a;

UPDATE t1 SET b = t2.b FROM t2 WHERE t1.a = t2.a;
```

거의 동일합니다. 구체적으로 다음과 같습니다.

-   범위 테이블에는 테이블 `t1`과 `t2`에 대한 항목이 들어 있습니다.

-   대상 목록에는 테이블 `t2`에 대한 범위 테이블 항목의 `b` 열을 가리키는 변수 하나가 들어 있습니다.

-   조건 표현식은 두 범위 테이블 항목의 `a` 열이 같은지 비교합니다.

-   조인 트리는 `t1`과 `t2` 사이의 단순한 조인을 보여 줍니다.

그 결과 두 쿼리 트리는 비슷한 실행 플랜이 됩니다. 둘 다 두 테이블의 조인입니다. `UPDATE`의 경우 플래너가 `t1`의 누락된 열을 대상 목록에 추가하며, 최종 쿼리 트리는 다음과 같습니다.

```sql
UPDATE t1 SET a = t1.a, b = t2.b FROM t2 WHERE t1.a = t2.a;
```

따라서 조인에 대해 실행되는 실행기는 다음과 정확히 같은 결과 집합을 생성합니다.

```sql
SELECT t1.a, t2.b FROM t1, t2 WHERE t1.a = t2.a;
```

하지만 `UPDATE`에는 작은 문제가 있습니다. 조인을 수행하는 실행기 플랜 부분은 조인의 결과가 무엇에 쓰이는지 신경 쓰지 않습니다. 행의 결과 집합을 생성할 뿐입니다. 하나는 `SELECT` 명령이고 다른 하나는 `UPDATE`라는 사실은 실행기의 더 높은 곳에서 처리되며, 그곳에서는 이것이 `UPDATE`이고 이 결과가 테이블 `t1`에 들어가야 한다는 것을 압니다. 하지만 그곳에 있는 행 중 어느 것을 새 행으로 대체해야 할까요?

이 문제를 해결하기 위해 `UPDATE` 문(그리고 `DELETE` 문)의 대상 목록에 또 다른 항목, 즉 현재 튜플 ID(CTID)가 추가됩니다. 이는 행의 파일 블록 번호와 블록 안의 위치가 들어 있는 시스템 열입니다. 테이블을 알면 CTID를 사용하여 업데이트할 `t1`의 원래 행을 가져올 수 있습니다. CTID를 대상 목록에 추가한 후 쿼리는 실제로 다음과 같은 모습입니다.

```sql
SELECT t1.a, t2.b, t1.ctid FROM t1, t2 WHERE t1.a = t2.a;
```

이제 PostgreSQL의 또 다른 세부 사항이 등장합니다. 이전 테이블 행은 덮어쓰지 않으며, 이 때문에 `ROLLBACK`이 빠릅니다. `UPDATE`에서는 (CTID를 떼어 낸 후) 새 결과 행이 테이블에 삽입되고, CTID가 가리키던 이전 행의 행 헤더에서 `cmax`와 `xmax` 항목이 현재 명령 카운터와 현재 트랜잭션 ID로 설정됩니다. 이렇게 하여 이전 행이 숨겨지고, 트랜잭션이 커밋된 후 vacuum 클리너가 결국 죽은 행을 제거할 수 있습니다.

이 모든 것을 알면, 뷰 규칙을 어떤 명령에든 완전히 같은 방식으로 적용하기만 하면 됩니다. 차이는 없습니다.

## 39.2.3. PostgreSQL에서 뷰의 능력 {#RULES-VIEWS-POWER}

위의 내용은 규칙 시스템이 뷰 정의를 원래 쿼리 트리에 통합하는 방법을 보여 줍니다. 두 번째 예에서는 뷰 하나에 대한 단순한 `SELECT`가 4개 테이블의 조인인 최종 쿼리 트리를 만들었습니다(`unit`은 서로 다른 이름으로 두 번 사용되었습니다).

규칙 시스템으로 뷰를 구현하는 것의 이점은 플래너가 스캔해야 할 테이블, 그 테이블들 사이의 관계, 뷰의 제한 조건, 원래 쿼리의 조건에 관한 모든 정보를 하나의 쿼리 트리 안에 가진다는 것입니다. 원래 쿼리가 이미 뷰에 대한 조인인 경우에도 마찬가지입니다. 플래너는 쿼리를 실행하는 가장 좋은 경로를 결정해야 하며, 플래너가 가진 정보가 많을수록 이 결정이 더 좋아질 수 있습니다. 그리고 PostgreSQL에 구현된 규칙 시스템은 이것이 그 시점까지 쿼리에 관해 사용할 수 있는 모든 정보임을 보장합니다.

## 39.2.4. 뷰 갱신하기 {#RULES-VIEWS-UPDATE}

`INSERT`, `UPDATE`, `DELETE`, `MERGE`의 대상 릴레이션으로 뷰를 지정하면 어떻게 될까요? 위에서 설명한 대체를 수행하면 결과 릴레이션이 서브쿼리 범위 테이블 항목을 가리키는 쿼리 트리가 되는데, 이는 동작하지 않습니다. 하지만 PostgreSQL이 뷰를 갱신하는 것처럼 보이게 지원할 수 있는 방법이 여러 가지 있습니다. 사용자가 느끼는 복잡도 순으로 나열하면 뷰의 기반 테이블을 자동으로 대체해 넣는 것, 사용자 정의 트리거를 실행하는 것, 사용자 정의 규칙에 따라 쿼리를 재작성하는 것입니다. 이 선택지들은 아래에서 다룹니다.

서브쿼리가 단일 기본 릴레이션에서 선택하고 충분히 단순하면, 재작성기는 서브쿼리를 기반이 되는 기본 릴레이션으로 자동 대체하여 `INSERT`, `UPDATE`, `DELETE`, `MERGE`가 적절한 방식으로 기본 릴레이션에 적용되게 할 수 있습니다. 이를 위해 "충분히 단순한" 뷰를 *자동으로 갱신 가능*하다고 합니다. 자동으로 갱신할 수 있는 뷰의 종류에 관한 자세한 정보는 [CREATE VIEW](sql-createview.md)를 참고하세요.

또는 뷰에 대해 사용자가 제공한 `INSTEAD OF` 트리거가 작업을 처리할 수 있습니다([CREATE TRIGGER](sql-createtrigger.md) 참고). 이 경우 재작성은 약간 다르게 동작합니다. `INSERT`의 경우 재작성기는 뷰에 대해 아무것도 하지 않고 쿼리의 결과 릴레이션으로 그대로 둡니다. `UPDATE`, `DELETE`, `MERGE`의 경우에는 명령이 업데이트, 삭제, 병합하려고 하는 "이전" 행을 생성하기 위해 여전히 뷰 쿼리를 확장해야 합니다. 따라서 뷰는 평소와 같이 확장되지만, 결과 릴레이션 역할을 하는 뷰를 나타내기 위해 확장되지 않은 또 다른 범위 테이블 항목이 쿼리에 추가됩니다.

이제 생기는 문제는 뷰에서 업데이트할 행을 어떻게 식별하느냐입니다. 결과 릴레이션이 테이블이면 업데이트할 행의 물리적 위치를 식별하기 위해 대상 목록에 특수한 CTID 항목이 추가된다는 점을 떠올려 보세요. 뷰의 행에는 실제 물리적 위치가 없어 뷰에는 CTID가 없으므로, 결과 릴레이션이 뷰이면 이 방법이 동작하지 않습니다. 대신 `UPDATE`, `DELETE`, `MERGE` 작업의 경우 특수한 `wholerow` 항목이 대상 목록에 추가되며, 이는 뷰의 모든 열을 포함하도록 확장됩니다. 실행기는 이 값을 사용하여 `INSTEAD OF` 트리거에 "이전" 행을 제공합니다. 이전 행 값과 새 행 값을 바탕으로 무엇을 업데이트할지 알아내는 것은 트리거의 몫입니다.

또 다른 가능성은 사용자가 뷰에 대한 `INSERT`, `UPDATE`, `DELETE` 명령의 대체 동작을 지정하는 `INSTEAD` 규칙을 정의하는 것입니다. 이 규칙들은 명령을 보통 뷰가 아니라 하나 이상의 테이블을 업데이트하는 명령으로 재작성합니다. 이것이 [39.4절](rules-update.md)의 주제입니다. 현재 대상 릴레이션에 대한 `SELECT` 규칙 외의 규칙을 지원하지 않는 `MERGE`에서는 이것이 동작하지 않는다는 점에 유의하세요.

규칙은 가장 먼저 평가되어 원래 쿼리가 계획되고 실행되기 전에 쿼리를 재작성한다는 점에 유의하세요. 따라서 뷰에 `INSTEAD OF` 트리거와 함께 `INSERT`, `UPDATE`, `DELETE`에 대한 규칙이 있으면 규칙이 먼저 평가되며, 결과에 따라 트리거가 아예 사용되지 않을 수도 있습니다.

단순한 뷰에 대한 `INSERT`, `UPDATE`, `DELETE`, `MERGE` 쿼리의 자동 재작성은 항상 마지막에 시도됩니다. 따라서 뷰에 규칙이나 트리거가 있으면 자동으로 갱신 가능한 뷰의 기본 동작을 재정의합니다.

뷰에 대한 `INSTEAD` 규칙이나 `INSTEAD OF` 트리거가 없고, 재작성기가 쿼리를 기반이 되는 기본 릴레이션에 대한 업데이트로 자동 재작성할 수 없으면, 실행기는 뷰 자체를 업데이트할 수 없으므로 오류가 발생합니다.
