<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/administration/configuration/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 설정 매개변수

Redis Search는 여러 설정 매개변수로 조정할 수 있습니다. 이 매개변수 중 일부는 로드 시점에만 설정할 수 있고, 다른 매개변수는 로드 시점이나 런타임에 설정할 수 있습니다.

!!! note "참고"

    Redis Open Source의 Redis 8(Redis 8)부터 Redis Search의 설정 매개변수는 다음과 같은 방법으로 설정합니다.

    - 로드 시점에 `redis.conf` 파일을 통해 설정합니다.
    - (해당하는 경우) 런타임에 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/) 명령을 사용하여 설정합니다.

    또한 Redis 8은 Redis Search 설정 매개변수를 다른 설정 매개변수와 마찬가지로 (예: [`CONFIG REWRITE`](https://redis.io/docs/latest/commands/config-rewrite/) 명령을 사용하여) 영속화합니다.

## Redis Search 설정 매개변수

다음 표에는 런타임에 설정할 수 있는 설정 매개변수, 각 매개변수를 사용할 수 있는 버전, Redis Software, Redis Software의 [Flex 데이터베이스](https://redis.io/docs/latest/operate/rs/flex/), Redis Cloud와의 호환성이 요약되어 있습니다.

버전 열은 Redis Query Engine 모듈 버전(2.6, 2.8, 2.10)과 Redis Open Source 버전(8.0, 8.2, 8.4, 8.10)별 사용 가능 여부를 나타냅니다. 이 열에서 &#x2705;는 해당 버전에서 매개변수를 사용할 수 있음을, &#x274c;는 사용할 수 없음을, :warning:은 사용 중단되었음(그러나 여전히 허용됨)을 의미합니다.

| 매개변수 이름<br />(version < 8.0) | 매개변수 이름<br />(version &#8805; 8.0) | 2.6 | 2.8 | 2.10 | 8.0 | 8.2 | 8.4 | 8.10 | 런타임 | Redis<br />Software | Redis<br />Software<br />Flex | Redis<br />Cloud |
| :------- | :------- | :----: | :----: | :----: | :----: | :----: | :----: | :----: | :------- | :------- | :------- | :------- |
| BG_INDEX_SLEEP_GAP                | [search-bg-index-sleep-gap](#search-bg-index-sleep-gap)         | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원되지 않음"><nobr>&#x274c; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| BG_INDEX_SLEEP_DURATION_US        | [search-bg-index-sleep-duration-us](#search-bg-index-sleep-duration-us) | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | | | |
| CONCURRENT_WRITE_MODE             | v2.10에서 제거되었습니다.                                               | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | | | | |
| CONN_PER_SHARD                    | [search-conn-per-shard](#search-conn-per-shard)                 | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | | | |
| CURSOR_MAX_IDLE                   | [search-cursor-max-idle](#search-cursor-max-idle)               | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| CURSOR_REPLY_THRESHOLD            | [search-cursor-reply-threshold](#search-cursor-reply-threshold) | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | | | |
| DEFAULT_DIALECT                   | [search-default-dialect](#search-default-dialect)               | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| EXTLOAD                           | [search-ext-load](#search-ext-load)                             | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| FORK_GC_CLEAN_THRESHOLD           | [search-fork-gc-clean-threshold](#search-fork-gc-clean-threshold) | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| FORK_GC_RETRY_INTERVAL            | [search-fork-gc-retry-interval](#search-fork-gc-retry-interval) | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| FORK_GC_RUN_INTERVAL              | [search-fork-gc-run-interval](#search-fork-gc-run-interval)     | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| FORKGC_SLEEP_BEFORE_EXIT          | [search-fork-gc-sleep-before-exit](#search-fork-gc-sleep-before-exit) | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅ | | | |
| FRISOINI                          | [search-friso-ini](#search-friso-ini)                             | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| [GC_POLICY](#gc_policy)           | 대응하는 `CONFIG` 매개변수가 없습니다.                        | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| GCSCANSIZE                        | [search-gc-scan-size](#search-gc-scan-size)                       | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| INDEX_CURSOR_LIMIT                | [search-index-cursor-limit](#search-index-cursor-limit)         | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | | | |
| INDEX_THREADS                     | v2.10에서 제거되었습니다.                                               | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | | | | |
| MAXAGGREGATERESULTS               | [search-max-aggregate-results](#search-max-aggregate-results)   | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| MAXDOCTABLESIZE                   | [search-max-doctablesize](#search-max-doctablesize)             | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| MAXEXPANSIONS                     | [search-max-expansions](#search-max-expansions)                 | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | | | |
| MAXPREFIXEXPANSIONS               | [search-max-prefix-expansions](#search-max-prefix-expansions)   | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| MAXSEARCHRESULTS                  | [search-max-search-results](#search-max-search-results)           | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| _MAX_FOREGROUND_TIMEOUT_LIMIT     | [search-_max-foreground-timeout-limit](#search-_max-foreground-timeout-limit) | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | ✅   | | | |
| MIN_OPERATION_WORKERS             | [search-min-operation-workers](#search-min-operation-workers)   | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | | | |
| MIN_PHONETIC_TERM_LEN             | [search-min-phonetic-term-len](#search-min-phonetic-term-len)   | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | | | |
| MINPREFIX                         | [search-min-prefix](#search-min-prefix)                         | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| MINSTEMLEN                        | [search-min-stem-len](#search-min-stem-len)                     | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| MULTI_TEXT_SLOP                   | [search-multi-text-slop](#search-multi-text-slop)               | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | | | |
| NO_MEM_POOLS                      | [search-no-mem-pools](#search-no-mem-pools)                     | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | | | |
| NOGC                              | [search-no-gc](#search-no-gc)                                     | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| ON_TIMEOUT                        | [search-on-timeout](#search-on-timeout)                         | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| PARTIAL_INDEXED_DOCS              | [search-partial-indexed-docs](#search-partial-indexed-docs)     | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| [PARTITIONS](#partitions)         | 대응하는 `CONFIG` 매개변수가 없습니다.                        | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| RAW_DOCID_ENCODING                | [search-raw-docid-encoding](#search-raw-docid-encoding)         | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | | | |
| SEARCH_THREADS                    | [search-threads](#search-threads)                               | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | | | |
| SEARCH_IO_THREADS                 | [search-io-threads](#search-io-threads)                         | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | | | |
| TIERED_HNSW_BUFFER_LIMIT          | [search-tiered-hnsw-buffer-limit](#search-tiered-hnsw-buffer-limit) | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | | | |
| TIMEOUT                           | [search-timeout](#search-timeout)                               | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| TOPOLOGY_VALIDATION_TIMEOUT       | [search-topology-validation-timeout](#search-topology-validation-timeout) | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅ | | | |
| UNION_ITERATOR_HEAP               | [search-union-iterator-heap](#search-union-iterator-heap)       | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| [UPGRADE_INDEX](#upgrade_index)   | 대응하는 `CONFIG` 매개변수가 없습니다.                        | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| VSS_MAX_RESIZE                    | [search-vss-max-resize](#search-vss-max-resize)                 | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅   | | | |
| WORKERS_PRIORITY_BIAS_THRESHOLD   | [search-workers-priority-bias-threshold](#search-workers-priority-bias-threshold) | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ⬜ | | | |
| WORKERS                           | [search-workers](#search-workers)                               | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | ✅ | | | |
| OSS_GLOBAL_PASSWORD               | v8.0.0에서 사용 중단되었습니다. `masterauth` 비밀번호로 대체하세요.   | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | ⬜ | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원됨">&#x2705; 지원됨</span><br /><span><br /></span> | <span title="지원되지 않음"><nobr>&#x274c; Flexible & Annual</span><br /><span title="지원되지 않음"><nobr>&#x274c; Free & Fixed</nobr></span> |
| MT_MODE                           | v8.0.0에서 사용 중단되었습니다. search-workers를 사용하세요.                       | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | ⬜ | | | |
| PRIVILEGED_THREADS_NUM            | v8.0.0에서 사용 중단되었습니다. search-workers-priority-bias-threshold를 사용하세요.| <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | ⬜ | | | |
| WORKER_THREADS                    | v8.0.0에서 사용 중단되었습니다. search-min-operation-workers를 사용하세요.         | <span title="사용할 수 없음">&#x274c;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | ⬜ | | | |
| SAFEMODE                          | v1.6.0에서 사용 중단되었습니다. 이제 이것이 기본 설정입니다.          | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | <span title="사용할 수 없음">&#x274c;</span> | ⬜ | | | |
| FORK_GC_CLEAN_NUMERIC_EMPTY_NODES | v8.0.0에서 사용 중단되었습니다.                                           | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="지원됨">&#x2705;</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | <span title="사용 중단됨" class="font-serif">:warning:</span> | ⬜ | | | |

!!! note "참고"

    8.0 미만 Redis Open Source 버전의 매개변수 이름은 사용 중단되었지만 Redis 8에서도 계속 지원됩니다.

---

### search-bg-index-sleep-gap

백그라운드 인덱싱을 수행하는 동안 `usleep(1)`(1마이크로초 동안 대기)을 호출하기 전에 실행할 반복 횟수입니다. 이를 통해 Redis가 다른 명령을 처리할 수 있게 합니다.

타입: 정수

유효 범위: `[1 .. 4294967295]`

기본값: `100`

### search-bg-index-sleep-duration-us

8.2 유지 보수 라인(v8.2.12)과 8.4 유지 보수 라인(v8.4.9)에 추가되었습니다. Redis Open Source 8.0에서는 사용할 수 없으며, 초기 8.2.0과 8.4.0 릴리스에는 없습니다.

백그라운드 인덱싱 중에 사용하는 대기 시간(마이크로초)입니다. (기존 키에 대한 `FT.CREATE`가 트리거하는) 백그라운드 인덱싱 중에 Redis는 메인 스레드가 명령을 처리할 수 있도록 주기적으로 대기합니다. 이 매개변수는 각 대기가 얼마나 지속되는지 제어합니다. 대기 사이에 몇 번 반복할지 제어하는 [`search-bg-index-sleep-gap`](#search-bg-index-sleep-gap)과 함께 동작합니다.

타입: 정수

유효 범위: `[1 .. 999999]`

기본값: `1`

### search-conn-per-shard

클러스터의 각 샤드에 대한 연결 수입니다.
`0`이면 연결 수가 `search-workers` + 1로 설정됩니다.

타입: 정수

유효 범위: `[0 .. 9,223,372,036,854,775,807]`

기본값: `0`

### search-cursor-max-idle

[커서 API](../advanced-concepts/aggregations.md#cursor-api)에 설정할 수 있는 최대 유휴 시간(밀리초)입니다.

타입: 정수

유효 범위: `[0 .. 9,223,372,036,854,775,807]`

기본값: `300000`

### search-cursor-reply-threshold

샤드에서 `_FT.CURSOR READ`를 트리거하기 전에 누적할 응답의 최대 개수입니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `1`

### search-default-dialect

[`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/), [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/), [`FT.EXPLAIN`](https://redis.io/docs/latest/commands/ft.explain/), [`FT.EXPLAINCLI`](https://redis.io/docs/latest/commands/ft.explaincli/), [`FT.SPELLCHECK`](https://redis.io/docs/latest/commands/ft.spellcheck/)에서 사용할 기본 [DIALECT](../advanced-concepts/dialects.md)입니다.
자세한 내용은 [쿼리 방언](../advanced-concepts/dialects.md)을 참고하세요.

기본값: `1`

### search-ext-load

있으면 Redis는 지정한 파일 경로에서 확장 동적 라이브러리를 로드하려고 시도합니다.
자세한 내용은 [확장](extensions.md)을 참고하세요.

타입: 문자열

기본값: 설정되지 않음

### search-fork-gc-clean-numeric-empty-nodes

숫자 트리에서 빈 노드를 정리합니다.

타입: 불리언

기본값: `TRUE`

### search-fork-gc-clean-threshold

포크 GC는 정리되지 않은 문서의 수가 이 임곗값을 초과할 때만 정리를 시작하며, 그렇지 않으면 이번 실행을 건너뜁니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `100`

### search-fork-gc-retry-interval

실패한 경우 Redis가 포크 GC 실행을 다시 시도하는 간격(초)입니다.
이 설정은 [`search-gc-policy`](#configuration-parameters)의 `FORK` 설정과만 함께 사용할 수 있습니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `5`

### search-fork-gc-run-interval

연속된 두 번의 포크 GC 실행 사이의 간격(초)입니다.
이 설정은 [`search-gc-policy`](#configuration-parameters)의 `FORK` 설정과만 함께 사용할 수 있습니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `30`

### search-fork-gc-sleep-before-exit

포크 GC가 종료하기 전에 대기하는 시간(초)입니다. 테스트할 때를 제외하면 이 값은 항상 0으로 설정해야 합니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `0`

### search-friso-ini

있으면 지정한 경로에서 사용자 정의 중국어 사전을 로드합니다. 자세한 내용은 [사용자 정의 사전 사용하기](../advanced-concepts/chinese.md#using-custom-dictionaries)를 참고하세요.

타입: 문자열

기본값: 설정되지 않음

### GC_POLICY

가비지 컬렉션 정책입니다. 지원되는 두 가지 정책은 다음과 같습니다.

- FORK: 가비지 컬렉션에 포크된 스레드를 사용합니다(v1.4.1 이상). v1.6.1부터 기본 GC 정책이며 범용 워크로드에 이상적입니다.
- LEGACY: 동기식 프로세스 내 포크를 사용합니다. 업데이트/삭제가 매우 적은 읽기 위주 및 추가 위주 워크로드에 이상적입니다. v2.6.0에서 사용 중단되었습니다.

참고: `GC_POLICY`를 `FORK`로 설정하면 `search-fork-gc-run-interval` 및 `search-fork-gc-retry-interval` 설정과 함께 사용할 수 있습니다.

타입: 문자열

유효한 값: `FORK` 또는 `DEFAULT`

기본값: `FORK`

### search-gc-scan-size

인덱스 정리에 사용하는 내부 GC의 일괄 처리 크기입니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

Redis Open Source 기본값: `100`

Redis Software 기본값: `-1`(무제한)

Redis Cloud 기본값:

- Flexible & Annual: `-1` (무제한)
- Free & Fixed: `10000`

### search-index-cursor-limit

Redis Query Engine v2.6.24, v2.8.21, v2.10.9와 그 이후의 유지 보수 릴리스, 그리고 Redis Open Source 8.0 이상에서 사용할 수 있습니다.

특정 시점에 샤드별로 열 수 있는 커서의 최대 개수입니다. 커서는 사용자가 [`FT.AGGREGATE WITHCURSOR`](https://redis.io/docs/latest/commands/ft.aggregate/)를 통해 열 수 있습니다. 또한 오래 실행되는 쿼리를 위해 Redis Search가 내부적으로 커서를 엽니다. `INDEX_CURSOR_LIMIT`에 도달하면 이후 커서를 열려는 시도는 오류가 됩니다.

!!! note "참고"

    - 이 매개변수를 수정할 때는 주의해야 합니다. 열린 커서마다 메모리를 추가로 사용합니다.
    - `INDEX_CURSOR_LIMIT`을 수정하기 전에 먼저 [`FT.CURSOR DEL`](https://redis.io/docs/latest/commands/ft.cursor-del/)이나 [`MAXIDLE`](https://redis.io/docs/latest/commands/ft.aggregate/)을 사용하여 커서 사용량을 조절해야 합니다
    - 자세한 내용은 [커서 API](../advanced-concepts/aggregations.md#cursor-api)를 참고하세요.

타입: 정수

기본값: `128`

### search-max-aggregate-results

`LIMIT`을 사용하는 경우 `FT.AGGREGATE` 명령이 반환하는 결과의 최대 개수입니다. [`COLLECT` 리듀서](../advanced-concepts/aggregations.md#collect)의 `LIMIT`에 대한 `offset`과 `count`도 이 값으로 제한합니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

Redis Open Source 기본값: `-1`(무제한)

Redis Software 기본값: `-1`(무제한)

Redis Cloud 기본값:

- Flexible & Annual: `-1` (무제한)
- Free & Fixed: `10000`

### search-max-doctablesize

문서를 저장하는 데 사용하는 내부 해시 테이블의 최대 크기입니다.
참고: 이 설정 옵션은 저장할 수 있는 문서 수를 제한하지 않습니다. 해시 테이블 내부 배열의 최대 크기에만 영향을 줍니다.
인덱스에 끊임없이 업데이트되는 소수의 문서가 있는 경우 이 프로퍼티를 줄이면 메모리 오버헤드를 줄일 수 있습니다.

타입: 정수

유효 범위: `[1 .. 18,446,744,073,709,551,615]`

기본값: `1000000`

### search-max-expansions

이 매개변수는 [search-max-prefix-expansions](#search-max-prefix-expansions)의 별칭입니다.

### search-max-prefix-expansions

쿼리 접두사에 허용되는 최대 확장 개수입니다.
쿼리 접두사에 허용되는 최대 확장 개수입니다. 너무 높게 설정하면 성능 문제가 발생할 수 있습니다. `search-max-prefix-expansions`에 도달하면 쿼리는 처음 얻은 결과로 계속 진행합니다. 이 설정은 접두사, 접미사, 중위(포함) 쿼리를 포함한 모든 접사 쿼리에 적용됩니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `200`

### search-max-search-results

`LIMIT`을 사용하는 경우 `FT.SEARCH` 명령이 반환하는 결과의 최대 개수입니다. 제한을 제거하려면 `-1`로 설정하세요.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

Redis Open Source 기본값: `1000000`

Redis Software 기본값: `1000000`

Redis Cloud 기본값:

- Flexible & Annual: `1000000`
- Free & Fixed: `10000`

### search-_max-foreground-timeout-limit

Redis Search 8.10 이상에서 사용할 수 있습니다.

[`search-workers`](#search-workers)가 `0`일 때 유효 쿼리 타임아웃의 엄격한 상한을 밀리초 단위로 설정합니다. 유효 타임아웃은 쿼리의 `TIMEOUT` 값이거나, 쿼리에서 지정하지 않으면 [`search-timeout`](#search-timeout)에서 상속된 값입니다.

유효 타임아웃이 이 제한을 초과하면 Redis는 쿼리를 거부하는 대신 타임아웃을 제한 값으로 낮춥니다.
이는 일반적으로 무제한을 의미하는 `TIMEOUT 0`에도 적용됩니다. 타임아웃이 제한되면 RESP3 클라이언트는 `MaxTimeoutCapped` 경고를 받습니다. 이 제한은 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/), [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/), [`FT.CURSOR READ`](https://redis.io/docs/latest/commands/ft.cursor-read/), [`FT.HYBRID`](https://redis.io/docs/latest/commands/ft.hybrid/)에 적용됩니다.

제한을 비활성화하려면 이 매개변수를 `0`으로 설정하세요. `search-workers`가 `0`보다 크면 이 제한은 역시 비활성 상태입니다.

이 매개변수와 `search-timeout`, `search-workers`의 변경은 현재 조합과 관계없이 받아들여지고 notice 수준으로 기록됩니다. Redis는 각 쿼리를 실행할 때 설정을 평가하고 제한을 적용합니다.

레거시 `FT.CONFIG` 이름은 `_MAX_FOREGROUND_TIMEOUT_LIMIT`입니다.

타입: 정수

유효 범위: `[0 .. 9,223,372,036,854,775,807]`

기본값: `60000`

### search-min-operation-workers

서버가 작업 이벤트 중일 때 백그라운드 작업에 사용할 워커 스레드의 수입니다.

타입: 정수

유효 범위: `[0 .. 8192]`

기본값: `4`

### search-min-phonetic-term-len

음성학적 일치에서 고려할 용어의 최소 길이입니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `3`

### search-min-prefix

접두사 쿼리(예: hel*)에 허용되는 최소 문자 수입니다. `1`로 설정하면 성능이 떨어질 수 있습니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `2`

### search-min-stem-len

어간을 추출할 최소 단어 길이입니다. `4`보다 낮게 설정하면 성능이 떨어질 수 있습니다.

타입: 정수

유효 범위: `[2 .. 4,294,967,295]`

Redis Open Source 기본값: `4`

Redis Software 및 Redis Cloud 기본값: `2`

### search-multi-text-slop

다중 텍스트 값의 배열 슬롯 사이에서 위치 오프셋을 늘리는 데 사용하는 델타를 설정합니다.
이를 통해 서로 다른 배열 슬롯에 있는 구문 사이의 분리 정도를 제어할 수 있습니다. `FT.SEARCH` 명령의 `SLOP` 매개변수와 관련됩니다.

타입: 정수

유효 범위: `[0 .. 4,294,967,295]`

기본값: `100`

### search-no-mem-pools

Redis Search가 메모리 풀 없이 실행되도록 설정합니다.

타입: 불리언

기본값: `FALSE`

### search-no-gc

`TRUE`로 설정하면 모든 인덱스에서 가비지 컬렉션이 비활성화됩니다.

타입: 불리언

기본값: `FALSE`

### search-on-timeout

유효 타임아웃을 초과한 쿼리에 대한 응답 정책으로, 다음 중 하나입니다.

- `RETURN`: 타임아웃될 때까지 쿼리가 누적한 상위 결과를 반환합니다.
- `RETURN_STRICT`: `RETURN`과 마찬가지로 쿼리가 타임아웃을 초과하면 실패하는 대신 누적된 부분 결과를 반환하지만, 설정된 타임아웃을 엄격한 마감 시한으로 강제합니다. 이는 클러스터 배포에서 가장 중요합니다. `RETURN`에서는 처음 타임아웃된 샤드가 전체 쿼리를 일찍 중단시키지만, `RETURN_STRICT`에서는 코디네이터가 마감 시한까지 모든 샤드에서 계속 결과를 모은 다음 그 시점에 누적된 것을 반환합니다. Redis Query Engine 8.10 이상에서 사용할 수 있습니다.
- `FAIL`: 쿼리가 타임아웃 값을 초과하면 오류를 반환합니다.

타입: 문자열

유효한 값: `RETURN`, `RETURN_STRICT`, `FAIL`

기본값: `RETURN`

### search-partial-indexed-docs

Redis Query Engine 2.0 이상에서 사용할 수 있습니다.

Redis 명령 필터를 활성화/비활성화합니다. 이 필터는 해시의 부분 업데이트를 최적화하며, 변경된 필드가 스키마의 일부가 아니면 해시를 다시 인덱싱하지 않을 수 있습니다.

Redis 명령 필터는 각 Redis 명령마다 실행됩니다. 필터는 최적화되어 있지만, 모든 명령의 지연 시간이 조금 늘어납니다.
이 설정은 인덱싱되지 않은 필드가 자주 업데이트되는, 부분적으로 인덱싱된 문서에 가장 적합합니다.

타입: 정수

유효한 값: `0` (거짓), `1` (참)

기본값: `0`

### PARTITIONS

클러스터 배포(Redis Software, Redis Cloud 또는 클러스터 모드의 Redis Open Source)에서 사용할 코디네이터 파티션의 수입니다. 이 매개변수는 사용 중단되었으며 변경할 수 없습니다. 전달된 값은 모두 무시되며 파티션 수는 항상 자동으로 결정됩니다.

타입: 문자열

유효한 값: `AUTO`

기본값: `AUTO`

### search-raw-docid-encoding

CPU 성능을 높이기 위해 DocID 역색인의 압축을 비활성화합니다.

타입: 불리언

기본값: `FALSE`

### search-threads

코디네이터 스레드 풀의 검색 스레드 수를 설정합니다.

타입: 정수

### search-io-threads

코디네이터에서 다른 샤드와의 I/O 작업을 실행하는 데 사용하는 스레드 수를 설정합니다.

타입: 정수

유효 범위: `[1 .. 256]`

기본값: 1

### search-tiered-hnsw-buffer-limit

벡터 계층형 HNSW 인덱스의 버퍼 제한 임곗값을 설정하는 데 사용합니다. Redis가 인덱싱에 `WORKERS`를 사용하고 있고 버퍼에서 인덱싱을 기다리는 벡터 수가 이 제한을 초과하면, 새 벡터는 HNSW에 직접 삽입됩니다.

타입: 정수

유효 범위: `[0 .. 9,223,372,036,854,775,807]`

기본값: `1024`

### search-timeout

쿼리에서 자체 `TIMEOUT`을 지정하지 않을 때 검색 쿼리를 실행할 수 있는 기본 시간(밀리초)입니다. 쿼리별 `TIMEOUT`은 이 값을 재정의하므로 `search-timeout`은 상한이 아니라 기본값입니다. [`search-_max-foreground-timeout-limit`](#search-_max-foreground-timeout-limit)이 활성 상태이면 이것이 유효 타임아웃의 상한을 제공합니다.

유효 타임아웃을 초과하면 Redis는 [`search-on-timeout`](#search-on-timeout)으로 설정한 정책에 따라 지금까지 누적된 상위 결과나 오류를 반환합니다. `0`으로 설정하여 타임아웃을 비활성화할 수 있습니다.

!!! note "참고"

    - `search-timeout`은 쿼리 시간만 가리킵니다.
    - 쿼리 파싱은 `search-timeout`에 포함되지 않습니다.
    - 검색 중에 `search-timeout`에 도달하지 않았다면 문서 내용 로드나 리듀서 같은 마무리 작업은 계속됩니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

Redis Open Source 기본값: `500`

Redis Software 기본값: `500`

Redis Cloud 기본값:

- Flexible & Annual: `500`
- Free & Fixed: `100`

### search-topology-validation-timeout

토폴로지 검증의 타임아웃을 밀리초 단위로 설정합니다. 이 타임아웃이 지나면 토폴로지가 완전히 연결되지 않았더라도 대기 중인 모든 요청이 처리됩니다. 값 `0`은 타임아웃이 없음을 의미합니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `30000`

### search-union-iterator-heap

합집합에서 반복자가 힙 기반 구현으로 전환되는 최소 반복자 수입니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `20`

### UPGRADE_INDEX

`UPGRADE_INDEX`에 대응하는 `CONFIG` 매개변수는 없습니다. `FT.CONFIG` 매개변수나 모듈 로드 시점 인수로만 사용할 수 있습니다.

v1.x RDB 파일을 로드할 때만 관련이 있습니다. 인덱스를 업그레이드하기 위한 인수를 지정하세요.
이 설정은 레거시 인덱스라고도 하는 v1.x Redis Search 버전의 인덱스를 업그레이드하기 위해 도입된 특수 설정 옵션입니다. 이 설정 옵션은 레거시 인덱스마다 지정해야 하며, 그 뒤에 인덱스 이름과 [FT.CREATE](https://redis.io/docs/latest/commands/ft.create/) 명령 페이지에 설명된 인덱스 설명의 모든 유효한 옵션(해시를 추적하기 위한 `ON` 인수라고도 함)이 와야 합니다.

타입: 문자열

기본값: 인덱스 이름의 기본값은 없으며, 다른 인수의 기본값은 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/) 명령과 같습니다.

**예제**

```
UPGRADE_INDEX idx PREFIX 1 tt LANGUAGE french LANGUAGE_FIELD MyLang SCORE 0.5 SCORE_FIELD MyScore
    PAYLOAD_FIELD MyPayload UPGRADE_INDEX idx1
```

!!! note "참고"

    - RDB 파일에 설정에서 지정한 레거시 인덱스가 없으면 로그 파일에 경고 메시지가 추가되고 로드가 계속됩니다.
    - RDB 파일에 설정에서 지정하지 않은 레거시 인덱스가 있으면 로드가 실패하고 서버가 시작되지 않습니다.

### search-vss-max-resize

Redis Query Engine 2.4.8 이상에서 사용할 수 있습니다.

벡터 인덱스의 최대 메모리 크기 조정(바이트)입니다.
벡터 인덱스의 최대 메모리 크기 조정(바이트)입니다. 큰 [`BLOCK_SIZE`](../vectors/index.md#create-a-vector-index)를 허용해야 하는 경우 이 값은 기본 메모리 제한을 재정의합니다.

타입: 정수

유효 범위: `[0 .. 4,294,967,295]`

기본값: `0`

### search-workers-priority-bias-threshold

낮은 우선순위 작업을 실행하기 전에 워커 스레드 풀이 특정 시점에 실행할 높은 우선순위 작업의 수입니다. 이 수만큼의 높은 우선순위 작업이 실행되고 나면 워커 스레드 풀은 높은 우선순위 작업과 낮은 우선순위 작업을 번갈아 실행합니다.

타입: 정수

유효 범위: `[1 .. 9,223,372,036,854,775,807]`

기본값: `1`

### search-workers

쿼리 처리와 백그라운드 작업에 사용할 워커 스레드의 수입니다.

타입: 정수

유효 범위: `[0 .. 8192]`

기본값: `0`

Flex 데이터베이스에서 최솟값은 `1`입니다. 더 낮은 값은 `1`로 설정됩니다.

### search-on-oom

서버의 현재 메모리 사용량이 설정된 [maxmemory](https://redis.io/docs/latest/develop/reference/eviction/#maxmem) 제한을 초과할 때 쿼리에 대한 응답 정책을 지정합니다.

- `IGNORE`: 현재 메모리 사용량과 관계없이 쿼리를 실행합니다.
- `RETURN`: 클러스터 모드에서 쿼리는 메모리 제한을 초과하지 않은 샤드의 부분 결과를 반환합니다. 제한을 초과한 샤드는 결과를 제공하지 않습니다.
- `FAIL`: 메모리 사용량이 메모리 제한을 초과하면 오류를 반환합니다.

타입: 문자열

유효한 값: `IGNORE`, `RETURN`, `FAIL`

기본값: `IGNORE`

!!! note "참고"

    메모리 부족 상황을 방지하려면 이 매개변수를 IGNORE보다는 FAIL이나 RETURN으로 설정하는 것이 좋습니다.

## Flex의 Redis Search 매개변수

다음 매개변수는 Redis Software의 [Flex 데이터베이스](https://redis.io/docs/latest/operate/rs/flex/)에 있는 Redis Search에만 적용됩니다. 데이터베이스를 만들 때 데이터베이스의 [`search` 설정 객체](https://redis.io/docs/latest/operate/rs/references/rest-api/objects/bdb/search/)에서 설정하세요. 데이터베이스를 만든 후에는 바꿀 수 없습니다.

| 매개변수 이름 | 타입 | 기본값 |
| :------- | :------- | :------- |
| [search-disk-drop-read-cache](#search-disk-drop-read-cache) | 불리언 | `false` |
| [search-disk-use-direct-reads](#search-disk-use-direct-reads) | 불리언 | `false` |
| [search-disk-memory-limit-percentage](#search-disk-memory-limit-percentage) | 정수 | `60` |
| [search-disk-write-buffer-min-percentage](#search-disk-write-buffer-min-percentage) | 정수 | `20` |
| [search-disk-write-buffer-per-index-mb](#search-disk-write-buffer-per-index-mb) | 정수 | `3` |
| [search-disk-max-open-files](#search-disk-max-open-files) | 정수 | `200` |

### search-disk-drop-read-cache

디스크를 읽을 때마다 운영 체제의 읽기 캐시를 비웁니다.

타입: 불리언

기본값: `false`

### search-disk-use-direct-reads

운영 체제의 페이지 캐시를 우회하는 다이렉트 I/O(`O_DIRECT`)로 디스크를 읽습니다.

타입: 불리언

기본값: `false`

### search-disk-memory-limit-percentage

Redis Search가 디스크 리소스에 사용하는 최대 메모리로, Flex 데이터베이스 RAM의 백분율입니다.

타입: 정수

유효 범위: `[1 .. 100]`

기본값: `60`

### search-disk-write-buffer-min-percentage

모든 인덱스가 공유하는 최소 쓰기 버퍼 용량으로, Flex 데이터베이스 RAM의 백분율입니다. [`search-disk-memory-limit-percentage`](#search-disk-memory-limit-percentage)를 초과할 수 없습니다.

타입: 정수

유효 범위: `[1 .. 100]`

기본값: `20`

### search-disk-write-buffer-per-index-mb

각 인덱스가 공유 쓰기 버퍼에 추가하는 크기(MiB)입니다.

타입: 정수

유효 범위: `[1 .. 17,592,186,044,415]`

기본값: `3`

### search-disk-max-open-files

각 데이터베이스에서 Redis Search가 디스크 리소스에 사용하는 열린 파일의 최대 개수입니다.

타입: 정수

유효 범위: `[138 .. 2,147,483,647]`

기본값: `200`

## 모듈 로드 시점에 설정 매개변수 설정하기(사용 중단됨)

이 방법은 Redis 8부터 사용 중단되었습니다.

로드 시점에 설정 매개변수를 설정하려면 명령줄에서 서버를 시작할 때 `--loadmodule` 인수 뒤에, 또는 Redis 설정 파일의 `loadmodule` 지시문 뒤에 인수를 덧붙입니다. 예를 들면 다음과 같습니다.

[redis.conf](../../../../operate/oss_and_stack/management/config.md)에서는 다음과 같습니다.

```
loadmodule ./redisearch.so [OPT VAL]...
```

[Redis CLI](https://redis.io/docs/latest/develop/tools/cli/)에서 [MODULE LOAD](https://redis.io/docs/latest/commands/module-load/) 명령을 사용하는 방법은 다음과 같습니다.

```
127.0.0.6379> MODULE LOAD redisearch.so [OPT VAL]...
```

명령줄에서는 다음과 같습니다.

```
$ redis-server --loadmodule ./redisearch.so [OPT VAL]...
```

## 런타임에 설정 매개변수 설정하기(지원되는 매개변수만, 사용 중단됨)

이 방법은 Redis 8부터 사용 중단되었습니다.

Redis Search는 런타임에 설정 매개변수를 설정하고 조회할 수 있는 `FT.CONFIG` 엔드포인트를 제공합니다.

런타임에 설정 매개변수의 값을 설정하려면(지원되는 매개변수의 경우) 다음을 실행하기만 하면 됩니다.

```sh
FT.CONFIG SET OPT1 VAL1
```

마찬가지로 다음을 사용하여 현재 설정 매개변수 값을 조회할 수 있습니다.

```sh
FT.CONFIG GET OPT1
FT.CONFIG GET *
```

[`FT.CONFIG SET`](https://redis.io/docs/latest/commands/ft.config-set/)으로 설정한 값은 서버를 다시 시작하면 유지되지 않습니다.
