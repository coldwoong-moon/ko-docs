<!-- 원문: https://www.postgresql.org/docs/19/rules-update.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 39.4. `INSERT`, `UPDATE`, `DELETE`에 대한 규칙 {#RULES-UPDATE}

`INSERT`, `UPDATE`, `DELETE`에 대해 정의된 규칙은 이전 절에서 설명한 뷰 규칙과 크게 다릅니다. 첫째, 이들의 `CREATE RULE` 명령은 더 많은 것을 허용합니다.

-   동작이 없어도 됩니다.

-   여러 동작을 가질 수 있습니다.

-   `INSTEAD`나 `ALSO`(기본값)일 수 있습니다.

-   의사 릴레이션 `NEW`와 `OLD`가 유용해집니다.

-   규칙 조건을 가질 수 있습니다.

둘째, 쿼리 트리를 제자리에서 수정하지 않습니다. 대신 0개 이상의 새 쿼리 트리를 만들며, 원래의 쿼리 트리를 버릴 수 있습니다.

!!! caution "Caution"

    많은 경우 `INSERT`/`UPDATE`/`DELETE`에 대한 규칙으로 수행할 수 있는 작업은 트리거로 하는 것이 더 낫습니다. 트리거는 표기가 조금 더 복잡하지만 의미는 훨씬 이해하기 쉽습니다. 규칙은 원래 쿼리에 volatile 함수가 들어 있을 때 뜻밖의 결과를 내는 경향이 있습니다. 규칙을 수행하는 과정에서 volatile 함수가 예상보다 여러 번 실행될 수 있습니다.

    또한 이런 유형의 규칙이 아예 지원하지 않는 경우도 있습니다. 특히 원래 쿼리의 `WITH` 절과, `UPDATE` 쿼리의 `SET` 목록에 있는 다중 할당 서브 `SELECT`가 그렇습니다. 이런 구문을 규칙 쿼리에 복사하면 쿼리 작성자의 명시적 의도와 달리 서브쿼리가 여러 번 평가되기 때문입니다.

## 39.4.1. 갱신 규칙의 동작 방식 {#RULES-UPDATE-HOW}

다음 구문을

```sql
CREATE [ OR REPLACE ] RULE name AS ON event
    TO table [ WHERE condition ]
    DO [ ALSO | INSTEAD ] { NOTHING | command | ( command ; command ... ) }
```

기억해 두세요. 이하에서 *갱신 규칙*은 `INSERT`, `UPDATE`, `DELETE`에 대해 정의된 규칙을 의미합니다.

갱신 규칙은 쿼리 트리의 결과 릴레이션과 명령 타입이 `CREATE RULE` 명령에 주어진 객체 및 이벤트와 같을 때 규칙 시스템이 적용합니다. 갱신 규칙의 경우 규칙 시스템은 쿼리 트리의 목록을 만듭니다. 처음에 쿼리 트리 목록은 비어 있습니다. 동작은 0개(`NOTHING` 키워드), 하나, 또는 여러 개일 수 있습니다. 단순화하기 위해 동작이 하나인 규칙을 살펴보겠습니다. 이 규칙은 조건이 있을 수도 없을 수도 있으며, `INSTEAD`나 `ALSO`(기본값)일 수 있습니다.

규칙 조건이란 무엇일까요? 규칙의 동작을 언제 수행하고 언제 수행하지 않아야 하는지 알려 주는 제한입니다. 이 조건은 의사 릴레이션 `NEW` 및/또는 `OLD`만 참조할 수 있으며, 이들은 기본적으로 (특별한 의미를 가진) 객체로 주어진 릴레이션을 나타냅니다.

따라서 동작이 하나인 규칙에 대해 다음 쿼리 트리를 생성하는 세 가지 경우가 있습니다.

조건이 없고 `ALSO`나 `INSTEAD`인 경우
:   규칙 동작의 쿼리 트리에 원래 쿼리 트리의 조건을 추가한 것

조건이 주어지고 `ALSO`인 경우
:   규칙 동작의 쿼리 트리에 규칙 조건과 원래 쿼리 트리의 조건을 추가한 것

