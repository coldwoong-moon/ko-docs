<!-- 원문: https://www.postgresql.org/docs/19/ddl-partitioning.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 5.13. 테이블 파티셔닝 {#DDL-PARTITIONING}

PostgreSQL은 기본적인 테이블 파티셔닝을 지원합니다. 이 절에서는 데이터베이스 설계의 일부로 파티셔닝을 구현하는 이유와 방법을 설명합니다.

## 5.13.1. 개요 {#DDL-PARTITIONING-OVERVIEW}

파티셔닝은 논리적으로 하나의 큰 테이블을 더 작은 물리적 조각으로 나누는 것을 말합니다. 파티셔닝은 여러 이점을 제공할 수 있습니다.

-   특정 상황, 특히 테이블에서 자주 접근하는 행의 대부분이 단일 파티션이나 소수의 파티션에 있을 때 쿼리 성능이 극적으로 향상될 수 있습니다. 파티셔닝은 사실상 인덱스의 상위 트리 수준을 대체하므로, 인덱스에서 많이 사용되는 부분이 메모리에 들어갈 가능성이 높아집니다.

-   쿼리나 갱신이 단일 파티션의 많은 비율에 접근할 때는, 전체 테이블에 흩어진 랜덤 접근 읽기가 필요한 인덱스를 사용하는 대신 해당 파티션의 순차 스캔을 사용하여 성능을 높일 수 있습니다.

-   파티셔닝을 설계할 때 사용 패턴을 고려했다면, 파티션을 추가하거나 제거하는 것으로 대량 적재와 대량 삭제를 수행할 수 있습니다. `DROP TABLE`을 사용하여 개별 파티션을 삭제하거나 `ALTER TABLE DETACH PARTITION`을 수행하는 것은 대량 작업보다 훨씬 빠릅니다. 이 명령들은 대량 `DELETE`로 인한 `VACUUM` 오버헤드도 완전히 피합니다.

-   거의 사용하지 않는 데이터를 더 저렴하고 느린 저장 매체로 옮길 수 있습니다.

이러한 이점은 보통 파티셔닝하지 않으면 테이블이 매우 커질 때에만 가치가 있습니다. 테이블이 파티셔닝의 이점을 얻는 정확한 시점은 애플리케이션에 따라 다르지만, 경험 법칙으로는 테이블의 크기가 데이터베이스 서버의 물리 메모리를 초과할 때입니다.

PostgreSQL은 다음과 같은 형태의 파티셔닝을 기본으로 지원합니다.

<a id="DDL-PARTITIONING-OVERVIEW-RANGE"></a>범위 파티셔닝(Range Partitioning)
:   테이블을 키 열이나 열 집합으로 정의한 "범위"로 파티셔닝하며, 서로 다른 파티션에 할당된 값의 범위는 겹치지 않습니다. 예를 들어 날짜 범위나 특정 업무 객체의 식별자 범위로 파티셔닝할 수 있습니다. 각 범위의 경계는 하한은 포함하고 상한은 포함하지 않는 것으로 이해합니다. 예를 들어 한 파티션의 범위가 `1`부터 `10`까지이고 다음 파티션의 범위가 `10`부터 `20`까지라면, 값 `10`은 첫 번째가 아니라 두 번째 파티션에 속합니다.

<a id="DDL-PARTITIONING-OVERVIEW-LIST"></a>목록 파티셔닝(List Partitioning)
:   각 파티션에 나타나는 키 값을 명시적으로 나열하여 테이블을 파티셔닝합니다.

<a id="DDL-PARTITIONING-OVERVIEW-HASH"></a>해시 파티셔닝(Hash Partitioning)
:   각 파티션에 대해 모듈러스(modulus)와 나머지를 지정하여 테이블을 파티셔닝합니다. 각 파티션에는 파티션 키의 해시 값을 지정한 모듈러스로 나누었을 때 지정한 나머지가 나오는 행이 들어갑니다.

애플리케이션에서 위에 나열되지 않은 다른 형태의 파티셔닝을 사용해야 한다면, 상속이나 `UNION ALL` 뷰 같은 대체 방법을 사용할 수 있습니다. 이런 방법은 유연하지만 내장된 선언적 파티셔닝의 성능 이점 가운데 일부를 제공하지 못합니다.

## 5.13.2. 선언적 파티셔닝 {#DDL-PARTITIONING-DECLARATIVE}

PostgreSQL에서는 테이블이 파티션으로 나뉜다고 선언할 수 있습니다. 나뉜 테이블을 *파티션된 테이블*(partitioned table)이라고 합니다. 선언에는 위에서 설명한 *파티셔닝 방법*과 *파티션 키*로 사용할 열이나 표현식의 목록이 포함됩니다.

파티션된 테이블 자체는 자체 저장 공간이 없는 "가상" 테이블입니다. 대신 저장 공간은 *파티션*에 속하며, 파티션은 파티션된 테이블과 연결되어 있다는 점을 제외하면 일반 테이블입니다. 각 파티션은 *파티션 경계*(partition bounds)로 정의된 데이터의 부분 집합을 저장합니다. 파티션된 테이블에 삽입되는 모든 행은 파티션 키 열의 값에 따라 적절한 파티션으로 라우팅됩니다. 행의 파티션 키를 갱신하여 원래 파티션의 파티션 경계를 더 이상 충족하지 않게 되면 행은 다른 파티션으로 이동합니다.

파티션 자체도 파티션된 테이블로 정의할 수 있으며, 그 결과 *하위 파티셔닝*(sub-partitioning)이 됩니다. 모든 파티션은 파티션된 부모와 같은 열을 가져야 하지만, 다른 파티션과 구별되는 자체 인덱스, 제약 조건, 기본값을 가질 수 있습니다. 파티션된 테이블과 파티션 생성에 관한 자세한 내용은 [CREATE TABLE](sql-createtable.md)을 참고하세요.

일반 테이블을 파티션된 테이블로 바꾸거나 그 반대로 바꿀 수는 없습니다. 하지만 기존의 일반 테이블이나 파티션된 테이블을 파티션된 테이블의 파티션으로 추가하거나, 파티션된 테이블에서 파티션을 제거하여 독립된 테이블로 만들 수 있습니다. 이렇게 하면 많은 유지 관리 과정을 단순화하고 빠르게 할 수 있습니다. `ATTACH PARTITION`과 `DETACH PARTITION` 하위 명령에 관한 자세한 내용은 [ALTER TABLE](sql-altertable.md)을 참고하세요.

파티션은 [외부 테이블](ddl-foreign-data.md)일 수도 있습니다. 다만 이 경우 외부 테이블의 내용이 파티셔닝 규칙을 충족하게 하는 것은 사용자의 책임이므로 상당한 주의가 필요합니다. 그 밖의 제한도 몇 가지 있습니다. 자세한 정보는 [CREATE FOREIGN TABLE](sql-createforeigntable.md)을 참고하세요.

### 5.13.2.1. 예제 {#DDL-PARTITIONING-DECLARATIVE-EXAMPLE}

