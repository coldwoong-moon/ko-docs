<!-- 원문: https://www.postgresql.org/docs/19/protocol-logicalrep-message-formats.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 54.9. 논리적 복제 메시지 형식 {#PROTOCOL-LOGICALREP-MESSAGE-FORMATS}

이 절에서는 각 논리적 복제 메시지의 자세한 형식을 설명합니다. 이 메시지들은 복제 슬롯 SQL 인터페이스가 반환하거나 walsender가 보냅니다. walsender의 경우 [54.4절](protocol-replication.md)에 설명된 대로 복제 프로토콜 WAL 메시지 안에 캡슐화되며, 일반적으로 물리적 복제와 같은 메시지 흐름을 따릅니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-BEGIN"></a>Begin
:   Byte1('B')
    :   메시지가 begin 메시지임을 식별합니다.

    Int64 (XLogRecPtr)
    :   트랜잭션의 최종 LSN입니다.

    Int64 (TimestampTz)
    :   트랜잭션의 커밋 타임스탬프입니다. 값은 PostgreSQL 에포크(2000-01-01) 이후의 마이크로초 수입니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-MESSAGE"></a>Message
:   Byte1('M')
    :   메시지가 논리적 디코딩 메시지임을 식별합니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다(스트리밍된 트랜잭션에만 존재). 이 필드는 프로토콜 버전 2부터 사용할 수 있습니다.

    Int8
    :   플래그입니다. 플래그가 없으면 0이고, 논리적 디코딩 메시지가 트랜잭션에 속하면 1입니다.

    Int64 (XLogRecPtr)
    :   논리적 디코딩 메시지의 LSN입니다.

    String
    :   논리적 디코딩 메시지의 접두사입니다.

    Int32
    :   내용의 길이입니다.

    Byte`n`
    :   논리적 디코딩 메시지의 내용입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-COMMIT"></a>Commit
:   Byte1('C')
    :   메시지가 commit 메시지임을 식별합니다.

    Int8(0)
    :   플래그이며, 현재 사용되지 않습니다.

    Int64 (XLogRecPtr)
    :   커밋의 LSN입니다.

    Int64 (XLogRecPtr)
    :   트랜잭션의 끝 LSN입니다.

    Int64 (TimestampTz)
    :   트랜잭션의 커밋 타임스탬프입니다. 값은 PostgreSQL 에포크(2000-01-01) 이후의 마이크로초 수입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-ORIGIN"></a>Origin
:   Byte1('O')
    :   메시지가 origin 메시지임을 식별합니다.

    Int64 (XLogRecPtr)
    :   오리진 서버에서의 커밋 LSN입니다.

    String
    :   오리진의 이름입니다.

    단일 트랜잭션 안에 여러 Origin 메시지가 있을 수 있다는 점에 유의하세요.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-RELATION"></a>Relation
:   Byte1('R')
    :   메시지가 relation 메시지임을 식별합니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다(스트리밍된 트랜잭션에만 존재). 이 필드는 프로토콜 버전 2부터 사용할 수 있습니다.

    Int32 (Oid)
    :   릴레이션의 OID입니다.

    String
    :   네임스페이스입니다(`pg_catalog`의 경우 빈 문자열).

    String
    :   릴레이션 이름입니다.

    Int8
    :   릴레이션의 복제 ID 설정입니다(`pg_class`의 `relreplident`와 같음).

    Int16
    :   열의 수입니다.

    다음으로, 발행물에 포함된 각 열에 대해 다음 메시지 부분이 나타납니다.

    Int8
    :   열의 플래그입니다. 현재는 플래그가 없음을 나타내는 0이거나, 열이 키의 일부임을 표시하는 1일 수 있습니다.

    String
    :   열의 이름입니다.

    Int32 (Oid)
    :   열의 데이터 타입 OID입니다.

    Int32
    :   열의 타입 수정자입니다(`atttypmod`).

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-TYPE"></a>Type
:   Byte1('Y')
    :   메시지가 type 메시지임을 식별합니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다(스트리밍된 트랜잭션에만 존재). 이 필드는 프로토콜 버전 2부터 사용할 수 있습니다.

    Int32 (Oid)
    :   데이터 타입의 OID입니다.

    String
    :   네임스페이스입니다(`pg_catalog`의 경우 빈 문자열).

    String
    :   데이터 타입의 이름입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-INSERT"></a>Insert
:   Byte1('I')
    :   메시지가 insert 메시지임을 식별합니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다(스트리밍된 트랜잭션에만 존재). 이 필드는 프로토콜 버전 2부터 사용할 수 있습니다.

    Int32 (Oid)
    :   relation 메시지의 ID에 해당하는 릴레이션의 OID입니다.

    Byte1('N')
    :   뒤따르는 TupleData 메시지가 새 튜플임을 식별합니다.

    TupleData
    :   새 튜플의 내용을 나타내는 TupleData 메시지 부분입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-UPDATE"></a>Update