조건이 주어지고 `INSTEAD`인 경우
:   규칙 동작의 쿼리 트리에 규칙 조건과 원래 쿼리 트리의 조건을 추가한 것, 그리고 원래 쿼리 트리에 부정된 규칙 조건을 추가한 것

마지막으로 규칙이 `ALSO`이면 변경되지 않은 원래 쿼리 트리가 목록에 추가됩니다. 조건이 있는 `INSTEAD` 규칙만 이미 원래 쿼리 트리를 추가하므로, 동작이 하나인 규칙에 대해서는 출력 쿼리 트리가 하나 또는 두 개가 됩니다.

`ON INSERT` 규칙의 경우 (`INSTEAD`로 억제되지 않았으면) 원래 쿼리가 규칙이 추가한 동작보다 먼저 수행됩니다. 이렇게 하면 동작이 삽입된 행을 볼 수 있습니다. 하지만 `ON UPDATE`와 `ON DELETE` 규칙의 경우 원래 쿼리는 규칙이 추가한 동작 후에 수행됩니다. 이는 동작이 업데이트되거나 삭제될 행을 볼 수 있도록 보장합니다. 그렇지 않으면 동작은 조건과 일치하는 행을 찾지 못해 아무것도 하지 않을 수 있습니다.

규칙 동작에서 생성된 쿼리 트리는 다시 재작성 시스템에 넣어지며, 더 많은 규칙이 적용되어 쿼리 트리가 더 늘거나 줄 수 있습니다. 따라서 규칙의 동작은 규칙 자체가 대상으로 하는 것과 명령 타입이 다르거나 결과 릴레이션이 달라야 합니다. 그렇지 않으면 이 재귀적 과정이 무한 루프에 빠집니다. (규칙의 재귀적 확장은 감지되어 오류로 보고됩니다.)

`pg_rewrite` 시스템 카탈로그의 동작에서 찾은 쿼리 트리는 템플릿일 뿐입니다. `NEW`와 `OLD`에 대한 범위 테이블 항목을 참조할 수 있으므로, 사용하기 전에 몇 가지 대체를 해야 합니다. `NEW`에 대한 참조의 경우 원래 쿼리의 대상 목록에서 대응하는 항목을 검색합니다. 찾으면 그 항목의 표현식이 참조를 대체합니다. 찾지 못하면 `NEW`는 (`UPDATE`의 경우) `OLD`와 같은 의미이거나, (`INSERT`의 경우) null 값으로 대체됩니다. `OLD`에 대한 참조는 결과 릴레이션인 범위 테이블 항목에 대한 참조로 대체됩니다.

시스템은 갱신 규칙 적용을 마친 후, 생성된 쿼리 트리에 뷰 규칙을 적용합니다. 뷰는 새 갱신 동작을 삽입할 수 없으므로 뷰 재작성의 출력에 갱신 규칙을 적용할 필요는 없습니다.

### 39.4.1.1. 단계별로 살펴보는 첫 번째 규칙 {#RULES-UPDATE-HOW-FIRST}

`shoelace_data` 릴레이션의 `sl_avail` 열에 대한 변경을 추적하고 싶다고 합시다. 그래서 로그 테이블과, `shoelace_data`에 대해 `UPDATE`가 수행될 때 조건부로 로그 항목을 기록하는 규칙을 설정합니다.

```sql
CREATE TABLE shoelace_log (
    sl_name    text,          -- shoelace changed
    sl_avail   integer,       -- new available value
    log_who    text,          -- who did it
    log_when   timestamp      -- when
);

CREATE RULE log_shoelace AS ON UPDATE TO shoelace_data
    WHERE NEW.sl_avail <> OLD.sl_avail
    DO INSERT INTO shoelace_log VALUES (
                                    NEW.sl_name,
                                    NEW.sl_avail,
                                    current_user,
                                    current_timestamp
                                );
```

이제 누군가 다음을 실행합니다.

```sql
UPDATE shoelace_data SET sl_avail = 6 WHERE sl_name = 'sl7';
```

그리고 로그 테이블을 살펴봅니다.

```text
SELECT * FROM shoelace_log;

 sl_name | sl_avail | log_who | log_when
---------+----------+---------+----------------------------------
 sl7     |        6 | Al      | Tue Oct 20 16:14:45 1998 MET DST
(1 row)
```

