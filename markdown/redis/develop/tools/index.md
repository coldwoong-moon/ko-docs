<!-- 원문: https://redis.io/docs/latest/develop/tools/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 클라이언트 도구

Redis 서버와 상호 작용하는 도구

여러 도구를 사용하여 Redis 서버에 연결하고, 서버를 관리하고, 데이터와 상호 작용할 수 있습니다.

- [`redis-cli`](#redis-command-line-interface-cli) 명령줄 도구
- [Redis Insight](#redis-insight)(그래픽 사용자 인터페이스 도구)
- Redis [VSCode 확장](#redis-vscode-extension)
- [`redisctl`](#redisctl)(Redis Cloud와 Redis Software를 관리하기 위한 통합 CLI)
- 커뮤니티가 유지 관리하는 [서드파티 도구](#third-party-tools)

## Redis 명령줄 인터페이스(CLI)

[Redis 명령줄 인터페이스](cli.md)(`redis-cli`라고도 함)는 Redis 서버에 명령을 보내고 서버의 응답을 읽는 터미널 프로그램입니다. 다음과 같은 두 가지 주요 모드가 있습니다.

1. 사용자가 Redis 명령을 입력하고 응답을 받는 대화형 REPL(Read Eval Print Loop) 모드.
2. 추가 인수와 함께 `redis-cli`를 실행하고 응답을 표준 출력에 출력하는 명령 모드.

## Redis Insight

[Redis Insight](https://redis.io/docs/latest/develop/tools/insight/)는 그래픽 사용자 인터페이스와 Redis CLI를 결합하여 모든 Redis 배포에서 작업할 수 있게 해 줍니다. 데이터를 시각적으로 탐색하고 상호 작용하고, 진단 도구를 활용하고, 예제를 통해 배우는 등 다양한 작업을 할 수 있습니다. 무엇보다도 Redis Insight는 무료입니다.

[Redis Insight 다운로드](https://redis.io/downloads/#insight).

## Redis VSCode 확장

[Redis for VS Code](https://redis.io/docs/latest/develop/tools/redis-for-vscode/)는 Microsoft Visual Studio Code 안에서 Redis 데이터베이스에 연결할 수 있게 해 주는 확장입니다. 데이터베이스에 연결한 후에는 Redis Insight와 비슷한 UI와 내장 CLI 인터페이스를 사용하여 키를 보고, 추가하고, 수정하고, 삭제하고, Redis 데이터베이스와 상호 작용할 수 있습니다.

## redisctl

[`redisctl`](https://github.com/redis/redisctl)은 터미널에서 Redis Cloud와 Redis Software를 관리하기 위한 통합 명령줄 도구입니다. 사용자 지정 스크립트 없이도 구독, 데이터베이스, VPC 피어링, ACL, 클러스터, 사용자를 포함하여 두 플랫폼 모두에 대한 완전한 API 지원을 제공합니다. 또한 관리 작업을 AI 어시스턴트에 노출하는 MCP 서버 구성 요소도 포함합니다.

Homebrew나 Cargo를 통해 설치하거나 [GitHub 저장소](https://github.com/redis/redisctl)에서 바이너리 릴리스를 다운로드하세요.

## 서드파티 도구

위의 도구는 Redis가 유지 관리합니다. 아래의 도구는 작성자가 유지 관리하며, 작성자가 지원을 책임집니다.

### VisuaLeaf

[VisuaLeaf](https://visualeaf.com/database/redis/)는 macOS, Windows, Linux용 데스크톱 데이터베이스 GUI입니다. Redis 연결에는 유료 라이선스나 14일 평가판이 필요합니다. 무료 Community Edition에는 Redis 연결이 포함되어 있지 않습니다. 팀이 이미 실행하고 있는 MongoDB 및 SQL 데이터베이스와 같은 인터페이스, 같은 연결 목록에 Redis를 표시하므로, 캐시와 그 뒤에 있는 애플리케이션 데이터베이스를 한곳에서 검사할 수 있습니다. Redis 지원은 [Lettuce](https://github.com/redis/lettuce)를 기반으로 하며 다음을 제공합니다.

- `JSON.GET`과 `FT.SEARCH` 같은 모듈 명령을 포함하여 일반적인 디스패치 경로를 통해 모든 명령을 보내는 명령 콘솔과 스크립트 편집기. 명령 도움말, 저장된 스크립트, 각 명령의 응답을 별도로 표시하는 일괄 실행, 명령 기록을 갖추고 있습니다.
- (`KEYS`는 절대 사용하지 않고) `SCAN`으로 키를 검색하고, 선택한 구분자를 기준으로 접두사별로 그룹화하고, 타입이나 값으로 필터링하는 키 브라우저. 큰 값은 전체를 가져오지 않고 페이지 단위로 나눕니다. 리스트와 정렬된 세트는 인덱스 범위로, 해시와 세트는 `HSCAN` / `SSCAN` 커서로 나눕니다. TTL을 표시하고 편집할 수 있으며, `HTTL`을 지원하는 서버에서는 필드별 해시 TTL도 포함됩니다.
- `INFO`, `SLOWLOG GET`, `CLUSTER INFO` / `CLUSTER NODES`에서 만든 서버, 느린 명령, 클러스터 뷰와, 명시적인 상한이 있는 제한된 `SCAN` 샘플에서 집계한 키스페이스 통계.
- 보안 관리: 데이터 플레인 `ACL` 명령을 통한 ACL 사용자와 권한, `requirepass` 변경, REST API를 통한 Redis Enterprise와 Redis Cloud의 사용자 관리.
- TTL을 보존하는 문자열, 해시, 리스트, 세트, 정렬된 세트 키의 키별 JSON 내보내기와 복원. RDB 구문 분석은 범위에 포함되지 않습니다.

일반 TCP나 TLS(`rediss://`, 선택적 클라이언트 인증서 포함)를 통해 독립 실행형 서버, 시드 노드를 통한 클러스터 배포, 마스터 이름과 Sentinel 노드를 통한 Sentinel에 연결합니다. 읽기를 복제본으로 라우팅할 수 있습니다. Valkey, KeyDB, ElastiCache, Azure Cache 같은 Redis 호환 서버에도 같은 방식으로 연결합니다. 명령은 연결할 때 사용한 사용자의 권한을 가지므로, 읽기 전용 접근은 도구가 아니라 Redis ACL에서 설정해야 합니다.

[웹사이트에서 다운로드](https://visualeaf.com/database/redis/)

### LibreDB Studio

[LibreDB Studio](https://github.com/libredb/libredb-studio)는 브라우저에서 실행되는 MIT 라이선스의 자체 호스팅 데이터베이스 GUI로, 컨테이너, Helm 차트, npm 패키지 형태로 연결 대상 데이터베이스 옆에 배포됩니다. 팀이 실행하는 다른 엔진과 같은 인터페이스에 Redis를 표시하므로, 캐시와 그 뒤에 있는 애플리케이션 데이터베이스를 한곳에서 검사할 수 있습니다. Redis 지원은 [`ioredis`](https://github.com/redis/ioredis)를 기반으로 하며 다음을 제공합니다.

- `JSON.GET` 같은 모듈 명령을 포함하여 일반적인 디스패치 경로를 통해 모든 명령을 보내는 명령 콘솔.
- `KEYS`가 아니라 키스페이스의 제한된 샘플에 대한 `SCAN`을 사용하여 접두사별로 키를 그룹화하는 키 브라우저.
- `INFO`, `CLIENT LIST`, `SLOWLOG GET`에서 만든 서버, 클라이언트, 느린 명령 뷰.

암호화되지 않은 연결을 통해 단일 독립 실행형 노드에 연결합니다. 클러스터, Sentinel, TLS는 지원하지 않습니다. 명령은 연결할 때 사용한 사용자의 권한을 가지므로, 읽기 전용 접근은 도구가 아니라 Redis ACL에서 설정해야 합니다.

### Beekeeper Studio

[Beekeeper Studio](https://www.beekeeperstudio.io/db/redis-client/)는 Redis, MongoDB, PostgreSQL, MySQL 등 다양한 데이터베이스를 지원하는 Linux, macOS, Windows용 오픈 소스 데스크톱 데이터베이스 관리자입니다. Redis는 무료 Community Edition에 포함되어 있으며, 앱에서는 Redis 지원을 베타로 표시합니다.

Redis 지원에는 다음이 포함됩니다.

- 자동 완성, 기록, 저장된 명령, 다중 탭 편집을 갖춘 명령 콘솔. 유료 에디션에서는 자연어 질문을 Redis 명령으로 바꿀 수 있는 AI 어시스턴트도 제공합니다.
- ReJSON 모듈을 통한 JSON 문서를 포함하여 값을 탐색, 필터링, 편집하기 위한 스프레드시트 스타일의 키 브라우저.
- 클릭 한 번으로 쿼리 결과를 CSV, Excel, JSON으로 내보내기.

TLS/SSL을 지원하는 Redis 서버 연결을 제공하며, 비밀번호 또는 Redis 6+ ACL에 대한 사용자 이름과 비밀번호로 인증합니다. 독립 실행형 서버만 지원하며, 클러스터, Sentinel, SSH 터널은 지원하지 않습니다. 키 브라우저는 페이지마다 전체 키스페이스에 대해 `SCAN`을 실행하고 각 값을 전체 로드하므로, 큰 데이터베이스는 탐색 속도가 느립니다. 읽기 전용 모드는 도구가 인식하는 쓰기 명령을 차단하고 인식되지 않는 명령은 통과시킵니다.

[웹사이트에서 무료로 다운로드](https://www.beekeeperstudio.io/db/redis-client/)

### Tabularis

[Tabularis](https://github.com/TabularisDB/tabularis)는 Apache 2.0 라이선스를 사용하는 Windows, macOS, Linux용 오픈 소스 데스크톱 SQL 작업 공간입니다. PostgreSQL, MySQL/MariaDB, SQLite는 내장되어 있습니다. Redis는 앱 안에서 설치하는 플러그인(Settings > Available Plugins)으로 추가되므로, Redis 키가 팀이 이미 여는 관계형 데이터베이스와 같은 탐색기, 데이터 그리드, 편집기에 표시됩니다. Rust로 작성된 Redis 플러그인은 다음을 제공합니다.

- 모든 키를 타입, 값 미리 보기, TTL과 함께 나열하는 키 브라우저와, 접두사별로 키를 그룹화하는 가상 테이블.
- 해시, 리스트, 세트, 정렬된 세트, 스트림을 위한 타입별 테이블. 데이터 그리드에서 인라인으로 삽입, 업데이트, 삭제할 수 있습니다.
- `INFO`에서 구문 분석한 서버 통계(버전, 메모리, 클라이언트, 키스페이스)와 구독자 수가 포함된 활성 Pub/Sub 채널 목록.

TCP나 TLS를 통해 단일 노드에 연결하고, 비밀번호 또는 Redis 6+ ACL에 대한 사용자 이름과 비밀번호로 인증하며, 연결 양식에서 논리 데이터베이스 0부터 15까지 선택할 수 있습니다. 클러스터와 Sentinel 검색은 구현되어 있지 않습니다. Go로 작성된 두 번째 읽기 전용 Redis 플러그인도 같은 플러그인 레지스트리에서 사용할 수 있습니다.

[Tabularis 다운로드](https://github.com/TabularisDB/tabularis/releases) · [Redis 플러그인(Rust)](https://github.com/nicholas-papachriston/tabularis-redis-plugin) · [Redis 플러그인(Go)](https://github.com/gzamboni/tabularis-redis-plugin-go)
