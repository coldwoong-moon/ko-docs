<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-output-plugin.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.6. 논리적 디코딩 출력 플러그인 {#LOGICALDECODING-OUTPUT-PLUGIN}

PostgreSQL은 두 가지 논리적 디코딩 출력 플러그인 [pgoutput](#LOGICALDECODING-PGOUTPUT)과 [test_decoding](test-decoding.md)을 제공합니다. 사용자 정의 출력 플러그인을 개발할 수도 있습니다(자세한 내용은 [47.7절](logicaldecoding-output-plugin-writing.md) 참고).

## 47.6.1. pgoutput: 표준 논리적 디코딩 출력 플러그인 {#LOGICALDECODING-PGOUTPUT}

`pgoutput`은 PostgreSQL이 제공하는 표준 논리적 디코딩 출력 플러그인입니다. 내장 [논리 복제](logical-replication.md)에 사용됩니다.

### 47.6.1.1. 옵션 {#LOGICALDECODING-PGOUTPUT-OPTIONS}

<a id="PGOUTPUT-OPTIONS-PROTO-VERSION"></a>`proto_version` (`integer`)
:   프로토콜 버전을 지정합니다. 현재 버전 `1`, `2`, `3`, `4`가 지원됩니다. 유효한 버전이 필요합니다.

    버전 `2`는 서버 버전 14 이상에서 지원되며, `streaming`을 `on`으로 설정하여 진행 중인 큰 트랜잭션을 스트리밍할 때 필요합니다.

    버전 `3`은 서버 버전 15 이상에서 지원되며, `two_phase`를 활성화하여 2단계 커밋을 스트리밍할 때 필요합니다.

    버전 `4`는 서버 버전 16 이상에서 지원되며, `streaming`을 `parallel`로 설정하여 병렬로 적용할 진행 중인 큰 트랜잭션을 스트리밍할 때 필요합니다.

<a id="PGOUTPUT-OPTIONS-PUBLICATION-NAMES"></a>`publication_names` (`string`)
:   구독할 발행(publication) 이름의 쉼표로 구분된 목록입니다. 개별 발행 이름은 표준 객체 이름으로 취급되며, 필요에 따라 같은 방식으로 따옴표로 묶을 수 있습니다. 발행 이름이 하나 이상 필요합니다.

<a id="PGOUTPUT-OPTIONS-BINARY"></a>`binary` (`boolean`)
:   바이너리 전송 모드를 활성화합니다. 바이너리 모드는 텍스트 모드보다 빠르지만 약간 덜 견고합니다. 기본값은 `off`입니다.

<a id="PGOUTPUT-OPTIONS-MESSAGES"></a>`messages` (`boolean`)
:   [`pg_logical_emit_message`](functions-admin.md#PG-LOGICAL-EMIT-MESSAGE)로 기록한 메시지의 전송을 활성화합니다. 기본값은 `off`입니다.

<a id="PGOUTPUT-OPTIONS-STREAMING"></a>`streaming` (`enum`)
:   진행 중인 트랜잭션의 스트리밍을 활성화합니다. 유효한 값은 `off`(기본값), `on`, `parallel`입니다.

    `off`로 설정하면 `pgoutput`은 트랜잭션을 완전히 디코딩한 후 전체로서 전송합니다. 이 모드는 모든 프로토콜 버전에서 동작합니다.

    `on`으로 설정하면 `pgoutput`은 진행 중인 큰 트랜잭션을 스트리밍합니다. 프로토콜 버전 2 이상이 필요합니다.

    `parallel`로 설정하면 `pgoutput`은 진행 중인 큰 트랜잭션을 스트리밍하고, 병렬 처리를 지원하기 위해 일부 메시지에 추가 정보도 전송합니다. 프로토콜 버전 4 이상이 필요합니다.

<a id="PGOUTPUT-OPTIONS-TWO-PHASE"></a>`two_phase` (`boolean`)
:   2단계 트랜잭션의 전송을 활성화합니다. 이를 켜려면 최소 프로토콜 버전 3이 필요합니다. 기본값은 `off`입니다.

<a id="PGOUTPUT-OPTIONS-ORIGIN"></a>`origin` (`enum`)
:   오리진에 따라 변경을 전송할지 지정합니다. 가능한 값은 연관된 오리진이 없는 변경만 전송하는 `none`과, 오리진에 관계없이 변경을 전송하는 `any`입니다. 이는 복제 노드 사이의 루프(같은 데이터의 무한 복제)를 피하는 데 사용할 수 있습니다. 기본값은 `any`입니다.

### 47.6.1.2. 참고 {#LOGICALDECODING-PGOUTPUT-NOTES}

`pgoutput`은 바이너리 출력을 생성하므로, 텍스트 데이터를 기대하는 함수([`pg_logical_slot_peek_changes`](functions-admin.md#PG-LOGICAL-SLOT-PEEK-CHANGES)와 [`pg_logical_slot_get_changes`](functions-admin.md#PG-LOGICAL-SLOT-GET-CHANGES))는 함께 사용할 수 없습니다. 대신 [`pg_logical_slot_peek_binary_changes`](functions-admin.md#PG-LOGICAL-SLOT-PEEK-BINARY-CHANGES)나 [`pg_logical_slot_get_binary_changes`](functions-admin.md#PG-LOGICAL-SLOT-GET-BINARY-CHANGES)를 사용하세요.
