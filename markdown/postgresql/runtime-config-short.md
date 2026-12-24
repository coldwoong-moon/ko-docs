<!-- 원문: https://www.postgresql.org/docs/19/runtime-config-short.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 19.18. 짧은 옵션 {#RUNTIME-CONFIG-SHORT}

편의를 위해 일부 매개변수에는 한 글자로 된 명령줄 옵션 스위치도 있습니다. [표 19.6](#RUNTIME-CONFIG-SHORT-TABLE)에서 설명합니다. 이 옵션 중 일부는 역사적인 이유로 존재하며, 한 글자 옵션으로 있다고 해서 그 옵션을 많이 사용하도록 권장한다는 뜻은 아닙니다.

<a id="RUNTIME-CONFIG-SHORT-TABLE"></a>**표 19.6. 짧은 옵션 대응표**

| 짧은 옵션 | 대응하는 설정 |
| --- | --- |
| `-B x` | `shared_buffers = x` |
| `-d x` | `log_min_messages = DEBUGx` |
| `-e` | `datestyle = euro` |
| `-fb`, `-fh`, `-fi`, `-fm`, `-fn`, `-fo`, `-fs`, `-ft` | `enable_bitmapscan = off`, `enable_hashjoin = off`, `enable_indexscan = off`, `enable_mergejoin = off`, `enable_nestloop = off`, `enable_indexonlyscan = off`, `enable_seqscan = off`, `enable_tidscan = off` |
| `-F` | `fsync = off` |
| `-h x` | `listen_addresses = x` |
| `-i` | `listen_addresses = '*'` |
| `-k x` | `unix_socket_directories = x` |
| `-l` | `ssl = on` |
| `-N x` | `max_connections = x` |
| `-O` | `allow_system_table_mods = on` |
| `-p x` | `port = x` |
| `-P` | `ignore_system_indexes = on` |
| `-s` | `log_statement_stats = on` |
| `-S x` | `work_mem = x` |
| `-tpa`, `-tpl`, `-te` | `log_parser_stats = on`, `log_planner_stats = on`, `log_executor_stats = on` |
| `-W x` | `post_auth_delay = x` |