예상한 대로입니다. 내부에서 일어난 일은 다음과 같습니다. 파서가 다음 쿼리 트리를 만들었습니다.

```sql
UPDATE shoelace_data SET sl_avail = 6
  FROM shoelace_data shoelace_data
 WHERE shoelace_data.sl_name = 'sl7';
```

`ON UPDATE`인 규칙 `log_shoelace`가 있으며, 규칙 조건 표현식은 다음과 같고

```text
NEW.sl_avail <> OLD.sl_avail
```

동작은 다음과 같습니다.

```sql
INSERT INTO shoelace_log VALUES (
       new.sl_name, new.sl_avail,
       current_user, current_timestamp )
  FROM shoelace_data new, shoelace_data old;
```

(보통 `INSERT ... VALUES ... FROM`을 작성할 수 없으므로 이는 조금 이상해 보입니다. 여기에서 `FROM` 절은 쿼리 트리에 `new`와 `old`에 대한 범위 테이블 항목이 있음을 나타내기 위한 것일 뿐입니다. 이들은 `INSERT` 명령의 쿼리 트리에 있는 변수가 참조할 수 있도록 필요합니다.)

이 규칙은 조건이 있는 `ALSO` 규칙이므로, 규칙 시스템은 수정된 규칙 동작과 원래 쿼리 트리라는 두 쿼리 트리를 반환해야 합니다. 1단계에서는 원래 쿼리의 범위 테이블이 규칙의 동작 쿼리 트리에 통합됩니다. 그 결과는 다음과 같습니다.

```sql
INSERT INTO shoelace_log VALUES (
       new.sl_name, new.sl_avail,
       current_user, current_timestamp )
  FROM shoelace_data new, shoelace_data old,
       shoelace_data shoelace_data;
```

2단계에서는 규칙 조건이 추가되므로, 결과 집합은 `sl_avail`이 변경되는 행으로 제한됩니다.

```sql
INSERT INTO shoelace_log VALUES (
       new.sl_name, new.sl_avail,
       current_user, current_timestamp )
  FROM shoelace_data new, shoelace_data old,
       shoelace_data shoelace_data
 WHERE new.sl_avail <> old.sl_avail;
```

(`INSERT ... VALUES`에는 `WHERE` 절도 없으므로 이는 더욱 이상해 보이지만, 플래너와 실행기는 이를 문제없이 처리합니다. 어차피 `INSERT ... SELECT`를 위해 같은 기능을 지원해야 하기 때문입니다.)

3단계에서는 원래 쿼리 트리의 조건이 추가되어, 결과 집합이 원래 쿼리가 건드렸을 행으로만 더 제한됩니다.

```sql
INSERT INTO shoelace_log VALUES (
       new.sl_name, new.sl_avail,
       current_user, current_timestamp )
  FROM shoelace_data new, shoelace_data old,
       shoelace_data shoelace_data
 WHERE new.sl_avail <> old.sl_avail
   AND shoelace_data.sl_name = 'sl7';
```

4단계에서는 `NEW`에 대한 참조를 원래 쿼리 트리의 대상 목록 항목이나 결과 릴레이션의 일치하는 변수 참조로 대체합니다.

```sql
INSERT INTO shoelace_log VALUES (
       shoelace_data.sl_name, 6,
       current_user, current_timestamp )
  FROM shoelace_data new, shoelace_data old,
       shoelace_data shoelace_data
 WHERE 6 <> old.sl_avail
   AND shoelace_data.sl_name = 'sl7';
```

5단계에서는 `OLD` 참조를 결과 릴레이션 참조로 변경합니다.

```sql
INSERT INTO shoelace_log VALUES (
       shoelace_data.sl_name, 6,
       current_user, current_timestamp )
  FROM shoelace_data new, shoelace_data old,
       shoelace_data shoelace_data
 WHERE 6 <> shoelace_data.sl_avail
   AND shoelace_data.sl_name = 'sl7';
```

이것으로 끝입니다. 규칙이 `ALSO`이므로 원래 쿼리 트리도 출력합니다. 요컨대 규칙 시스템의 출력은 다음 문에 대응하는 두 쿼리 트리의 목록입니다.

