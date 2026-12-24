<!-- 원문: https://www.postgresql.org/docs/19/logicaldecoding-two-phase-commits.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 47.11. 논리적 디코딩의 2단계 커밋 지원 {#LOGICALDECODING-TWO-PHASE-COMMITS}

기본 출력 플러그인 콜백(예: `begin_cb`, `change_cb`, `commit_cb`, `message_cb`)을 사용하면 `PREPARE TRANSACTION`, `COMMIT PREPARED`, `ROLLBACK PREPARED`와 같은 2단계 커밋 명령은 디코딩되지 않습니다. `PREPARE TRANSACTION`은 무시되고, `COMMIT PREPARED`는 `COMMIT`으로, `ROLLBACK PREPARED`는 `ROLLBACK`으로 디코딩됩니다.

2단계 명령의 스트리밍을 지원하려면 출력 플러그인이 추가 콜백을 제공해야 합니다. 필수인 여러 2단계 커밋 콜백(`begin_prepare_cb`, `prepare_cb`, `commit_prepared_cb`, `rollback_prepared_cb`, `stream_prepare_cb`)과 선택적 콜백 하나(`filter_prepare_cb`)가 있습니다.

2단계 커밋 명령을 디코딩하기 위한 출력 플러그인 콜백이 제공되면, `PREPARE TRANSACTION`에서 그 트랜잭션의 변경이 디코딩되어 출력 플러그인에 전달되고 `prepare_cb` 콜백이 호출됩니다. 이는 트랜잭션이 커밋될 때만 변경이 출력 플러그인에 전달되는 기본 디코딩 구성과 다릅니다. 준비된 트랜잭션의 시작은 `begin_prepare_cb` 콜백으로 표시됩니다.

준비된 트랜잭션이 `ROLLBACK PREPARED`를 사용하여 롤백되면 `rollback_prepared_cb` 콜백이 호출되고, 준비된 트랜잭션이 `COMMIT PREPARED`를 사용하여 커밋되면 `commit_prepared_cb` 콜백이 호출됩니다.

선택적으로 출력 플러그인은 `filter_prepare_cb`를 통해 필터링 규칙을 정의하여 특정 트랜잭션만 2단계로 디코딩할 수 있습니다. 이는 `gid`에 대한 패턴 일치나 `xid`를 사용한 조회로 수행할 수 있습니다.

준비된 트랜잭션을 디코딩하려는 사용자는 아래에 언급한 사항에 주의해야 합니다.

-   준비된 트랜잭션이 [사용자] 카탈로그 테이블을 배타적으로 잠갔으면, 주 트랜잭션이 커밋될 때까지 준비 단계의 디코딩이 블록될 수 있습니다.

-   이 기능을 사용하여 분산 2단계 커밋을 구축하는 논리 복제 솔루션은, 준비된 트랜잭션이 [사용자] 카탈로그 테이블을 배타적으로 잠근 경우 교착 상태에 빠질 수 있습니다. 이를 피하려면 사용자는 그런 트랜잭션에서 카탈로그 테이블을 잠그지(예: 명시적 `LOCK` 명령) 말아야 합니다. 자세한 내용은 [47.9.2절](logicaldecoding-synchronous.md#LOGICALDECODING-SYNCHRONOUS-CAVEATS)을 참고하세요.
