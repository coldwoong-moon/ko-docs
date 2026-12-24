<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-publication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.1. 발행물 {#LOGICAL-REPLICATION-PUBLICATION}

*발행물*은 모든 물리적 복제 주 서버에 정의할 수 있습니다. 발행물이 정의된 노드를 *발행자*라고 합니다. 발행물은 테이블이나 테이블 그룹에서 생성된 변경 사항의 집합 또는 모든 시퀀스의 현재 상태이며, 변경 집합이나 복제 집합이라고도 할 수 있습니다. 각 발행물은 하나의 데이터베이스에만 존재합니다.

발행물은 스키마와 다르며 테이블에 접근하는 방식에 영향을 주지 않습니다. 필요하면 각 테이블을 여러 발행물에 추가할 수 있습니다. 현재 발행물에는 테이블이나 시퀀스만 포함할 수 있습니다. `FOR TABLES IN SCHEMA`, `FOR ALL TABLES`, `FOR ALL SEQUENCES`를 사용하여 발행물을 생성하는 경우를 제외하면 객체를 명시적으로 추가해야 합니다. 테이블과 달리 시퀀스는 언제든지 동기화할 수 있습니다. 자세한 내용은 [29.7절](logical-replication-sequences.md)을 참고하세요. `FOR ALL TABLES`로 발행물을 생성할 때는 [`EXCEPT`](sql-createpublication.md#SQL-CREATEPUBLICATION-PARAMS-FOR-EXCEPT-TABLE) 절을 사용하여 테이블이나 테이블 집합을 발행에서 명시적으로 제외할 수 있습니다.

발행물은 특정 이벤트 유형에 따라 트리거가 실행되는 방식과 비슷하게, 만들어 내는 변경 사항을 `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`의 임의의 조합으로 제한할 수 있습니다. 기본적으로 모든 작업 유형이 복제됩니다. 이 발행 지정은 DML 작업에만 적용되며 초기 데이터 동기화 복사에는 영향을 주지 않습니다. (행 필터는 `TRUNCATE`에 효과가 없습니다. [29.4절](logical-replication-row-filter.md)을 참고하세요.)

모든 발행물에는 여러 구독자가 있을 수 있습니다.

발행물은 [`CREATE PUBLICATION`](sql-createpublication.md) 명령을 사용하여 생성하며, 나중에 해당 명령을 사용하여 변경하거나 삭제할 수 있습니다.

개별 테이블은 [`ALTER PUBLICATION`](sql-alterpublication.md)을 사용하여 동적으로 추가하고 제거할 수 있습니다. `ADD TABLE`과 `DROP TABLE` 작업은 모두 트랜잭션 방식이므로, 트랜잭션이 커밋되면 테이블은 올바른 스냅숏에서 복제를 시작하거나 중지합니다.

## 29.1.1. 복제 ID {#LOGICAL-REPLICATION-PUBLICATION-REPLICA-IDENTITY}

구독자 쪽에서 업데이트하거나 삭제할 적절한 행을 식별할 수 있도록, 발행된 테이블이 `UPDATE`와 `DELETE` 작업을 복제하려면 *복제 ID*가 구성되어 있어야 합니다.

기본적으로 기본 키가 있으면 기본 키가 복제 ID입니다. (몇 가지 추가 요구 사항을 충족하는) 다른 고유 인덱스를 복제 ID로 설정할 수도 있습니다. 테이블에 적합한 키가 없으면 복제 ID를 `FULL`로 설정할 수 있으며, 이는 전체 행이 키가 된다는 뜻입니다. 복제 ID `FULL`을 지정하면 구독자 쪽에서 행을 검색하는 데 인덱스를 사용할 수 있습니다. 후보 인덱스는 btree나 hash이고 부분 인덱스가 아니어야 하며, 가장 왼쪽 인덱스 필드는 발행된 테이블 열을 참조하는 열(표현식이 아님)이어야 합니다. 고유하지 않은 인덱스의 속성에 대한 이 제한은 기본 키에 적용되는 제한 중 일부를 따릅니다. 이런 적합한 인덱스가 없으면 구독자 쪽의 검색이 매우 비효율적일 수 있으므로, 복제 ID `FULL`은 다른 해결책이 없을 때의 대안으로만 사용해야 합니다.

발행자 쪽에 `FULL`이 아닌 복제 ID가 설정되어 있으면, 구독자 쪽에도 같은 열이나 더 적은 열로 이루어진 복제 ID가 설정되어 있어야 합니다.

복제 ID가 `NOTHING`으로 정의된 테이블, 기본 키 없이 `DEFAULT`로 정의된 테이블, 삭제된 인덱스로 `USING INDEX`가 정의된 테이블은 `UPDATE`나 `DELETE` 작업을 복제하는 발행물에 포함되면 이 작업을 지원할 수 없습니다. 이런 작업을 시도하면 발행자에서 오류가 발생합니다.

`INSERT` 작업은 복제 ID와 관계없이 진행할 수 있습니다.

복제 ID를 설정하는 방법에 대한 자세한 내용은 [`ALTER TABLE...REPLICA IDENTITY`](sql-altertable.md#SQL-ALTERTABLE-REPLICA-IDENTITY)를 참고하세요.
