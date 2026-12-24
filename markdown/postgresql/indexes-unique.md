<!-- 원문: https://www.postgresql.org/docs/19/indexes-unique.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 11.6. 고유 인덱스 {#INDEXES-UNIQUE}

인덱스는 열 값의 고유성이나, 둘 이상의 열을 결합한 값의 고유성을 강제하는 데에도 사용할 수 있습니다.

```text
CREATE UNIQUE INDEX name ON table (column [, ...]) [ NULLS [ NOT ] DISTINCT ];
```

현재 B-tree 인덱스만 고유로 선언할 수 있습니다.

인덱스를 고유로 선언하면 인덱싱된 값이 같은 여러 테이블 행은 허용되지 않습니다. 기본적으로 고유 열의 null 값은 같은 것으로 간주되지 않으므로 열에 여러 null이 허용됩니다. `NULLS NOT DISTINCT` 옵션은 이를 수정하여 인덱스가 null을 같은 것으로 취급하게 합니다. 다중 열 고유 인덱스는 여러 행에서 인덱싱된 모든 열이 같은 경우만 거부합니다.

PostgreSQL은 테이블에 고유 제약 조건이나 기본 키를 정의하면 자동으로 고유 인덱스를 만듭니다. 이 인덱스는 기본 키나 고유 제약 조건을 이루는 열을 포함하며(해당하면 다중 열 인덱스), 제약 조건을 강제하는 메커니즘입니다.

!!! note "Note"

    고유 열에 수동으로 인덱스를 만들 필요가 없습니다. 그렇게 하면 자동으로 만들어진 인덱스를 중복할 뿐입니다.