```sql
INSERT INTO shoelace_log VALUES (
       shoelace_data.sl_name, 6,
       current_user, current_timestamp )
  FROM shoelace_data
 WHERE 6 <> shoelace_data.sl_avail
   AND shoelace_data.sl_name = 'sl7';

UPDATE shoelace_data SET sl_avail = 6
 WHERE sl_name = 'sl7';
```

이들은 이 순서대로 실행되며, 이것이 정확히 규칙이 하려던 일입니다.

대체와 추가된 조건은 원래 쿼리가 예를 들어 다음과 같으면

```sql
UPDATE shoelace_data SET sl_color = 'green'
 WHERE sl_name = 'sl7';
```

로그 항목이 기록되지 않도록 보장합니다. 그 경우 원래 쿼리 트리에는 `sl_avail`에 대한 대상 목록 항목이 없으므로, `NEW.sl_avail`은 `shoelace_data.sl_avail`로 대체됩니다. 따라서 규칙이 생성하는 추가 명령은 다음과 같습니다.

```sql
INSERT INTO shoelace_log VALUES (
       shoelace_data.sl_name, shoelace_data.sl_avail,
       current_user, current_timestamp )
  FROM shoelace_data
 WHERE shoelace_data.sl_avail <> shoelace_data.sl_avail
   AND shoelace_data.sl_name = 'sl7';
```

그리고 그 조건은 결코 참이 되지 않습니다.

원래 쿼리가 여러 행을 수정하는 경우에도 동작합니다. 따라서 누군가 다음 명령을 실행하면

```sql
UPDATE shoelace_data SET sl_avail = 0
 WHERE sl_color = 'black';
```

실제로 네 행(`sl1`, `sl2`, `sl3`, `sl4`)이 업데이트됩니다. 하지만 `sl3`은 이미 `sl_avail = 0`입니다. 이 경우 원래 쿼리 트리의 조건이 다르며, 그 결과 규칙은 다음과 같은 추가 쿼리 트리를

```sql
INSERT INTO shoelace_log
SELECT shoelace_data.sl_name, 0,
       current_user, current_timestamp
  FROM shoelace_data
 WHERE 0 <> shoelace_data.sl_avail
   AND shoelace_data.sl_color = 'black';
```

생성합니다. 이 쿼리 트리는 틀림없이 새 로그 항목 세 개를 삽입합니다. 그리고 이는 완전히 올바릅니다.

여기에서 원래 쿼리 트리가 마지막에 실행되는 것이 왜 중요한지 알 수 있습니다. `UPDATE`가 먼저 실행되었다면 모든 행이 이미 0으로 설정되었을 것이므로, 로그를 기록하는 `INSERT`는 `0 <> shoelace_data.sl_avail`인 행을 찾지 못했을 것입니다.

## 39.4.2. 뷰와의 협력 {#RULES-UPDATE-VIEWS}

누군가 뷰 릴레이션에 대해 `INSERT`, `UPDATE`, `DELETE`를 실행하려고 시도할 수 있다는 앞서 언급한 가능성으로부터 뷰 릴레이션을 보호하는 간단한 방법은 그 쿼리 트리를 버리는 것입니다. 따라서 다음 규칙을 생성할 수 있습니다.

```sql
CREATE RULE shoe_ins_protect AS ON INSERT TO shoe
    DO INSTEAD NOTHING;
CREATE RULE shoe_upd_protect AS ON UPDATE TO shoe
    DO INSTEAD NOTHING;
CREATE RULE shoe_del_protect AS ON DELETE TO shoe
    DO INSTEAD NOTHING;
```

이제 누군가 뷰 릴레이션 `shoe`에 대해 이 작업 중 하나를 하려고 하면 규칙 시스템이 이 규칙들을 적용합니다. 규칙에는 동작이 없고 `INSTEAD`이므로, 결과로 나오는 쿼리 트리의 목록은 비어 있게 되며, 규칙 시스템이 처리를 마친 후 최적화하거나 실행할 것이 남아 있지 않으므로 전체 쿼리는 아무것도 아닌 것이 됩니다.