:   Byte1('U')
    :   메시지가 update 메시지임을 식별합니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다(스트리밍된 트랜잭션에만 존재). 이 필드는 프로토콜 버전 2부터 사용할 수 있습니다.

    Int32 (Oid)
    :   relation 메시지의 ID에 해당하는 릴레이션의 OID입니다.

    Byte1('K')
    :   뒤따르는 TupleData 하위 메시지가 키임을 식별합니다. 이 필드는 선택 사항이며, 업데이트가 REPLICA IDENTITY 인덱스에 속한 열의 데이터를 변경한 경우에만 존재합니다.

    Byte1('O')
    :   뒤따르는 TupleData 하위 메시지가 이전 튜플임을 식별합니다. 이 필드는 선택 사항이며, 업데이트가 일어난 테이블의 REPLICA IDENTITY가 FULL로 설정된 경우에만 존재합니다.

    TupleData
    :   이전 튜플이나 기본 키의 내용을 나타내는 TupleData 메시지 부분입니다. 앞의 'O' 또는 'K' 부분이 존재하는 경우에만 존재합니다.

    Byte1('N')
    :   뒤따르는 TupleData 메시지가 새 튜플임을 식별합니다.

    TupleData
    :   새 튜플의 내용을 나타내는 TupleData 메시지 부분입니다.

    Update 메시지에는 'K' 메시지 부분이나 'O' 메시지 부분이 들어 있거나 둘 다 들어 있지 않을 수 있지만, 둘 다 들어 있는 경우는 없습니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-DELETE"></a>Delete
:   Byte1('D')
    :   메시지가 delete 메시지임을 식별합니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다(스트리밍된 트랜잭션에만 존재). 이 필드는 프로토콜 버전 2부터 사용할 수 있습니다.

    Int32 (Oid)
    :   relation 메시지의 ID에 해당하는 릴레이션의 OID입니다.

    Byte1('K')
    :   뒤따르는 TupleData 하위 메시지가 키임을 식별합니다. 이 필드는 삭제가 일어난 테이블이 인덱스를 REPLICA IDENTITY로 사용하는 경우에 존재합니다.

    Byte1('O')
    :   뒤따르는 TupleData 메시지가 이전 튜플임을 식별합니다. 이 필드는 삭제가 일어난 테이블의 REPLICA IDENTITY가 FULL로 설정된 경우에 존재합니다.

    TupleData
    :   앞의 필드에 따라, 이전 튜플이나 기본 키의 내용을 나타내는 TupleData 메시지 부분입니다.

    Delete 메시지에는 'K' 메시지 부분이나 'O' 메시지 부분이 들어 있을 수 있지만, 둘 다 들어 있는 경우는 없습니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-TRUNCATE"></a>Truncate
:   Byte1('T')
    :   메시지가 truncate 메시지임을 식별합니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다(스트리밍된 트랜잭션에만 존재). 이 필드는 프로토콜 버전 2부터 사용할 수 있습니다.

    Int32
    :   릴레이션의 수입니다

    Int8
    :   `TRUNCATE`의 옵션 비트입니다. 1은 `CASCADE`, 2는 `RESTART IDENTITY`입니다

    Int32 (Oid)
    :   relation 메시지의 ID에 해당하는 릴레이션의 OID입니다. 이 필드는 릴레이션마다 반복됩니다.

다음 메시지(Stream Start, Stream Stop, Stream Commit, Stream Abort)는 프로토콜 버전 2부터 사용할 수 있습니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-STREAM-START"></a>Stream Start
:   Byte1('S')
    :   메시지가 stream start 메시지임을 식별합니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다.

    Int8
    :   1 값은 이것이 이 XID의 첫 번째 스트림 세그먼트임을 나타내고, 다른 스트림 세그먼트의 경우 0입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-STREAM-STOP"></a>Stream Stop
:   Byte1('E')
    :   메시지가 stream stop 메시지임을 식별합니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-STREAM-COMMIT"></a>Stream Commit
:   Byte1('c')
    :   메시지가 stream commit 메시지임을 식별합니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다.

    Int8(0)
    :   플래그이며, 현재 사용되지 않습니다.

    Int64 (XLogRecPtr)
    :   커밋의 LSN입니다.

    Int64 (XLogRecPtr)
    :   트랜잭션의 끝 LSN입니다.

    Int64 (TimestampTz)
    :   트랜잭션의 커밋 타임스탬프입니다. 값은 PostgreSQL 에포크(2000-01-01) 이후의 마이크로초 수입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-STREAM-ABORT"></a>Stream Abort
:   Byte1('A')
    :   메시지가 stream abort 메시지임을 식별합니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다.

    Int32 (TransactionId)
    :   서브트랜잭션의 Xid입니다(최상위 트랜잭션의 경우 트랜잭션의 xid와 같음).

    Int64 (XLogRecPtr)
    :   중단 작업의 LSN이며, streaming이 parallel로 설정된 경우에만 존재합니다. 이 필드는 프로토콜 버전 4부터 사용할 수 있습니다.

    Int64 (TimestampTz)
    :   트랜잭션의 중단 타임스탬프이며, streaming이 parallel로 설정된 경우에만 존재합니다. 값은 PostgreSQL 에포크(2000-01-01) 이후의 마이크로초 수입니다. 이 필드는 프로토콜 버전 4부터 사용할 수 있습니다.

