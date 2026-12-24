<!-- 원문: https://www.postgresql.org/docs/19/rules-triggers.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 39.7. 규칙과 트리거 비교 {#RULES-TRIGGERS}

트리거를 사용하여 할 수 있는 많은 일은 PostgreSQL 규칙 시스템을 사용하여 구현할 수도 있습니다. 규칙으로 구현할 수 없는 것 중 하나는 일부 종류의 제약 조건, 특히 외래 키입니다. 열의 값이 다른 테이블에 나타나지 않으면 명령을 `NOTHING`으로 재작성하는 조건부 규칙을 둘 수는 있습니다. 하지만 그러면 데이터가 조용히 버려지므로 좋은 생각이 아닙니다. 유효한 값인지 검사해야 하고 유효하지 않은 값인 경우 오류 메시지를 생성해야 한다면, 트리거로 해야 합니다.

이 장에서는 규칙을 사용하여 뷰를 갱신하는 데 초점을 맞췄습니다. 이 장의 모든 갱신 규칙 예는 뷰에 대한 `INSTEAD OF` 트리거를 사용하여 구현할 수도 있습니다. 특히 갱신을 수행하는 데 복잡한 논리가 필요하면, 그런 트리거를 작성하는 것이 규칙을 작성하는 것보다 쉬운 경우가 많습니다.

둘 다로 구현할 수 있는 것의 경우 어느 쪽이 가장 좋은지는 데이터베이스의 사용 방식에 따라 다릅니다. 트리거는 영향을 받는 각 행마다 한 번씩 실행됩니다. 규칙은 쿼리를 수정하거나 추가 쿼리를 생성합니다. 따라서 한 문에서 많은 행이 영향을 받는다면, 추가 명령 하나를 실행하는 규칙이 모든 행마다 호출되어 무엇을 할지 여러 번 다시 판단해야 하는 트리거보다 빠를 가능성이 높습니다. 하지만 트리거 접근 방식은 규칙 접근 방식보다 개념적으로 훨씬 단순하며, 초보자가 올바르게 만들기 더 쉽습니다.

여기에서는 한 상황에서 규칙과 트리거의 선택이 어떻게 나타나는지 보여 주는 예를 살펴봅니다. 테이블이 두 개 있습니다.

```sql
CREATE TABLE computer (
    hostname        text,    -- indexed
    manufacturer    text     -- indexed
);

CREATE TABLE software (
    software        text,    -- indexed
    hostname        text     -- indexed
);
```

두 테이블 모두 수천 개의 행이 있으며, `hostname`에 대한 인덱스는 고유합니다. 규칙이나 트리거는 삭제된 컴퓨터를 참조하는 행을 `software`에서 삭제하는 제약 조건을 구현해야 합니다. 트리거는 다음 명령을 사용합니다.

```sql
DELETE FROM software WHERE hostname = $1;
```

트리거는 `computer`에서 삭제되는 개별 행마다 호출되므로, 이 명령의 플랜을 준비하고 저장한 다음 `hostname` 값을 매개변수로 전달할 수 있습니다. 규칙은 다음과 같이 작성합니다.

```sql
CREATE RULE computer_del AS ON DELETE TO computer
    DO DELETE FROM software WHERE hostname = OLD.hostname;
```

이제 여러 유형의 삭제를 살펴봅니다. 다음과 같은 경우

```sql
DELETE FROM computer WHERE hostname = 'mypc.local.net';
```

테이블 `computer`는 인덱스로 스캔되고(빠름), 트리거가 실행하는 명령도 인덱스 스캔을 사용합니다(역시 빠름). 규칙의 추가 명령은 다음과 같습니다.

```sql
DELETE FROM software WHERE computer.hostname = 'mypc.local.net'
                       AND software.hostname = computer.hostname;
```

적절한 인덱스가 설정되어 있으므로 플래너는 다음 플랜을 만듭니다.

```text
Nestloop
  ->  Index Scan using comp_hostidx on computer
  ->  Index Scan using soft_hostidx on software
```

따라서 트리거 구현과 규칙 구현 사이에 속도 차이가 그다지 크지 않습니다.

다음 삭제에서는 `hostname`이 `old`로 시작하는 컴퓨터 2000대를 모두 제거하려고 합니다. 이를 수행하는 명령은 두 가지가 가능합니다. 하나는 다음과 같습니다.

```sql
DELETE FROM computer WHERE hostname >= 'old'
                       AND hostname <  'ole'
```

규칙이 추가하는 명령은 다음과 같습니다.

```sql
DELETE FROM software WHERE computer.hostname >= 'old' AND computer.hostname < 'ole'
                       AND software.hostname = computer.hostname;
```

플랜은 다음과 같습니다.

```text
Hash Join
  ->  Seq Scan on software
  ->  Hash
    ->  Index Scan using comp_hostidx on computer
```

가능한 다른 명령은 다음과 같습니다.

```sql
DELETE FROM computer WHERE hostname ~ '^old';
```

이 경우 규칙이 추가하는 명령의 실행 플랜은 다음과 같습니다.

```text
Nestloop
  ->  Index Scan using comp_hostidx on computer
  ->  Index Scan using soft_hostidx on software
```

이는 `AND`로 결합된 조건 표현식이 여러 개 있을 때, `computer`의 `hostname`에 대한 조건을 `software`에 대한 인덱스 스캔에도 사용할 수 있다는 것을 플래너가 알아차리지 못함을 보여 줍니다. 명령의 정규 표현식 버전에서는 그렇게 합니다. 트리거는 삭제해야 하는 오래된 컴퓨터 2000대 각각에 대해 한 번씩 호출되며, 그 결과 `computer`에 대한 인덱스 스캔 한 번과 `software`에 대한 인덱스 스캔 2000번이 수행됩니다. 규칙 구현은 인덱스를 사용하는 두 개의 명령으로 이를 수행합니다. 그리고 순차 스캔 상황에서도 규칙이 여전히 더 빠를지는 테이블 `software`의 전체 크기에 달려 있습니다. 모든 인덱스 블록이 곧 캐시에 들어가더라도, 트리거에서 SPI 관리자를 통해 명령을 2000번 실행하는 데는 어느 정도 시간이 걸립니다.

마지막으로 살펴볼 명령은 다음과 같습니다.

```sql
DELETE FROM computer WHERE manufacturer = 'bim';
```

이번에도 `computer`에서 많은 행이 삭제될 수 있습니다. 따라서 트리거는 다시 실행기를 통해 많은 명령을 실행합니다. 규칙이 생성하는 명령은 다음과 같습니다.

```sql
DELETE FROM software WHERE computer.manufacturer = 'bim'
                       AND software.hostname = computer.hostname;
```

그 명령의 플랜은 이번에도 두 인덱스 스캔에 대한 중첩 루프이며, `computer`에 대해 다른 인덱스를 사용할 뿐입니다.

```text
Nestloop
  ->  Index Scan using comp_manufidx on computer
  ->  Index Scan using soft_hostidx on software
```

이 모든 경우에서 규칙 시스템의 추가 명령은 명령에서 영향을 받는 행의 수와 거의 무관합니다.

요약하면, 규칙은 그 동작이 조건이 좋지 않은 큰 조인, 즉 플래너가 실패하는 상황으로 이어지는 경우에만 트리거보다 상당히 느립니다.