규칙 시스템을 사용하는 더 정교한 방법은 쿼리 트리를 실제 테이블에 대해 올바른 작업을 하는 것으로 재작성하는 규칙을 만드는 것입니다. `shoelace` 뷰에서 그렇게 하기 위해 다음 규칙을 생성합니다.

```sql
CREATE RULE shoelace_ins AS ON INSERT TO shoelace
    DO INSTEAD
    INSERT INTO shoelace_data VALUES (
           NEW.sl_name,
           NEW.sl_avail,
           NEW.sl_color,
           NEW.sl_len,
           NEW.sl_unit
    );

CREATE RULE shoelace_upd AS ON UPDATE TO shoelace
    DO INSTEAD
    UPDATE shoelace_data
       SET sl_name = NEW.sl_name,
           sl_avail = NEW.sl_avail,
           sl_color = NEW.sl_color,
           sl_len = NEW.sl_len,
           sl_unit = NEW.sl_unit
     WHERE sl_name = OLD.sl_name;

CREATE RULE shoelace_del AS ON DELETE TO shoelace
    DO INSTEAD
    DELETE FROM shoelace_data
     WHERE sl_name = OLD.sl_name;
```

뷰에 대한 `RETURNING` 쿼리를 지원하려면 규칙에 뷰의 행을 계산하는 `RETURNING` 절을 포함해야 합니다. 이는 단일 테이블에 대한 뷰에서는 보통 매우 간단하지만, `shoelace`와 같은 조인 뷰에서는 조금 번거롭습니다. 삽입의 경우에 대한 예는 다음과 같습니다.

```sql
CREATE RULE shoelace_ins AS ON INSERT TO shoelace
    DO INSTEAD
    INSERT INTO shoelace_data VALUES (
           NEW.sl_name,
           NEW.sl_avail,
           NEW.sl_color,
           NEW.sl_len,
           NEW.sl_unit
    )
    RETURNING
           shoelace_data.*,
           (SELECT shoelace_data.sl_len * u.un_fact
            FROM unit u WHERE shoelace_data.sl_unit = u.un_name);
```

이 규칙 하나가 뷰에 대한 `INSERT` 쿼리와 `INSERT RETURNING` 쿼리를 모두 지원한다는 점에 유의하세요. `INSERT`의 경우 `RETURNING` 절은 단순히 무시됩니다.

규칙의 `RETURNING` 절에서 `OLD`와 `NEW`는 결과 릴레이션의 이전/새 행이 아니라, 재작성된 쿼리에 추가 범위 테이블 항목으로 더해진 의사 릴레이션을 참조한다는 점에 유의하세요. 따라서 예를 들어 이 뷰에 대한 `UPDATE` 쿼리를 지원하는 규칙에서 `RETURNING` 절에 `old.sl_name`이 들어 있으면, 뷰에 대한 쿼리의 `RETURNING` 절이 `OLD`를 지정했는지 `NEW`를 지정했는지와 관계없이 항상 이전 이름이 반환되며, 이는 혼란스러울 수 있습니다. 이런 혼란을 피하고 뷰에 대한 쿼리에서 이전 값과 새 값을 반환하는 것을 지원하려면, 규칙 정의의 `RETURNING` 절은 `OLD`나 `NEW`를 지정하지 않고 `shoelace_data.sl_name`과 같은 결과 릴레이션의 항목을 참조해야 합니다.

이제 가끔 신발 끈 한 묶음이 큰 부품 목록과 함께 가게에 도착한다고 가정합시다. 하지만 매번 `shoelace` 뷰를 수동으로 업데이트하고 싶지는 않습니다. 대신 작은 테이블 두 개를 설정합니다. 하나는 부품 목록의 항목을 삽입할 수 있는 테이블이고, 다른 하나는 특별한 기교가 있는 테이블입니다. 이들을 생성하는 명령은 다음과 같습니다.

```sql
CREATE TABLE shoelace_arrive (
    arr_name    text,
    arr_quant   integer
);

CREATE TABLE shoelace_ok (
    ok_name     text,
    ok_quant    integer
);

CREATE RULE shoelace_ok_ins AS ON INSERT TO shoelace_ok
    DO INSTEAD
    UPDATE shoelace
       SET sl_avail = sl_avail + NEW.ok_quant
     WHERE sl_name = NEW.ok_name;
```

