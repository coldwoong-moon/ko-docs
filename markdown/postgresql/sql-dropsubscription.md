<!-- 원문: https://www.postgresql.org/docs/19/sql-dropsubscription.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP SUBSCRIPTION {#SQL-DROPSUBSCRIPTION}

DROP SUBSCRIPTION: 구독을 제거합니다

## 개요

```text
DROP SUBSCRIPTION [ IF EXISTS ] name [ CASCADE | RESTRICT ]
```

## 설명

`DROP SUBSCRIPTION`은 데이터베이스 클러스터에서 구독을 제거합니다.

이 명령을 실행하려면 사용자가 구독의 소유자여야 합니다.

구독이 복제 슬롯과 연관되어 있으면 `DROP SUBSCRIPTION`은 트랜잭션 블록 안에서 실행할 수 없습니다. ([`ALTER SUBSCRIPTION`](sql-altersubscription.md)을 사용하여 슬롯 설정을 해제할 수 있습니다.)

## 매개변수

`IF EXISTS`
:   구독이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   삭제할 구독의 이름입니다.

`CASCADE`
`RESTRICT`
:   구독에 대한 의존성은 없으므로 이 키워드들은 아무런 효과가 없습니다.

## 참고

원격 호스트의 복제 슬롯과 연관된 구독(정상 상태)을 삭제할 때, `DROP SUBSCRIPTION`은 작업의 일부로 원격 호스트에 연결하여 복제 슬롯(그리고 남아 있는 테이블 동기화 슬롯)을 삭제하려고 시도합니다. 이는 원격 호스트에서 구독에 할당된 자원을 해제하는 데 필요합니다. 원격 호스트에 접근할 수 없거나, 원격 복제 슬롯을 삭제할 수 없거나, 원격 복제 슬롯이 존재하지 않거나 존재한 적이 없어서 이 작업이 실패하면 `DROP SUBSCRIPTION` 명령은 실패합니다. 이 상황에서 계속 진행하려면 먼저 [`ALTER SUBSCRIPTION ... DISABLE`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-DISABLE)를 실행하여 구독을 비활성화한 다음, [`ALTER SUBSCRIPTION ... SET (slot_name = NONE)`](sql-altersubscription.md#SQL-ALTERSUBSCRIPTION-PARAMS-SET)을 실행하여 복제 슬롯과의 연관을 해제하세요. 그 후 `DROP SUBSCRIPTION`은 구독 자체의 복제 슬롯을 삭제하려고 시도하지 않습니다. 일부 테이블 동기화가 완료되지 않은 상태로 남아 있으면, 내부적으로 만들어진 테이블 동기화 슬롯을 삭제하기 위해 여전히 발행자에 연결할 수 있습니다. 발행자에 접근할 수 없으면 그 슬롯들을(그리고 메인 슬롯이 아직 존재하면 메인 슬롯도) 수동으로 삭제해야 합니다. 그러지 않으면 슬롯이 계속 WAL을 예약하여 결국 디스크가 가득 차게 될 수 있습니다. [29.2.1절](logical-replication-subscription.md#LOGICAL-REPLICATION-SUBSCRIPTION-SLOT)도 참고하세요.

구독이 복제 슬롯과 연관되어 있으면 `DROP SUBSCRIPTION`은 트랜잭션 블록 안에서 실행할 수 없습니다.

## 예제

구독을 삭제하려면 다음과 같이 합니다.

```sql
DROP SUBSCRIPTION mysub;
```

## 호환성

`DROP SUBSCRIPTION`은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE SUBSCRIPTION](sql-createsubscription.md)
-   [ALTER SUBSCRIPTION](sql-altersubscription.md)