큰 아이스크림 회사를 위한 데이터베이스를 구축한다고 가정해 보겠습니다. 회사는 매일 각 지역의 최고 기온과 아이스크림 판매량을 측정합니다. 개념적으로 다음과 같은 테이블이 필요합니다.

```sql
CREATE TABLE measurement (
    city_id         int not null,
    logdate         date not null,
    peaktemp        int,
    unitsales       int
);
```

이 테이블의 주된 용도는 경영진을 위한 온라인 보고서를 준비하는 것이므로, 대부분의 쿼리가 지난주, 지난달 또는 지난 분기의 데이터에만 접근한다는 것을 알고 있습니다. 저장해야 하는 오래된 데이터의 양을 줄이기 위해 가장 최근 3년치 데이터만 유지하기로 합니다. 매월 초에 가장 오래된 달의 데이터를 제거합니다. 이런 상황에서 파티셔닝을 사용하면 측정값 테이블에 대한 여러 요구 사항을 모두 충족하는 데 도움이 됩니다.

이 경우 선언적 파티셔닝을 사용하려면 다음 단계를 따르세요.

1.  `PARTITION BY` 절을 지정하여 `measurement` 테이블을 파티션된 테이블로 생성합니다. 이 절에는 파티셔닝 방법(이 경우 `RANGE`)과 파티션 키로 사용할 열의 목록이 들어갑니다.

    ```sql
    CREATE TABLE measurement (
        city_id         int not null,
        logdate         date not null,
        peaktemp        int,
        unitsales       int
    ) PARTITION BY RANGE (logdate);
    ```

2.  파티션을 생성합니다. 각 파티션의 정의에는 부모의 파티셔닝 방법과 파티션 키에 대응하는 경계를 지정해야 합니다. 새 파티션의 값이 기존 파티션의 값과 겹치도록 경계를 지정하면 오류가 발생한다는 점에 유의하세요.

    이렇게 생성한 파티션은 모든 면에서 일반적인 PostgreSQL 테이블(또는 외부 테이블)입니다. 각 파티션에 테이블스페이스와 저장 매개변수를 별도로 지정할 수 있습니다.

    이 예제에서는 한 번에 한 달치 데이터를 삭제한다는 요구 사항에 맞게 각 파티션에 한 달치 데이터가 들어가야 합니다. 따라서 명령은 다음과 같을 수 있습니다.

    ```sql
    CREATE TABLE measurement_y2006m02 PARTITION OF measurement
        FOR VALUES FROM ('2006-02-01') TO ('2006-03-01');

    CREATE TABLE measurement_y2006m03 PARTITION OF measurement
        FOR VALUES FROM ('2006-03-01') TO ('2006-04-01');

    ...
    CREATE TABLE measurement_y2007m11 PARTITION OF measurement
        FOR VALUES FROM ('2007-11-01') TO ('2007-12-01');

    CREATE TABLE measurement_y2007m12 PARTITION OF measurement
        FOR VALUES FROM ('2007-12-01') TO ('2008-01-01')
        TABLESPACE fasttablespace;

    CREATE TABLE measurement_y2008m01 PARTITION OF measurement
        FOR VALUES FROM ('2008-01-01') TO ('2008-02-01')
        WITH (parallel_workers = 4)
        TABLESPACE fasttablespace;
    ```

    (범위의 상한은 포함되지 않는 경계로 취급되므로 인접한 파티션이 경계 값을 공유할 수 있다는 점을 떠올려 보세요.)

    하위 파티셔닝을 구현하려면 개별 파티션을 생성하는 명령에 다시 `PARTITION BY` 절을 지정합니다. 예를 들면 다음과 같습니다.

    ```sql
    CREATE TABLE measurement_y2006m02 PARTITION OF measurement
        FOR VALUES FROM ('2006-02-01') TO ('2006-03-01')
        PARTITION BY RANGE (peaktemp);
    ```

    `measurement_y2006m02`의 파티션을 생성한 뒤에는, `measurement`에 삽입되어 `measurement_y2006m02`에 매핑되는 데이터(또는 파티션 제약 조건을 충족하는 한 허용되는, `measurement_y2006m02`에 직접 삽입되는 데이터)가 `peaktemp` 열에 따라 그 파티션 가운데 하나로 다시 보내집니다. 지정한 파티션 키는 부모의 파티션 키와 겹칠 수 있지만, 하위 파티션의 경계를 지정할 때는 받아들이는 데이터의 집합이 파티션 자체의 경계가 허용하는 것의 부분 집합이 되도록 주의해야 합니다. 시스템은 실제로 그런지 검사하지 않습니다.

    기존 파티션 가운데 어느 것에도 매핑되지 않는 데이터를 부모 테이블에 삽입하면 오류가 발생합니다. 적절한 파티션을 수동으로 추가해야 합니다.

    파티션의 경계 조건을 기술하는 테이블 제약 조건을 수동으로 생성할 필요는 없습니다. 그런 제약 조건은 자동으로 생성됩니다.

3.  파티션된 테이블에 키 열에 대한 인덱스와 그 밖에 원하는 인덱스를 생성합니다. (키 인덱스가 반드시 필요한 것은 아니지만 대부분의 상황에서 도움이 됩니다.) 그러면 각 파티션에 일치하는 인덱스가 자동으로 생성되며, 나중에 생성하거나 연결하는 파티션에도 그런 인덱스가 생깁니다. 파티션된 테이블에 선언된 인덱스나 고유 제약 조건은 파티션된 테이블과 같은 방식으로 "가상"입니다. 실제 데이터는 개별 파티션 테이블의 자식 인덱스에 있습니다.

    ```sql
    CREATE INDEX ON measurement (logdate);
    ```