이제 부품 목록의 데이터로 `shoelace_arrive` 테이블을 채울 수 있습니다.

```text
SELECT * FROM shoelace_arrive;

 arr_name | arr_quant
----------+-----------
 sl3      |        10
 sl6      |        20
 sl8      |        20
(3 rows)
```

현재 데이터를 잠깐 살펴봅시다.

```text
SELECT * FROM shoelace;

 sl_name  | sl_avail | sl_color | sl_len | sl_unit | sl_len_cm
----------+----------+----------+--------+---------+-----------
 sl1      |        5 | black    |     80 | cm      |        80
 sl2      |        6 | black    |    100 | cm      |       100
 sl7      |        6 | brown    |     60 | cm      |        60
 sl3      |        0 | black    |     35 | inch    |      88.9
 sl4      |        8 | black    |     40 | inch    |     101.6
 sl8      |        1 | brown    |     40 | inch    |     101.6
 sl5      |        4 | brown    |      1 | m       |       100
 sl6      |        0 | brown    |    0.9 | m       |        90
(8 rows)
```

이제 도착한 신발 끈을 옮겨 넣습니다.

```sql
INSERT INTO shoelace_ok SELECT * FROM shoelace_arrive;
```

그리고 결과를 확인합니다.

```text
SELECT * FROM shoelace ORDER BY sl_name;

 sl_name  | sl_avail | sl_color | sl_len | sl_unit | sl_len_cm
----------+----------+----------+--------+---------+-----------
 sl1      |        5 | black    |     80 | cm      |        80
 sl2      |        6 | black    |    100 | cm      |       100
 sl7      |        6 | brown    |     60 | cm      |        60
 sl4      |        8 | black    |     40 | inch    |     101.6
 sl3      |       10 | black    |     35 | inch    |      88.9
 sl8      |       21 | brown    |     40 | inch    |     101.6
 sl5      |        4 | brown    |      1 | m       |       100
 sl6      |       20 | brown    |    0.9 | m       |        90
(8 rows)

SELECT * FROM shoelace_log;

 sl_name | sl_avail | log_who| log_when
---------+----------+--------+----------------------------------
 sl7     |        6 | Al     | Tue Oct 20 19:14:45 1998 MET DST
 sl3     |       10 | Al     | Tue Oct 20 19:25:16 1998 MET DST
 sl6     |       20 | Al     | Tue Oct 20 19:25:16 1998 MET DST
 sl8     |       21 | Al     | Tue Oct 20 19:25:16 1998 MET DST
(4 rows)
```

`INSERT ... SELECT` 하나에서 이 결과까지는 긴 여정입니다. 그리고 쿼리 트리 변환에 대한 설명은 이 장의 마지막이 될 것입니다. 먼저 파서의 출력은 다음과 같습니다.

```sql
INSERT INTO shoelace_ok
SELECT shoelace_arrive.arr_name, shoelace_arrive.arr_quant
  FROM shoelace_arrive shoelace_arrive, shoelace_ok shoelace_ok;
```

이제 첫 번째 규칙 `shoelace_ok_ins`가 적용되어 이를 다음과 같이 바꾸고

```sql
UPDATE shoelace
   SET sl_avail = shoelace.sl_avail + shoelace_arrive.arr_quant
  FROM shoelace_arrive shoelace_arrive, shoelace_ok shoelace_ok,
       shoelace_ok old, shoelace_ok new,
       shoelace shoelace
 WHERE shoelace.sl_name = shoelace_arrive.arr_name;
```

`shoelace_ok`에 대한 원래의 `INSERT`를 버립니다. 이 재작성된 쿼리는 다시 규칙 시스템에 전달되며, 두 번째로 적용되는 규칙 `shoelace_upd`가 다음을 생성합니다.

```sql
UPDATE shoelace_data
   SET sl_name = shoelace.sl_name,
       sl_avail = shoelace.sl_avail + shoelace_arrive.arr_quant,
       sl_color = shoelace.sl_color,
       sl_len = shoelace.sl_len,
       sl_unit = shoelace.sl_unit
  FROM shoelace_arrive shoelace_arrive, shoelace_ok shoelace_ok,
       shoelace_ok old, shoelace_ok new,
       shoelace shoelace, shoelace old,
       shoelace new, shoelace_data shoelace_data
 WHERE shoelace.sl_name = shoelace_arrive.arr_name
   AND shoelace_data.sl_name = shoelace.sl_name;
```