다음 메시지(Begin Prepare, Prepare, Commit Prepared, Rollback Prepared, Stream Prepare)는 프로토콜 버전 3부터 사용할 수 있습니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-BEGIN-PREPARE"></a>Begin Prepare
:   Byte1('b')
    :   메시지가 준비된 트랜잭션의 시작 메시지임을 식별합니다.

    Int64 (XLogRecPtr)
    :   준비(prepare)의 LSN입니다.

    Int64 (XLogRecPtr)
    :   준비된 트랜잭션의 끝 LSN입니다.

    Int64 (TimestampTz)
    :   트랜잭션의 준비 타임스탬프입니다. 값은 PostgreSQL 에포크(2000-01-01) 이후의 마이크로초 수입니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다.

    String
    :   준비된 트랜잭션의 사용자 정의 GID입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-PREPARE"></a>Prepare
:   Byte1('P')
    :   메시지가 준비된 트랜잭션 메시지임을 식별합니다.

    Int8(0)
    :   플래그이며, 현재 사용되지 않습니다.

    Int64 (XLogRecPtr)
    :   준비(prepare)의 LSN입니다.

    Int64 (XLogRecPtr)
    :   준비된 트랜잭션의 끝 LSN입니다.

    Int64 (TimestampTz)
    :   트랜잭션의 준비 타임스탬프입니다. 값은 PostgreSQL 에포크(2000-01-01) 이후의 마이크로초 수입니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다.

    String
    :   준비된 트랜잭션의 사용자 정의 GID입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-COMMIT-PREPARED"></a>Commit Prepared
:   Byte1('K')
    :   메시지가 준비된 트랜잭션의 커밋 메시지임을 식별합니다.

    Int8(0)
    :   플래그이며, 현재 사용되지 않습니다.

    Int64 (XLogRecPtr)
    :   준비된 트랜잭션의 커밋 LSN입니다.

    Int64 (XLogRecPtr)
    :   준비된 트랜잭션 커밋의 끝 LSN입니다.

    Int64 (TimestampTz)
    :   트랜잭션의 커밋 타임스탬프입니다. 값은 PostgreSQL 에포크(2000-01-01) 이후의 마이크로초 수입니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다.

    String
    :   준비된 트랜잭션의 사용자 정의 GID입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-ROLLBACK-PREPARED"></a>Rollback Prepared
:   Byte1('r')
    :   메시지가 준비된 트랜잭션의 롤백 메시지임을 식별합니다.

    Int8(0)
    :   플래그이며, 현재 사용되지 않습니다.

    Int64 (XLogRecPtr)
    :   준비된 트랜잭션의 끝 LSN입니다.

    Int64 (XLogRecPtr)
    :   준비된 트랜잭션 롤백의 끝 LSN입니다.

    Int64 (TimestampTz)
    :   트랜잭션의 준비 타임스탬프입니다. 값은 PostgreSQL 에포크(2000-01-01) 이후의 마이크로초 수입니다.

    Int64 (TimestampTz)
    :   트랜잭션의 롤백 타임스탬프입니다. 값은 PostgreSQL 에포크(2000-01-01) 이후의 마이크로초 수입니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다.

    String
    :   준비된 트랜잭션의 사용자 정의 GID입니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-STREAM-PREPARE"></a>Stream Prepare
:   Byte1('p')
    :   메시지가 stream prepared 트랜잭션 메시지임을 식별합니다.

    Int8(0)
    :   플래그이며, 현재 사용되지 않습니다.

    Int64 (XLogRecPtr)
    :   준비(prepare)의 LSN입니다.

    Int64 (XLogRecPtr)
    :   준비된 트랜잭션의 끝 LSN입니다.

    Int64 (TimestampTz)
    :   트랜잭션의 준비 타임스탬프입니다. 값은 PostgreSQL 에포크(2000-01-01) 이후의 마이크로초 수입니다.

    Int32 (TransactionId)
    :   트랜잭션의 Xid입니다.

    String
    :   준비된 트랜잭션의 사용자 정의 GID입니다.

다음 메시지 부분은 위의 메시지들이 공유합니다.

<a id="PROTOCOL-LOGICALREP-MESSAGE-FORMATS-TUPLEDATA"></a>TupleData
:   Int16
    :   열의 수입니다.

    다음으로, 발행된 각 열에 대해 다음 하위 메시지 중 하나가 나타납니다.

    Byte1('n')
    :   데이터가 NULL 값임을 식별합니다.

    또는

    Byte1('u')
    :   변경되지 않은 TOAST된 값임을 식별합니다(실제 값은 전송되지 않음).

    또는

    Byte1('t')
    :   데이터가 텍스트 형식의 값임을 식별합니다.

    또는

    Byte1('b')
    :   데이터가 바이너리 형식의 값임을 식별합니다.

    Int32
    :   열 값의 길이입니다.

    Byte`n`
    :   바이너리 형식 또는 텍스트 형식으로 된 열의 값입니다. (앞의 형식 바이트에 지정된 대로입니다). `n`은 위의 길이입니다.
