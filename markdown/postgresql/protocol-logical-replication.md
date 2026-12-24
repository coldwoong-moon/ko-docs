<!-- 원문: https://www.postgresql.org/docs/19/protocol-logical-replication.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 54.5. 논리적 스트리밍 복제 프로토콜 {#PROTOCOL-LOGICAL-REPLICATION}

이 절에서는 논리적 복제 프로토콜, 즉 `START_REPLICATION SLOT slot_name LOGICAL` 복제 명령으로 시작되는 메시지 흐름을 설명합니다.

논리적 스트리밍 복제 프로토콜은 물리적 스트리밍 복제 프로토콜의 기본 요소를 토대로 합니다.

## 54.5.1. 논리적 스트리밍 복제 매개변수 {#PROTOCOL-LOGICAL-REPLICATION-PARAMS}

`START_REPLICATION` 명령은 지정한 복제 슬롯과 연결된 논리적 디코딩 출력 플러그인에 옵션을 전달할 수 있습니다. 표준 플러그인(`pgoutput`)이 받아들이는 옵션은 [47.6.1.1절](logicaldecoding-output-plugin.md#LOGICALDECODING-PGOUTPUT-OPTIONS)을 참고하세요.

## 54.5.2. 논리적 복제 프로토콜 메시지 {#PROTOCOL-LOGICAL-MESSAGES}

개별 프로토콜 메시지는 이어지는 하위 절에서 다룹니다. 개별 메시지는 [54.9절](protocol-logicalrep-message-formats.md)에 설명되어 있습니다.

모든 최상위 프로토콜 메시지는 메시지 타입 바이트로 시작합니다. 코드에서는 문자로 표현되지만, 이것은 연관된 인코딩이 없는 부호 있는 바이트입니다.

스트리밍 복제 프로토콜이 메시지 길이를 제공하므로, 최상위 프로토콜 메시지가 헤더에 길이를 포함할 필요는 없습니다.

## 54.5.3. 논리적 복제 프로토콜 메시지 흐름 {#PROTOCOL-LOGICAL-MESSAGES-FLOW}

`START_REPLICATION` 명령과 재생 진행 상황 메시지를 제외하면, 모든 정보는 백엔드에서 프런트엔드로만 흐릅니다.

논리적 복제 프로토콜은 개별 트랜잭션을 하나씩 보냅니다. 즉 한 쌍의 Begin 메시지와 Commit 메시지 사이에 있는 모든 메시지는 같은 트랜잭션에 속합니다. 마찬가지로 한 쌍의 Begin Prepare 메시지와 Prepare 메시지 사이에 있는 모든 메시지는 같은 트랜잭션에 속합니다. 또한 진행 중인 큰 트랜잭션의 변경 사항을 한 쌍의 Stream Start 메시지와 Stream Stop 메시지 사이에 보냅니다. 그러한 트랜잭션의 마지막 스트림에는 Stream Commit 또는 Stream Abort 메시지가 들어 있습니다.

전송되는 모든 트랜잭션에는 0개 이상의 DML 메시지(Insert, Update, Delete)가 들어 있습니다. 캐스케이드 구성에서는 Origin 메시지도 들어 있을 수 있습니다. Origin 메시지는 트랜잭션이 다른 복제 노드에서 시작되었음을 나타냅니다. 논리적 복제 프로토콜의 범위에서 복제 노드는 거의 무엇이든 될 수 있으므로, 유일한 식별자는 오리진 이름입니다. 이를 필요에 따라(필요하다면) 처리하는 것은 다운스트림의 책임입니다. Origin 메시지는 항상 트랜잭션의 모든 DML 메시지보다 먼저 전송됩니다.

모든 DML 메시지에는 작업 대상이 된 발행자의 릴레이션을 식별하는 릴레이션 OID가 들어 있습니다. 주어진 릴레이션 OID에 대한 첫 DML 메시지 전에, 그 릴레이션의 스키마를 설명하는 Relation 메시지가 전송됩니다. 이후 해당 릴레이션에 대한 마지막 Relation 메시지가 전송된 뒤로 릴레이션의 정의가 변경되면 새 Relation 메시지가 전송됩니다. (이 프로토콜은 클라이언트가 필요한 만큼 많은 릴레이션에 대해 이 메타데이터를 기억할 수 있다고 가정합니다.)

Relation 메시지는 열 타입을 OID로 식별합니다. 내장 타입의 경우 클라이언트가 그 타입 OID를 로컬에서 조회할 수 있다고 가정하므로 추가 데이터가 필요하지 않습니다. 내장 타입이 아닌 타입 OID의 경우, 그 OID와 연결된 타입 이름을 제공하기 위해 Relation 메시지 전에 Type 메시지가 전송됩니다. 따라서 릴레이션 열의 타입을 구체적으로 식별해야 하는 클라이언트는 Type 메시지의 내용을 캐시해 두고, 먼저 그 캐시를 조회하여 타입 OID가 거기에 정의되어 있는지 확인해야 합니다. 정의되어 있지 않으면 타입 OID를 로컬에서 조회하세요.