이번에도 `INSTEAD` 규칙이므로 이전 쿼리 트리는 버려집니다. 이 쿼리가 여전히 뷰 `shoelace`를 사용한다는 점에 유의하세요. 하지만 규칙 시스템은 이 단계에서 끝나지 않으므로, 계속해서 `_RETURN` 규칙을 적용하여 다음을 얻습니다.

```sql
UPDATE shoelace_data
   SET sl_name = s.sl_name,
       sl_avail = s.sl_avail + shoelace_arrive.arr_quant,
       sl_color = s.sl_color,
       sl_len = s.sl_len,
       sl_unit = s.sl_unit
  FROM shoelace_arrive shoelace_arrive, shoelace_ok shoelace_ok,
       shoelace_ok old, shoelace_ok new,
       shoelace shoelace, shoelace old,
       shoelace new, shoelace_data shoelace_data,
       shoelace old, shoelace new,
       shoelace_data s, unit u
 WHERE s.sl_name = shoelace_arrive.arr_name
   AND shoelace_data.sl_name = s.sl_name;
```

마지막으로 규칙 `log_shoelace`가 적용되어 다음 추가 쿼리 트리를 생성합니다.

```sql
INSERT INTO shoelace_log
SELECT s.sl_name,
       s.sl_avail + shoelace_arrive.arr_quant,
       current_user,
       current_timestamp
  FROM shoelace_arrive shoelace_arrive, shoelace_ok shoelace_ok,
       shoelace_ok old, shoelace_ok new,
       shoelace shoelace, shoelace old,
       shoelace new, shoelace_data shoelace_data,
       shoelace old, shoelace new,
       shoelace_data s, unit u,
       shoelace_data old, shoelace_data new
       shoelace_log shoelace_log
 WHERE s.sl_name = shoelace_arrive.arr_name
   AND shoelace_data.sl_name = s.sl_name
   AND (s.sl_avail + shoelace_arrive.arr_quant) <> s.sl_avail;
```

그 후 규칙 시스템은 더 적용할 규칙이 없으므로 생성된 쿼리 트리를 반환합니다.

따라서 다음 SQL 문과 동등한 두 개의 최종 쿼리 트리를 얻게 됩니다.

```sql
INSERT INTO shoelace_log
SELECT s.sl_name,
       s.sl_avail + shoelace_arrive.arr_quant,
       current_user,
       current_timestamp
  FROM shoelace_arrive shoelace_arrive, shoelace_data shoelace_data,
       shoelace_data s
 WHERE s.sl_name = shoelace_arrive.arr_name
   AND shoelace_data.sl_name = s.sl_name
   AND s.sl_avail + shoelace_arrive.arr_quant <> s.sl_avail;

UPDATE shoelace_data
   SET sl_avail = shoelace_data.sl_avail + shoelace_arrive.arr_quant
  FROM shoelace_arrive shoelace_arrive,
       shoelace_data shoelace_data,
       shoelace_data s
 WHERE s.sl_name = shoelace_arrive.sl_name
   AND shoelace_data.sl_name = s.sl_name;
```

그 결과, 한 릴레이션에서 나온 데이터를 다른 릴레이션에 삽입하고, 이를 세 번째 릴레이션에 대한 업데이트로 바꾸고, 다시 네 번째 릴레이션을 업데이트하는 것으로 바꾸고, 그 최종 업데이트를 다섯 번째 릴레이션에 로그로 기록하는 것이 두 개의 쿼리로 축소됩니다.

조금 보기 흉한 작은 세부 사항이 있습니다. 두 쿼리를 살펴보면 `shoelace_data` 릴레이션이 범위 테이블에 두 번 나타나는데, 이는 분명히 하나로 줄일 수 있습니다. 플래너는 이를 처리하지 않으므로, 규칙 시스템이 출력한 `INSERT`의 실행 플랜은 다음과 같습니다.

