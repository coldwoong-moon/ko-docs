<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-streaming.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.10. 논리적 디코딩을 위한 대용량 트랜잭션 스트리밍 {#LOGICALDECODING-STREAMING}

기본 출력 플러그인 콜백(예: `begin_cb`, `change_cb`, `commit_cb`, `message_cb`)은 트랜잭션이 실제로 커밋될 때만 호출됩니다. 변경은 여전히 트랜잭션 로그에서 디코딩되지만, 커밋할 때만 출력 플러그인에 전달됩니다(트랜잭션이 중단되면 버려집니다).

이는 디코딩이 점진적으로 이루어지고 메모리 사용량을 통제하기 위해 디스크로 흘려보낼 수 있더라도, 트랜잭션이 마침내 커밋될 때(더 정확히는 커밋이 트랜잭션 로그에서 디코딩될 때) 디코딩된 모든 변경을 전송해야 한다는 의미입니다. 트랜잭션의 크기와 네트워크 대역폭에 따라 전송 시간이 적용 지연을 크게 늘릴 수 있습니다.

큰 트랜잭션으로 인한 적용 지연을 줄이기 위해, 출력 플러그인은 진행 중인 트랜잭션의 점진적 스트리밍을 지원하는 추가 콜백을 제공할 수 있습니다. 여러 필수 스트리밍 콜백(`stream_start_cb`, `stream_stop_cb`, `stream_abort_cb`, `stream_commit_cb`, `stream_change_cb`)과 두 가지 선택적 콜백(`stream_message_cb`와 `stream_truncate_cb`)이 있습니다. 또한 2단계 명령의 스트리밍을 지원하려면 추가 콜백을 제공해야 합니다. (자세한 내용은 [47.11절](logicaldecoding-two-phase-commits.md)을 참고하세요.)

진행 중인 트랜잭션을 스트리밍할 때, 변경(과 메시지)은 `stream_start_cb`와 `stream_stop_cb` 콜백으로 구분되는 블록 단위로 스트리밍됩니다. 디코딩된 모든 변경이 전송되면 `stream_commit_cb` 콜백을 사용하여 트랜잭션을 커밋할 수 있습니다(또는 `stream_abort_cb` 콜백을 사용하여 중단할 수도 있습니다). 2단계 커밋이 지원되면, `stream_prepare_cb` 콜백을 사용하여 트랜잭션을 준비하고, `commit_prepared_cb` 콜백을 사용하여 `COMMIT PREPARED`를 수행하거나, `rollback_prepared_cb`를 사용하여 중단할 수 있습니다.

한 트랜잭션에 대한 스트리밍 콜백 호출 순서의 한 가지 예는 다음과 같을 수 있습니다.

```text
stream_start_cb(...);   <-- start of first block of changes
  stream_change_cb(...);
  stream_change_cb(...);
  stream_message_cb(...);
  stream_change_cb(...);
  ...
  stream_change_cb(...);
stream_stop_cb(...);    <-- end of first block of changes

stream_start_cb(...);   <-- start of second block of changes
  stream_change_cb(...);
  stream_change_cb(...);
  stream_change_cb(...);
  ...
  stream_message_cb(...);
  stream_change_cb(...);
stream_stop_cb(...);    <-- end of second block of changes


[a. when using normal commit]
stream_commit_cb(...);    <-- commit of the streamed transaction

[b. when using two-phase commit]
stream_prepare_cb(...);   <-- prepare the streamed transaction
commit_prepared_cb(...);  <-- commit of the prepared transaction
```

물론 실제 콜백 호출 순서는 더 복잡할 수 있습니다. 스트리밍되는 여러 트랜잭션의 블록이 있을 수 있고, 일부 트랜잭션은 중단될 수 있습니다.

디스크로 흘려보내는 동작과 비슷하게, 스트리밍은 (진행 중인 모든 트랜잭션에 대해) WAL에서 디코딩된 변경의 총량이 `logical_decoding_work_mem` 설정으로 정의한 한도를 초과할 때 시작됩니다. 그 시점에 (디코딩된 변경에 현재 사용되는 메모리 양을 기준으로) 가장 큰 최상위 트랜잭션이 선택되어 스트리밍됩니다. 하지만 스트리밍이 활성화되어 있더라도 디스크로 흘려보내야 하는 경우가 있습니다. 메모리 임계값을 초과했지만 아직 완전한 튜플을 디코딩하지 못한 경우, 예를 들어 TOAST 테이블 삽입만 디코딩하고 주 테이블 삽입은 디코딩하지 못한 경우가 있기 때문입니다.

큰 트랜잭션을 스트리밍할 때도 변경은 여전히 커밋 순서대로 적용되므로, 비스트리밍 모드와 같은 보장이 유지됩니다.
