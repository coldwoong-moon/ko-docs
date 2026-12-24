<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/transactions/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# MULTI/EXEC 트랜잭션과 Lua 스크립트에서의 검색 명령

MULTI/EXEC 트랜잭션과 Lua 스크립트 안에서 Redis Search 명령이 동작하는 방식

Redis Search 명령([`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/), [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/), [`FT.HYBRID`](https://redis.io/docs/latest/commands/ft.hybrid/), [`FT.PROFILE`](https://redis.io/docs/latest/commands/ft.profile/), [`FT.CURSOR READ`](https://redis.io/docs/latest/commands/ft.cursor-read/))은 [`MULTI`](https://redis.io/docs/latest/commands/multi/)/[`EXEC`](https://redis.io/docs/latest/commands/exec/) 트랜잭션과 [Lua 스크립트](../../../programmability/lua-api.md) 안에서 사용할 수 있지만, 배포 토폴로지에 따라 동작이 다릅니다.

## 독립 실행형 및 단일 샤드 배포

`MULTI`/`EXEC` 블록이나 Lua 스크립트 안의 쿼리 명령(명령을 트랜잭션으로 감싸는 클라이언트 파이프라인을 통해 실행하는 경우 포함)은 [`search-workers`](../administration/configuration.md#search-workers) 설정과 관계없이 Redis 메인 스레드에서 동기로 실행됩니다.

Redis 트랜잭션은 모든 명령이 다른 클라이언트에 양보하지 않고 순차적으로 완료되어야 하므로 이 컨텍스트에서는 워커 스레드 풀을 우회합니다.
그 결과 트랜잭션 안의 쿼리는 `search-workers > 0`이 제공하는 병렬성의 이점을 얻지 못하지만, 올바르게 실행되고 예상대로 결과를 반환합니다.

## 다중 샤드 배포(OSS Cluster 및 샤드가 여러 개인 Redis Software)

`MULTI`/`EXEC` 블록이나 Lua 스크립트 안의 Redis Search 명령은 다음 오류로 거부됩니다.

```
Cannot perform FT.SEARCH: Cannot block
```

이는 코디네이터가 쿼리를 여러 샤드로 분산하고 결과를 비동기로 수집해야 하는데, 이것이 트랜잭션의 순차 실행 모델과 호환되지 않기 때문입니다. 이 제한은 `search-workers` 설정과 관계없이 적용됩니다.

## 관련 명령

- [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)
- [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/)
- [`FT.HYBRID`](https://redis.io/docs/latest/commands/ft.hybrid/)
- [`FT.PROFILE`](https://redis.io/docs/latest/commands/ft.profile/)
- [`FT.CURSOR READ`](https://redis.io/docs/latest/commands/ft.cursor-read/)
- [`MULTI`](https://redis.io/docs/latest/commands/multi/)
- [`EXEC`](https://redis.io/docs/latest/commands/exec/)