```text
Nested Loop
  ->  Merge Join
        ->  Seq Scan
              ->  Sort
                    ->  Seq Scan on s
        ->  Seq Scan
              ->  Sort
                    ->  Seq Scan on shoelace_arrive
  ->  Seq Scan on shoelace_data
```

반면 추가 범위 테이블 항목을 생략하면 다음과 같이 됩니다.

```text
Merge Join
  ->  Seq Scan
        ->  Sort
              ->  Seq Scan on s
  ->  Seq Scan
        ->  Sort
              ->  Seq Scan on shoelace_arrive
```

이는 로그 테이블에 정확히 같은 항목을 생성합니다. 따라서 규칙 시스템은 전혀 필요하지 않은, 테이블 `shoelace_data`에 대한 추가 스캔을 한 번 일으켰습니다. 그리고 같은 중복 스캔이 `UPDATE`에서 한 번 더 수행됩니다. 하지만 이 모든 것을 가능하게 만드는 것 자체가 정말로 어려운 일이었습니다.

이제 PostgreSQL 규칙 시스템과 그 능력을 마지막으로 시연합니다. 특이한 색의 신발 끈을 데이터베이스에 몇 개 추가한다고 합시다.

```sql
INSERT INTO shoelace VALUES ('sl9', 0, 'pink', 35.0, 'inch', 0.0);
INSERT INTO shoelace VALUES ('sl10', 1000, 'magenta', 40.0, 'inch', 0.0);
```

어떤 `shoelace` 항목이 색상 면에서 어떤 신발에도 맞지 않는지 확인하는 뷰를 만들고 싶습니다. 이를 위한 뷰는 다음과 같습니다.

```sql
CREATE VIEW shoelace_mismatch AS
    SELECT * FROM shoelace WHERE NOT EXISTS
        (SELECT shoename FROM shoe WHERE slcolor = sl_color);
```

그 출력은 다음과 같습니다.

```text
SELECT * FROM shoelace_mismatch;

 sl_name | sl_avail | sl_color | sl_len | sl_unit | sl_len_cm
---------+----------+----------+--------+---------+-----------
 sl9     |        0 | pink     |     35 | inch    |      88.9
 sl10    |     1000 | magenta  |     40 | inch    |     101.6
```

이제 재고가 없는 맞지 않는 신발 끈이 데이터베이스에서 삭제되도록 설정하려고 합니다. PostgreSQL에게 조금 더 어렵게 만들기 위해 직접 삭제하지 않습니다. 대신 뷰를 하나 더 만들고

```sql
CREATE VIEW shoelace_can_delete AS
    SELECT * FROM shoelace_mismatch WHERE sl_avail = 0;
```

다음과 같이 합니다.

```sql
DELETE FROM shoelace WHERE EXISTS
    (SELECT * FROM shoelace_can_delete
             WHERE sl_name = shoelace.sl_name);
```

결과는 다음과 같습니다.

```text
SELECT * FROM shoelace;

 sl_name | sl_avail | sl_color | sl_len | sl_unit | sl_len_cm
---------+----------+----------+--------+---------+-----------
 sl1     |        5 | black    |     80 | cm      |        80
 sl2     |        6 | black    |    100 | cm      |       100
 sl7     |        6 | brown    |     60 | cm      |        60
 sl4     |        8 | black    |     40 | inch    |     101.6
 sl3     |       10 | black    |     35 | inch    |      88.9
 sl8     |       21 | brown    |     40 | inch    |     101.6
 sl10    |     1000 | magenta  |     40 | inch    |     101.6
 sl5     |        4 | brown    |      1 | m       |       100
 sl6     |       20 | brown    |    0.9 | m       |        90
(9 rows)
```

총 4개의 중첩/조인된 뷰를 사용하는 서브쿼리 조건이 있고, 그 뷰 중 하나에는 뷰가 들어 있는 서브쿼리 조건이 또 있으며, 계산된 뷰 열을 사용하는 뷰에 대한 `DELETE`가, 실제 테이블에서 요청한 데이터를 삭제하는 단일 쿼리 트리로 재작성됩니다.

현실 세계에서 이런 구성이 필요한 상황은 아마 얼마 되지 않을 것입니다. 하지만 이것이 동작한다는 사실은 마음을 편하게 해 줍니다.