4.  `postgresql.conf`에서 [enable_partition_pruning](runtime-config-query.md#GUC-ENABLE-PARTITION-PRUNING) 구성 매개변수가 비활성화되어 있지 않은지 확인합니다. 비활성화되어 있으면 쿼리가 원하는 대로 최적화되지 않습니다.

위의 예제에서는 매월 새 파티션을 생성하게 되므로, 필요한 DDL을 자동으로 생성하는 스크립트를 작성하는 것이 현명할 수 있습니다.

### 5.13.2.2. 파티션 유지 관리 {#DDL-PARTITIONING-DECLARATIVE-MAINTENANCE}

보통 테이블을 처음 정의할 때 만든 파티션의 집합을 그대로 유지하려는 것은 아닙니다. 오래된 데이터가 들어 있는 파티션을 제거하고 새 데이터를 위한 새 파티션을 주기적으로 추가하는 것이 일반적입니다. 파티셔닝의 가장 중요한 장점 가운데 하나는 바로, 대량의 데이터를 물리적으로 옮기는 대신 파티션 구조를 조작하여 이 번거로운 작업을 거의 즉시 실행할 수 있다는 것입니다.

오래된 데이터를 제거하는 가장 간단한 방법은 더 이상 필요하지 않은 파티션을 삭제하는 것입니다.

```sql
DROP TABLE measurement_y2006m02;
```

모든 레코드를 개별적으로 삭제하지 않아도 되므로 수백만 개의 레코드를 매우 빠르게 삭제할 수 있습니다. 하지만 위의 명령은 부모 테이블에 `ACCESS EXCLUSIVE` 잠금을 획득해야 한다는 점에 유의하세요.

더 나은 경우가 많은 또 다른 방법은 파티션된 테이블에서 파티션을 제거하되 독립된 테이블로서 계속 접근할 수 있게 하는 것입니다. 여기에는 두 가지 형태가 있습니다.

```sql
ALTER TABLE measurement DETACH PARTITION measurement_y2006m02;
ALTER TABLE measurement DETACH PARTITION measurement_y2006m02 CONCURRENTLY;
```

이렇게 하면 데이터를 삭제하기 전에 추가 작업을 수행할 수 있습니다. 예를 들어 `COPY`, pg_dump 또는 비슷한 도구를 사용하여 데이터를 백업하기에 좋은 시점입니다. 데이터를 더 작은 형식으로 집계하거나, 다른 데이터 조작을 수행하거나, 보고서를 실행하기에도 좋은 시점일 수 있습니다. 첫 번째 형태의 명령에는 부모 테이블에 대한 `ACCESS EXCLUSIVE` 잠금이 필요합니다. 두 번째 형태처럼 `CONCURRENTLY` 한정어를 추가하면 분리 작업에 부모 테이블에 대한 `SHARE UPDATE EXCLUSIVE` 잠금만 필요합니다. 하지만 제한에 관한 자세한 내용은 [`ALTER TABLE ... DETACH PARTITION`](sql-altertable.md#SQL-ALTERTABLE-DETACH-PARTITION)을 참고하세요.

마찬가지로 새 데이터를 처리하기 위해 새 파티션을 추가할 수 있습니다. 위에서 원래 파티션을 생성한 것과 똑같이 파티션된 테이블에 빈 파티션을 생성할 수 있습니다.

```sql
CREATE TABLE measurement_y2008m02 PARTITION OF measurement
    FOR VALUES FROM ('2008-02-01') TO ('2008-03-01')
    TABLESPACE fasttablespace;
```

새 파티션을 생성하는 대신, 파티션 구조와 별개로 새 테이블을 생성하고 나중에 파티션으로 연결하는 것이 더 편리한 경우도 있습니다. 이렇게 하면 새 데이터가 파티션된 테이블에 나타나기 전에 적재하고, 검사하고, 변환할 수 있습니다. 더욱이 `ATTACH PARTITION` 작업에는 `CREATE TABLE ... PARTITION OF`에 필요한 `ACCESS EXCLUSIVE` 잠금이 아니라 파티션된 테이블에 대한 `SHARE UPDATE EXCLUSIVE` 잠금만 필요하므로, 파티션된 테이블의 동시 작업에 더 유리합니다. 추가 세부 사항은 [`ALTER TABLE ... ATTACH PARTITION`](sql-altertable.md#SQL-ALTERTABLE-ATTACH-PARTITION)을 참고하세요. 부모 테이블의 정의를 지루하게 반복하지 않으려면 [`CREATE TABLE ... LIKE`](sql-createtable.md#SQL-CREATETABLE-PARMS-LIKE) 옵션이 도움이 될 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE TABLE measurement_y2008m02
  (LIKE measurement INCLUDING DEFAULTS INCLUDING CONSTRAINTS)
  TABLESPACE fasttablespace;

ALTER TABLE measurement_y2008m02 ADD CONSTRAINT y2008m02
   CHECK ( logdate >= DATE '2008-02-01' AND logdate < DATE '2008-03-01' );

\copy measurement_y2008m02 from 'measurement_y2008m02'
-- possibly some other data preparation work

ALTER TABLE measurement ATTACH PARTITION measurement_y2008m02
    FOR VALUES FROM ('2008-02-01') TO ('2008-03-01' );
```

`ATTACH PARTITION` 명령을 실행하면, 해당 파티션에 `ACCESS EXCLUSIVE` 잠금을 보유한 채로 파티션 제약 조건을 검증하기 위해 테이블을 스캔한다는 점에 유의하세요. 위에 나온 것처럼, 연결하기 전에 예상되는 파티션 제약 조건과 일치하는 `CHECK` 제약 조건을 테이블에 생성하여 이 스캔을 피하는 것이 좋습니다. `ATTACH PARTITION`이 완료되면 이제 중복되는 `CHECK` 제약 조건을 삭제하는 것이 좋습니다. 연결하는 테이블 자체가 파티션된 테이블이라면, 적절한 `CHECK` 제약 조건을 만나거나 리프 파티션에 도달할 때까지 각 하위 파티션을 재귀적으로 잠그고 스캔합니다.

마찬가지로 파티션된 테이블에 `DEFAULT` 파티션이 있다면, 연결할 파티션의 제약 조건을 배제하는 `CHECK` 제약 조건을 생성하는 것이 좋습니다. 그러지 않으면 `DEFAULT` 파티션을 스캔하여 연결하는 파티션에 있어야 할 레코드가 들어 있지 않은지 확인합니다. 이 작업은 `DEFAULT` 파티션에 `ACCESS EXCLUSIVE` 잠금을 보유한 채로 수행됩니다. `DEFAULT` 파티션 자체가 파티션된 테이블이라면, 위에서 언급한 것처럼 연결하는 테이블과 같은 방식으로 각 파티션을 재귀적으로 검사합니다.

앞에서 언급했듯이 파티션된 테이블에 인덱스를 생성하여 전체 계층에 자동으로 적용되게 할 수 있습니다. 기존의 모든 파티션뿐만 아니라 향후의 파티션에도 인덱스가 생기므로 매우 편리할 수 있습니다. 하지만 파티션된 테이블에 새 인덱스를 생성할 때의 한 가지 제한은 `CONCURRENTLY` 한정어를 사용할 수 없다는 것이며, 이로 인해 잠금 시간이 길어질 수 있습니다. 이를 피하려면 파티션된 테이블에 `CREATE INDEX ON ONLY`를 사용할 수 있습니다. 이 명령은 새 인덱스를 유효하지 않은 것으로 표시하여 생성하므로 기존 파티션에 자동으로 적용되지 않습니다. 대신 `CONCURRENTLY`를 사용하여 각 파티션에 개별적으로 인덱스를 생성한 다음, `ALTER INDEX ... ATTACH PARTITION`을 사용하여 부모의 파티션된 인덱스에 *연결*할 수 있습니다. 모든 파티션의 인덱스가 부모 인덱스에 연결되면 부모 인덱스는 자동으로 유효한 것으로 표시됩니다. 예를 들면 다음과 같습니다.

```sql
CREATE INDEX measurement_usls_idx ON ONLY measurement (unitsales);

CREATE INDEX CONCURRENTLY measurement_usls_200602_idx
    ON measurement_y2006m02 (unitsales);
ALTER INDEX measurement_usls_idx
    ATTACH PARTITION measurement_usls_200602_idx;
...
```

이 기법은 `UNIQUE`와 `PRIMARY KEY` 제약 조건에도 사용할 수 있습니다. 제약 조건을 생성할 때 인덱스가 암묵적으로 생성됩니다. 예를 들면 다음과 같습니다.

```sql
ALTER TABLE ONLY measurement ADD UNIQUE (city_id, logdate);

ALTER TABLE measurement_y2006m02 ADD UNIQUE (city_id, logdate);
ALTER INDEX measurement_city_id_logdate_key
    ATTACH PARTITION measurement_y2006m02_city_id_logdate_key;
...
```

### 5.13.2.3. 한계 {#DDL-PARTITIONING-DECLARATIVE-LIMITATIONS}

파티션된 테이블에는 다음과 같은 제한이 적용됩니다.

-   파티션된 테이블에 고유 제약 조건이나 기본 키 제약 조건을 생성하려면, 파티션 키에 표현식이나 함수 호출이 없어야 하고 제약 조건의 열에 모든 파티션 키 열이 포함되어야 합니다. 이 제한은 제약 조건을 구성하는 개별 인덱스가 자신의 파티션 안에서만 고유성을 직접 강제할 수 있기 때문에 존재합니다. 따라서 파티션 구조 자체가 서로 다른 파티션에 중복이 없음을 보장해야 합니다.

-   마찬가지로 배제 제약 조건에도 모든 파티션 키 열이 포함되어야 합니다. 또한 제약 조건은 그 열들을 (예를 들어 `&&`가 아니라) 같음으로 비교해야 합니다. 역시 이 제한은 파티션 간 제한을 강제할 수 없다는 데에서 비롯됩니다. 제약 조건에는 파티션 키의 일부가 아닌 추가 열이 포함될 수 있으며, 그 열은 원하는 어떤 연산자로든 비교할 수 있습니다.

-   `INSERT`에 대한 `BEFORE ROW` 트리거는 새 행의 최종 대상 파티션을 변경할 수 없습니다.

-   임시 릴레이션과 영구 릴레이션을 같은 파티션 트리에 섞는 것은 허용되지 않습니다. 따라서 파티션된 테이블이 영구적이면 그 파티션도 영구적이어야 하고, 파티션된 테이블이 임시인 경우도 마찬가지입니다. 임시 릴레이션을 사용할 때는 파티션 트리의 모든 구성원이 같은 세션에서 온 것이어야 합니다.

개별 파티션은 내부적으로 상속을 사용하여 파티션된 테이블에 연결됩니다. 하지만 아래에서 설명하는 것처럼 선언적으로 파티션된 테이블이나 그 파티션에서 상속의 일반적인 기능을 모두 사용할 수 있는 것은 아닙니다. 특히 파티션은 자신이 속한 파티션된 테이블 외에 다른 부모를 가질 수 없으며, 테이블이 파티션된 테이블과 일반 테이블을 모두 상속할 수도 없습니다. 즉 파티션된 테이블과 그 파티션은 일반 테이블과 상속 계층을 공유하지 않습니다.

파티션된 테이블과 그 파티션으로 구성된 파티션 계층은 여전히 상속 계층이므로, [5.12절](ddl-inherit.md)에서 설명한 대로 `tableoid`와 상속의 모든 일반 규칙이 적용됩니다. 단, 몇 가지 예외가 있습니다.

-   파티션은 부모에 없는 열을 가질 수 없습니다. `CREATE TABLE`로 파티션을 생성할 때 열을 지정할 수 없으며, 나중에 `ALTER TABLE`을 사용하여 파티션에 열을 추가할 수도 없습니다. 테이블은 열이 부모와 정확히 일치하는 경우에만 `ALTER TABLE ... ATTACH PARTITION`으로 파티션으로 추가할 수 있습니다.

-   파티션된 테이블의 `CHECK`와 `NOT NULL` 제약 조건은 모두 항상 모든 파티션에 상속됩니다. 이런 유형의 `NO INHERIT` 제약 조건을 생성하는 것은 허용되지 않습니다. 같은 제약 조건이 부모 테이블에 있으면 이런 유형의 제약 조건을 삭제할 수 없습니다.

-   `ONLY`를 사용하여 파티션된 테이블에만 제약 조건을 추가하거나 삭제하는 것은 파티션이 없는 한 지원됩니다. 파티션이 존재하면 `UNIQUE`와 `PRIMARY KEY`를 제외한 모든 제약 조건에 대해 `ONLY`를 사용할 때 오류가 발생합니다. 대신 파티션 자체의 제약 조건을 추가하거나 (부모 테이블에 없는 경우) 삭제할 수 있습니다.

-   파티션된 테이블 자체에는 데이터가 없으므로, 파티션된 테이블에 `TRUNCATE ONLY`를 사용하려고 하면 항상 오류가 반환됩니다.

## 5.13.3. 상속을 사용한 파티셔닝 {#DDL-PARTITIONING-USING-INHERITANCE}

내장된 선언적 파티셔닝은 대부분의 일반적인 사용 사례에 적합하지만, 더 유연한 방식이 유용한 상황도 있습니다. 테이블 상속을 사용하여 파티셔닝을 구현할 수 있으며, 이 방식은 선언적 파티셔닝이 지원하지 않는 다음과 같은 여러 기능을 허용합니다.

-   선언적 파티셔닝에서는 파티션이 파티션된 테이블과 정확히 같은 열 집합을 가져야 하지만, 테이블 상속에서는 자식 테이블이 부모에 없는 추가 열을 가질 수 있습니다.

-   테이블 상속은 다중 상속을 허용합니다.

-   선언적 파티셔닝은 범위, 목록, 해시 파티셔닝만 지원하지만, 테이블 상속에서는 사용자가 선택한 방식으로 데이터를 나눌 수 있습니다. (하지만 제약 조건 배제가 자식 테이블을 효과적으로 제거할 수 없으면 쿼리 성능이 나쁠 수 있다는 점에 유의하세요.)

### 5.13.3.1. 예제 {#DDL-PARTITIONING-INHERITANCE-EXAMPLE}

이 예제는 위의 선언적 파티셔닝 예제와 동등한 파티셔닝 구조를 만듭니다. 다음 단계를 따르세요.

1.  모든 "자식" 테이블이 상속할 "루트" 테이블을 생성합니다. 이 테이블에는 데이터가 들어가지 않습니다. 모든 자식 테이블에 똑같이 적용하려는 것이 아니라면 이 테이블에 체크 제약 조건을 정의하지 마세요. 인덱스나 고유 제약 조건을 정의하는 것도 의미가 없습니다. 이 예제에서 루트 테이블은 원래 정의한 대로의 `measurement` 테이블입니다.

    ```sql
    CREATE TABLE measurement (
        city_id         int not null,
        logdate         date not null,
        peaktemp        int,
        unitsales       int
    );
    ```

2.  각각 루트 테이블을 상속하는 여러 "자식" 테이블을 생성합니다. 보통 이 테이블들은 루트에서 상속한 열 집합에 열을 추가하지 않습니다. 선언적 파티셔닝과 마찬가지로 이 테이블들은 모든 면에서 일반적인 PostgreSQL 테이블(또는 외부 테이블)입니다.

    ```sql
    CREATE TABLE measurement_y2006m02 () INHERITS (measurement);
    CREATE TABLE measurement_y2006m03 () INHERITS (measurement);
    ...
    CREATE TABLE measurement_y2007m11 () INHERITS (measurement);
    CREATE TABLE measurement_y2007m12 () INHERITS (measurement);
    CREATE TABLE measurement_y2008m01 () INHERITS (measurement);
    ```

3.  자식 테이블에 서로 겹치지 않는 테이블 제약 조건을 추가하여 각각에 허용되는 키 값을 정의합니다.

    전형적인 예는 다음과 같습니다.

    ```text
    CHECK ( x = 1 )
    CHECK ( county IN ( 'Oxfordshire', 'Buckinghamshire', 'Warwickshire' ))
    CHECK ( outletID >= 100 AND outletID < 200 )
    ```

    제약 조건이 서로 다른 자식 테이블에 허용되는 키 값이 겹치지 않도록 보장하는지 확인하세요. 흔한 실수는 다음과 같이 범위 제약 조건을 설정하는 것입니다.

    ```text
    CHECK ( outletID BETWEEN 100 AND 200 )
    CHECK ( outletID BETWEEN 200 AND 300 )
    ```

    키 값 200이 어느 자식 테이블에 속하는지 분명하지 않으므로 이것은 잘못되었습니다. 대신 범위를 다음과 같은 스타일로 정의해야 합니다.

    ```sql
    CREATE TABLE measurement_y2006m02 (
        CHECK ( logdate >= DATE '2006-02-01' AND logdate < DATE '2006-03-01' )
    ) INHERITS (measurement);

    CREATE TABLE measurement_y2006m03 (
        CHECK ( logdate >= DATE '2006-03-01' AND logdate < DATE '2006-04-01' )
    ) INHERITS (measurement);

    ...
    CREATE TABLE measurement_y2007m11 (
        CHECK ( logdate >= DATE '2007-11-01' AND logdate < DATE '2007-12-01' )
    ) INHERITS (measurement);

    CREATE TABLE measurement_y2007m12 (
        CHECK ( logdate >= DATE '2007-12-01' AND logdate < DATE '2008-01-01' )
    ) INHERITS (measurement);

    CREATE TABLE measurement_y2008m01 (
        CHECK ( logdate >= DATE '2008-01-01' AND logdate < DATE '2008-02-01' )
    ) INHERITS (measurement);
    ```

4.  각 자식 테이블에 키 열에 대한 인덱스와 그 밖에 원하는 인덱스를 생성합니다.

    ```sql
    CREATE INDEX measurement_y2006m02_logdate ON measurement_y2006m02 (logdate);
    CREATE INDEX measurement_y2006m03_logdate ON measurement_y2006m03 (logdate);
    CREATE INDEX measurement_y2007m11_logdate ON measurement_y2007m11 (logdate);
    CREATE INDEX measurement_y2007m12_logdate ON measurement_y2007m12 (logdate);
    CREATE INDEX measurement_y2008m01_logdate ON measurement_y2008m01 (logdate);
    ```

5.  애플리케이션에서 `INSERT INTO measurement ...`를 실행하면 데이터가 적절한 자식 테이블로 보내지게 하려고 합니다. 루트 테이블에 적절한 트리거 함수를 붙여서 이렇게 만들 수 있습니다. 데이터가 최신 자식에만 추가된다면 매우 간단한 트리거 함수를 사용할 수 있습니다.

    ```sql
    CREATE OR REPLACE FUNCTION measurement_insert_trigger()
    RETURNS TRIGGER AS $$
    BEGIN
        INSERT INTO measurement_y2008m01 VALUES (NEW.*);
        RETURN NULL;
    END;
    $$
    LANGUAGE plpgsql;
    ```

    함수를 생성한 뒤, 트리거 함수를 호출하는 트리거를 생성합니다.

    ```sql
    CREATE TRIGGER insert_measurement_trigger
        BEFORE INSERT ON measurement
        FOR EACH ROW EXECUTE FUNCTION measurement_insert_trigger();
    ```

    항상 현재 자식 테이블에 삽입되도록 매월 트리거 함수를 다시 정의해야 합니다. 하지만 트리거 정의는 갱신할 필요가 없습니다.

    데이터를 삽입할 때 행을 추가할 자식 테이블을 서버가 자동으로 찾게 하고 싶을 수 있습니다. 더 복잡한 트리거 함수로 이렇게 할 수 있습니다. 예를 들면 다음과 같습니다.

    ```sql
    CREATE OR REPLACE FUNCTION measurement_insert_trigger()
    RETURNS TRIGGER AS $$
    BEGIN
        IF ( NEW.logdate >= DATE '2006-02-01' AND
             NEW.logdate < DATE '2006-03-01' ) THEN
            INSERT INTO measurement_y2006m02 VALUES (NEW.*);
        ELSIF ( NEW.logdate >= DATE '2006-03-01' AND
                NEW.logdate < DATE '2006-04-01' ) THEN
            INSERT INTO measurement_y2006m03 VALUES (NEW.*);
        ...
        ELSIF ( NEW.logdate >= DATE '2008-01-01' AND
                NEW.logdate < DATE '2008-02-01' ) THEN
            INSERT INTO measurement_y2008m01 VALUES (NEW.*);
        ELSE
            RAISE EXCEPTION 'Date out of range.  Fix the measurement_insert_trigger() function!';
        END IF;
        RETURN NULL;
    END;
    $$
    LANGUAGE plpgsql;
    ```

    트리거 정의는 앞과 같습니다. 각 `IF` 검사가 해당 자식 테이블의 `CHECK` 제약 조건과 정확히 일치해야 한다는 점에 유의하세요.

    이 함수는 단일 월의 경우보다 복잡하지만, 필요하기 전에 미리 분기를 추가할 수 있으므로 그만큼 자주 갱신하지 않아도 됩니다.

    !!! note "Note"

        실제로는 대부분의 삽입이 가장 최신 자식에 들어간다면 그 자식을 먼저 검사하는 것이 가장 좋을 수 있습니다. 단순하게 하기 위해 트리거의 검사를 이 예제의 다른 부분과 같은 순서로 나타냈습니다.

    삽입을 적절한 자식 테이블로 보내는 다른 방법은 루트 테이블에 트리거 대신 규칙을 설정하는 것입니다. 예를 들면 다음과 같습니다.

    ```sql
    CREATE RULE measurement_insert_y2006m02 AS
    ON INSERT TO measurement WHERE
        ( logdate >= DATE '2006-02-01' AND logdate < DATE '2006-03-01' )
    DO INSTEAD
        INSERT INTO measurement_y2006m02 VALUES (NEW.*);
    ...
    CREATE RULE measurement_insert_y2008m01 AS
    ON INSERT TO measurement WHERE
        ( logdate >= DATE '2008-01-01' AND logdate < DATE '2008-02-01' )
    DO INSTEAD
        INSERT INTO measurement_y2008m01 VALUES (NEW.*);
    ```

    규칙은 트리거보다 오버헤드가 훨씬 크지만, 오버헤드가 행마다가 아니라 쿼리마다 한 번 발생하므로 대량 삽입 상황에서는 이 방법이 유리할 수 있습니다. 하지만 대부분의 경우 트리거 방법의 성능이 더 좋습니다.

    `COPY`는 규칙을 무시한다는 점을 알아 두세요. `COPY`를 사용하여 데이터를 삽입하려면 루트에 직접 복사하지 않고 올바른 자식 테이블에 복사해야 합니다. `COPY`는 트리거를 실행하므로 트리거 방식을 사용하면 평소처럼 사용할 수 있습니다.

    규칙 방식의 또 다른 단점은 규칙 집합이 삽입하는 날짜를 포함하지 않을 때 오류를 강제로 발생시킬 간단한 방법이 없다는 것입니다. 대신 데이터가 조용히 루트 테이블로 들어갑니다.

6.  `postgresql.conf`에서 [constraint_exclusion](runtime-config-query.md#GUC-CONSTRAINT-EXCLUSION) 구성 매개변수가 비활성화되어 있지 않은지 확인합니다. 그러지 않으면 자식 테이블에 불필요하게 접근할 수 있습니다.

보는 바와 같이 복잡한 테이블 계층에는 상당한 양의 DDL이 필요할 수 있습니다. 위의 예제에서는 매월 새 자식 테이블을 생성하게 되므로, 필요한 DDL을 자동으로 생성하는 스크립트를 작성하는 것이 현명할 수 있습니다.

### 5.13.3.2. 상속 파티셔닝의 유지 관리 {#DDL-PARTITIONING-INHERITANCE-MAINTENANCE}

오래된 데이터를 빠르게 제거하려면 더 이상 필요하지 않은 자식 테이블을 삭제하기만 하면 됩니다.

```sql
DROP TABLE measurement_y2006m02;
```

상속 계층 테이블에서 자식 테이블을 제거하되 독립된 테이블로서 계속 접근할 수 있게 하려면 다음과 같이 합니다.

```sql
ALTER TABLE measurement_y2006m02 NO INHERIT measurement;
```

새 데이터를 처리하기 위해 새 자식 테이블을 추가하려면, 위에서 원래 자식을 생성한 것과 똑같이 빈 자식 테이블을 생성합니다.

```sql
CREATE TABLE measurement_y2008m02 (
    CHECK ( logdate >= DATE '2008-02-01' AND logdate < DATE '2008-03-01' )
) INHERITS (measurement);
```

또는 새 자식 테이블을 테이블 계층에 추가하기 전에 생성하고 채우고 싶을 수 있습니다. 이렇게 하면 부모 테이블에 대한 쿼리에 보이기 전에 데이터를 적재하고, 검사하고, 변환할 수 있습니다.

```sql
CREATE TABLE measurement_y2008m02
  (LIKE measurement INCLUDING DEFAULTS INCLUDING CONSTRAINTS);
ALTER TABLE measurement_y2008m02 ADD CONSTRAINT y2008m02
   CHECK ( logdate >= DATE '2008-02-01' AND logdate < DATE '2008-03-01' );
\copy measurement_y2008m02 from 'measurement_y2008m02'
-- possibly some other data preparation work
ALTER TABLE measurement_y2008m02 INHERIT measurement;
```

### 5.13.3.3. 주의 사항 {#DDL-PARTITIONING-INHERITANCE-CAVEATS}

상속을 사용하여 구현한 파티셔닝에는 다음 주의 사항이 적용됩니다.

-   모든 `CHECK` 제약 조건이 상호 배타적인지 자동으로 확인하는 방법은 없습니다. 각각을 손으로 작성하는 것보다 자식 테이블을 생성하고 관련 객체를 생성하거나 수정하는 코드를 만드는 것이 더 안전합니다.

-   인덱스와 외래 키 제약 조건은 단일 테이블에 적용되고 상속 자식에는 적용되지 않으므로, 알아 두어야 할 [주의 사항](ddl-inherit.md#DDL-INHERIT-CAVEATS)이 있습니다.

-   여기에 나온 방식은 행의 키 열 값이 절대 변경되지 않거나, 적어도 다른 파티션으로 옮겨야 할 만큼 변경되지 않는다고 가정합니다. 그렇게 하려는 `UPDATE`는 `CHECK` 제약 조건 때문에 실패합니다. 이런 경우를 처리해야 한다면 자식 테이블에 적절한 갱신 트리거를 둘 수 있지만, 구조 관리가 훨씬 복잡해집니다.

-   수동 `VACUUM`과 `ANALYZE` 명령은 모든 상속 자식 테이블을 자동으로 처리합니다. 이것이 바람직하지 않다면 `ONLY` 키워드를 사용할 수 있습니다. 다음과 같은 명령은

    ```sql
    ANALYZE ONLY measurement;
    ```

    루트 테이블만 처리합니다.

-   `ON CONFLICT` 절이 있는 `INSERT` 문은 예상대로 작동하지 않을 가능성이 큽니다. `ON CONFLICT` 동작은 지정한 대상 릴레이션에서 고유성 위반이 발생한 경우에만 수행되며, 그 자식 릴레이션에 대해서는 수행되지 않기 때문입니다.

-   애플리케이션이 파티셔닝 방식을 명시적으로 인식하지 않는 한, 행을 원하는 자식 테이블로 라우팅하려면 트리거나 규칙이 필요합니다. 트리거는 작성하기 복잡할 수 있으며, 선언적 파티셔닝이 내부적으로 수행하는 튜플 라우팅보다 훨씬 느립니다.

## 5.13.4. 파티션 프루닝 {#DDL-PARTITION-PRUNING}

*파티션 프루닝*(partition pruning)은 선언적으로 파티션된 테이블의 성능을 향상시키는 쿼리 최적화 기법입니다. 예를 들면 다음과 같습니다.

```sql
SET enable_partition_pruning = on;                 -- the default
SELECT count(*) FROM measurement WHERE logdate >= DATE '2008-01-01';
```

파티션 프루닝이 없으면 위의 쿼리는 `measurement` 테이블의 각 파티션을 스캔합니다. 파티션 프루닝을 활성화하면 플래너가 각 파티션의 정의를 검사하여, 쿼리의 `WHERE` 절을 충족하는 행이 들어 있을 수 없으므로 파티션을 스캔할 필요가 없다는 것을 증명합니다. 플래너가 이를 증명할 수 있으면 쿼리 플랜에서 파티션을 제외(*프루닝*)합니다.

EXPLAIN 명령과 [enable_partition_pruning](runtime-config-query.md#GUC-ENABLE-PARTITION-PRUNING) 구성 매개변수를 사용하면 파티션이 프루닝된 플랜과 그렇지 않은 플랜의 차이를 볼 수 있습니다. 이런 유형의 테이블 구성에 대한 전형적인 최적화되지 않은 플랜은 다음과 같습니다.

```text
SET enable_partition_pruning = off;
EXPLAIN SELECT count(*) FROM measurement WHERE logdate >= DATE '2008-01-01';
                                    QUERY PLAN
-------------------------------------------------------------------​----------------
 Aggregate  (cost=188.76..188.77 rows=1 width=8)
   ->  Append  (cost=0.00..181.05 rows=3085 width=0)
         ->  Seq Scan on measurement_y2006m02  (cost=0.00..33.12 rows=617 width=0)
               Filter: (logdate >= '2008-01-01'::date)
         ->  Seq Scan on measurement_y2006m03  (cost=0.00..33.12 rows=617 width=0)
               Filter: (logdate >= '2008-01-01'::date)
...
         ->  Seq Scan on measurement_y2007m11  (cost=0.00..33.12 rows=617 width=0)
               Filter: (logdate >= '2008-01-01'::date)
         ->  Seq Scan on measurement_y2007m12  (cost=0.00..33.12 rows=617 width=0)
               Filter: (logdate >= '2008-01-01'::date)
         ->  Seq Scan on measurement_y2008m01  (cost=0.00..33.12 rows=617 width=0)
               Filter: (logdate >= '2008-01-01'::date)
```

파티션의 일부 또는 전부가 전체 테이블 순차 스캔 대신 인덱스 스캔을 사용할 수도 있지만, 여기에서 요점은 이 쿼리에 답하기 위해 오래된 파티션을 스캔할 필요가 전혀 없다는 것입니다. 파티션 프루닝을 활성화하면 같은 답을 내는 훨씬 비용이 적은 플랜을 얻습니다.

```text
SET enable_partition_pruning = on;
EXPLAIN SELECT count(*) FROM measurement WHERE logdate >= DATE '2008-01-01';
                                    QUERY PLAN
-------------------------------------------------------------------​----------------
 Aggregate  (cost=37.75..37.76 rows=1 width=8)
   ->  Seq Scan on measurement_y2008m01  (cost=0.00..33.12 rows=617 width=0)
         Filter: (logdate >= '2008-01-01'::date)
```

파티션 프루닝은 인덱스의 존재 여부가 아니라 파티션 키가 암묵적으로 정의하는 제약 조건에 의해서만 이루어진다는 점에 유의하세요. 따라서 키 열에 인덱스를 정의할 필요가 없습니다. 주어진 파티션에 인덱스를 생성해야 하는지는, 파티션을 스캔하는 쿼리가 일반적으로 파티션의 많은 부분을 스캔할지 작은 부분만 스캔할지에 달려 있습니다. 후자의 경우에는 인덱스가 도움이 되지만 전자의 경우에는 그렇지 않습니다.

파티션 프루닝은 주어진 쿼리의 플랜을 세우는 동안뿐만 아니라 실행하는 동안에도 수행될 수 있습니다. 예를 들어 `PREPARE` 문에 정의된 매개변수, 서브쿼리에서 얻은 값, 중첩 루프 조인의 안쪽에서 매개변수화된 값을 사용하는 경우처럼, 쿼리 플랜을 세울 때 값을 알 수 없는 표현식이 절에 있을 때 더 많은 파티션을 프루닝할 수 있으므로 유용합니다. 실행 중의 파티션 프루닝은 다음 시점 가운데 어느 때든 수행될 수 있습니다.

-   쿼리 플랜을 초기화하는 동안. 실행의 초기화 단계에서 알려진 매개변수 값에 대해 파티션 프루닝을 수행할 수 있습니다. 이 단계에서 프루닝된 파티션은 쿼리의 `EXPLAIN`이나 `EXPLAIN ANALYZE`에 나타나지 않습니다. 이 단계에서 제거된 파티션의 수는 `EXPLAIN` 출력의 "Subplans Removed" 속성을 보면 알 수 있습니다. 이 단계에서 수행된 파티션 프루닝으로 제거된 파티션도 실행을 시작할 때 여전히 잠긴다는 점에 유의해야 합니다.

-   쿼리 플랜을 실제로 실행하는 동안. 실제 쿼리를 실행하는 동안에만 알 수 있는 값을 사용하여 파티션을 제거하기 위해 여기에서도 파티션 프루닝을 수행할 수 있습니다. 여기에는 서브쿼리의 값과, 매개변수화된 중첩 루프 조인의 매개변수 같은 실행 시점 매개변수의 값이 포함됩니다. 이러한 매개변수의 값은 쿼리를 실행하는 동안 여러 번 바뀔 수 있으므로, 파티션 프루닝에 사용되는 실행 매개변수 가운데 하나가 바뀔 때마다 파티션 프루닝이 수행됩니다. 이 단계에서 파티션이 프루닝되었는지 알아보려면 `EXPLAIN ANALYZE` 출력의 `loops` 속성을 주의 깊게 살펴봐야 합니다. 서로 다른 파티션에 해당하는 하위 플랜은 실행 중에 각각 몇 번 프루닝되었는지에 따라 이 값이 다를 수 있습니다. 매번 프루닝되었다면 일부는 `(never executed)`로 표시될 수 있습니다.

파티션 프루닝은 [enable_partition_pruning](runtime-config-query.md#GUC-ENABLE-PARTITION-PRUNING) 설정을 사용하여 비활성화할 수 있습니다.

## 5.13.5. 파티셔닝과 제약 조건 배제 {#DDL-PARTITIONING-CONSTRAINT-EXCLUSION}

*제약 조건 배제*(constraint exclusion)는 파티션 프루닝과 비슷한 쿼리 최적화 기법입니다. 주로 오래된 상속 방법을 사용하여 구현한 파티셔닝에 사용하지만, 선언적 파티셔닝을 포함한 다른 용도로도 사용할 수 있습니다.

제약 조건 배제는 파티션 프루닝과 매우 비슷한 방식으로 작동합니다. 다만 제약 조건 배제는 각 테이블의 `CHECK` 제약 조건을 사용하고(이름도 여기에서 왔습니다), 파티션 프루닝은 선언적 파티셔닝의 경우에만 존재하는 테이블의 파티션 경계를 사용합니다. 또 다른 차이는 제약 조건 배제가 플랜을 세울 때만 적용된다는 것입니다. 실행 시점에 파티션을 제거하려고 시도하지 않습니다.

제약 조건 배제가 `CHECK` 제약 조건을 사용한다는 사실은 파티션 프루닝에 비해 느린 원인이지만, 때로는 장점으로 활용할 수 있습니다. 선언적으로 파티션된 테이블에도 내부 파티션 경계 외에 제약 조건을 정의할 수 있으므로, 제약 조건 배제가 쿼리 플랜에서 추가 파티션을 생략할 수 있기 때문입니다.

[constraint_exclusion](runtime-config-query.md#GUC-CONSTRAINT-EXCLUSION)의 기본(이자 권장) 설정은 `on`도 `off`도 아닌 `partition`이라는 중간 설정이며, 상속으로 파티션된 테이블을 다룰 가능성이 높은 쿼리에만 이 기법을 적용합니다. `on` 설정은 플래너가 이점을 얻을 가능성이 낮은 간단한 쿼리를 포함하여 모든 쿼리에서 `CHECK` 제약 조건을 검사하게 합니다.

제약 조건 배제에는 다음 주의 사항이 적용됩니다.

-   쿼리를 실행하는 동안에도 적용할 수 있는 파티션 프루닝과 달리, 제약 조건 배제는 쿼리 플랜을 세우는 동안에만 적용됩니다.

-   제약 조건 배제는 쿼리의 `WHERE` 절에 상수(또는 외부에서 제공된 매개변수)가 있을 때만 작동합니다. 예를 들어 `CURRENT_TIMESTAMP`처럼 불변이 아닌 함수와의 비교는 최적화할 수 없습니다. 플래너가 런타임에 함수의 값이 어느 자식 테이블에 속할지 알 수 없기 때문입니다.

-   파티셔닝 제약 조건을 단순하게 유지하세요. 그러지 않으면 플래너가 자식 테이블을 방문할 필요가 없다는 것을 증명하지 못할 수 있습니다. 앞의 예제에서 보인 것처럼 목록 파티셔닝에는 단순한 같음 조건을, 범위 파티셔닝에는 단순한 범위 검사를 사용하세요. 좋은 경험 법칙은 파티셔닝 제약 조건에 B-tree로 인덱싱할 수 있는 연산자를 사용하여 파티셔닝 열을 상수와 비교하는 것만 포함하는 것입니다. 파티션 키에는 B-tree로 인덱싱할 수 있는 열만 허용되기 때문입니다.

-   제약 조건 배제는 부모 테이블의 모든 자식에 있는 모든 제약 조건을 검사하므로, 자식이 많으면 쿼리 플랜 시간이 상당히 늘어날 가능성이 큽니다. 따라서 오래된 상속 기반 파티셔닝은 자식 테이블이 약 100개 정도까지는 잘 작동하지만, 수천 개의 자식을 사용하려고 하지 마세요.

## 5.13.6. 선언적 파티셔닝 모범 사례 {#DDL-PARTITIONING-DECLARATIVE-BEST-PRACTICES}

잘못된 설계는 쿼리 플랜 수립과 실행의 성능에 부정적인 영향을 줄 수 있으므로, 테이블을 파티셔닝하는 방법은 신중하게 선택해야 합니다.

가장 중요한 설계 결정 가운데 하나는 데이터를 파티셔닝할 열을 정하는 것입니다. 파티션된 테이블에서 실행되는 쿼리의 `WHERE` 절에 가장 흔히 나타나는 열이나 열 집합으로 파티셔닝하는 것이 최선인 경우가 많습니다. 파티션 경계 제약 조건과 호환되는 `WHERE` 절을 사용하여 필요 없는 파티션을 프루닝할 수 있습니다. 하지만 `PRIMARY KEY`나 `UNIQUE` 제약 조건의 요구 사항 때문에 다른 결정을 내려야 할 수도 있습니다. 파티셔닝 전략을 계획할 때는 원하지 않는 데이터의 제거도 고려해야 할 요소입니다. 전체 파티션은 꽤 빠르게 분리할 수 있으므로, 한 번에 제거할 모든 데이터가 단일 파티션에 있도록 파티션 전략을 설계하는 것이 유리할 수 있습니다.

테이블을 나눌 목표 파티션 수를 선택하는 것도 중요한 결정입니다. 파티션이 충분하지 않으면 인덱스가 여전히 너무 크고 데이터 지역성이 나빠서 캐시 적중률이 낮아질 수 있습니다. 하지만 테이블을 너무 많은 파티션으로 나누는 것도 문제를 일으킬 수 있습니다. 파티션이 너무 많으면 아래에서 자세히 설명하는 것처럼 쿼리 플랜 시간이 길어지고, 플랜을 세우고 실행하는 동안 메모리 사용량이 늘어날 수 있습니다. 테이블을 파티셔닝하는 방법을 선택할 때는 앞으로 어떤 변화가 일어날 수 있는지도 고려해야 합니다. 예를 들어 고객마다 하나의 파티션을 두기로 했고 현재 소수의 대형 고객이 있다면, 몇 년 뒤에 소형 고객이 많아졌을 때의 영향을 생각해 보세요. 이 경우 `LIST`로 파티셔닝하면서 고객 수가 파티셔닝하기에 현실적인 수준을 넘지 않기를 바라는 것보다, `HASH`로 파티셔닝하고 적당한 수의 파티션을 선택하는 것이 나을 수 있습니다.

하위 파티셔닝은 다른 파티션보다 커질 것으로 예상되는 파티션을 더 나누는 데 유용할 수 있습니다. 또 다른 방법은 파티션 키에 여러 열을 사용하는 범위 파티셔닝을 사용하는 것입니다. 두 방법 모두 파티션 수가 지나치게 많아지기 쉬우므로 자제하는 것이 좋습니다.

쿼리 플랜을 세우고 실행하는 동안 파티셔닝의 오버헤드를 고려하는 것이 중요합니다. 일반적인 쿼리에서 쿼리 플래너가 소수의 파티션을 제외하고 모두 프루닝할 수 있다면, 쿼리 플래너는 일반적으로 최대 수천 개의 파티션이 있는 파티션 계층을 꽤 잘 처리할 수 있습니다. 플래너가 파티션 프루닝을 수행한 뒤에 더 많은 파티션이 남아 있으면 플랜 시간이 길어지고 메모리 사용량이 높아집니다. 파티션 수가 많은 것을 우려해야 하는 또 다른 이유는, 특히 많은 세션이 많은 수의 파티션에 접근하는 경우 시간이 지나면서 서버의 메모리 사용량이 크게 늘어날 수 있기 때문입니다. 각 파티션의 메타데이터를 그 파티션에 접근하는 각 세션의 로컬 메모리에 적재해야 하기 때문입니다.

데이터 웨어하우스 유형의 워크로드에서는 OLTP 유형의 워크로드보다 더 많은 수의 파티션을 사용하는 것이 합리적일 수 있습니다. 일반적으로 데이터 웨어하우스에서는 처리 시간의 대부분이 쿼리 실행에 쓰이므로 쿼리 플랜 시간은 덜 중요합니다. 두 유형의 워크로드 모두에서, 대량의 데이터를 다시 파티셔닝하는 것은 고통스러울 만큼 느릴 수 있으므로 초기에 올바른 결정을 내리는 것이 중요합니다. 예상되는 워크로드를 시뮬레이션하는 것이 파티셔닝 전략을 최적화하는 데 도움이 되는 경우가 많습니다. 파티션이 많은 것이 적은 것보다 낫다거나 그 반대라고 섣불리 가정하지 마세요.
