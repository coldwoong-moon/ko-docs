<!-- 원문: https://www.postgresql.org/docs/19/test-decoding.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.47. test_decoding: WAL 논리적 디코딩을 위한 SQL 기반 테스트/예제 모듈 {#TEST-DECODING}

`test_decoding`은 논리적 디코딩 출력 플러그인의 예입니다. 특별히 유용한 일을 하지는 않지만, 자체 출력 플러그인을 개발하기 위한 출발점으로 사용할 수 있습니다.

`test_decoding`은 논리적 디코딩 메커니즘을 통해 WAL을 받아, 수행된 작업의 텍스트 표현으로 디코딩합니다.

SQL 논리적 디코딩 인터페이스를 통해 사용한 이 플러그인의 전형적인 출력은 다음과 같을 수 있습니다.

```text
postgres=# SELECT * FROM pg_logical_slot_get_changes('test_slot', NULL, NULL, 'include-xids', '0');
    lsn     | xid |                       data
------------+-----+--------------------------------------------------
 0/016D30F8 | 691 | BEGIN
 0/016D32A0 | 691 | table public.data: INSERT: id[int4]:2 data[text]:'arg'
 0/016D32A0 | 691 | table public.data: INSERT: id[int4]:3 data[text]:'demo'
 0/016D32A0 | 691 | COMMIT
 0/016D32D8 | 692 | BEGIN
 0/016D3398 | 692 | table public.data: DELETE: id[int4]:2
 0/016D3398 | 692 | table public.data: DELETE: id[int4]:3
 0/016D3398 | 692 | COMMIT
(8 rows)
```

진행 중인 트랜잭션의 변경을 얻을 수도 있으며, 전형적인 출력은 다음과 같을 수 있습니다.

```text
postgres[33712]=#* SELECT * FROM pg_logical_slot_get_changes('test_slot', NULL, NULL, 'stream-changes', '1');
    lsn     | xid |                       data
------------+-----+--------------------------------------------------
 0/016B21F8 | 503 | opening a streamed block for transaction TXN 503
 0/016B21F8 | 503 | streaming change for TXN 503
 0/016B2300 | 503 | streaming change for TXN 503
 0/016B2408 | 503 | streaming change for TXN 503
 0/016BEBA0 | 503 | closing a streamed block for transaction TXN 503
 0/016B21F8 | 503 | opening a streamed block for transaction TXN 503
 0/016BECA8 | 503 | streaming change for TXN 503
 0/016BEDB0 | 503 | streaming change for TXN 503
 0/016BEEB8 | 503 | streaming change for TXN 503
 0/016BEBA0 | 503 | closing a streamed block for transaction TXN 503
(10 rows)
```
