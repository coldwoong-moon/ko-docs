<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/deprecated | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 사용 중단된 기능

이 페이지는 [기능 수명 주기 및 사용 중단 정책](https://modelcontextprotocol.io/community/feature-lifecycle)([SEP-2596](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2596))에 따라 현재 **사용 중단** 상태인 명세 기능의 레지스트리입니다.

사용 중단된 기능은 여전히 명세의 일부이지만 제거될 예정입니다. 새 구현에서는 이를 채택하지 않는 것이 좋으며(**SHOULD NOT**), 기존 구현은 기능의 최초 제거 가능 시점 전에 마이그레이션하는 것이 좋습니다(**SHOULD**). 최초 제거 가능 시점은 기능을 제거할 *자격*이 생기는 때를 나타냅니다. 실제 제거는 릴리스 준비 중에 핵심 유지 관리자가 결정하며 더 늦어질 수 있습니다.

이 레지스트리는 규범적 기록인 기능별 사용 중단 공지 및 변경 로그 항목과 일관되게 유지되는 파생 보기입니다.

## 사용 중단

| 기능 | 사용 중단 SEP | 사용 중단된 버전 | 마이그레이션 경로 | 최초 제거 가능 시점 |
| --- | --- | --- | --- | --- |
| [루트](client/roots.md) | [SEP-2577](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2577) | `2026-07-28` | 도구 매개변수, 리소스 URI, 서버 설정으로 디렉터리나 파일 전달하기 | 2027-07-28 이후에 릴리스되는 첫 번째 리비전 |
| [샘플링](client/sampling.md) | [SEP-2577](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2577) | `2026-07-28` | LLM 제공자 API와 직접 통합하기 | 2027-07-28 이후에 릴리스되는 첫 번째 리비전 |
| [로깅](server/utilities/logging.md) | [SEP-2577](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2577) | `2026-07-28` | stdio 트랜스포트에서는 `stderr`에 기록하고, 관측 가능성에는 [OpenTelemetry](https://opentelemetry.io/) 사용하기 | 2027-07-28 이후에 릴리스되는 첫 번째 리비전 |
| [동적 클라이언트 등록](basic/authorization/client-registration.md#dynamic-client-registration) | [PR #2858](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2858) | `2026-07-28` | [클라이언트 ID 메타데이터 문서](basic/authorization/client-registration.md#client-id-metadata-documents) | 2027-07-28 이후에 릴리스되는 첫 번째 리비전 |
| `includeContext: "thisServer"` / `"allServers"`([샘플링](client/sampling.md#capabilities)) | [SEP-2596](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2596) | `2025-11-25` | 필드를 생략하거나 `"none"` 사용하기 | 샘플링을 따름([SEP-2577](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2577)) |
| [HTTP+SSE 트랜스포트](https://modelcontextprotocol.io/specification/2024-11-05/basic/transports#http-with-sse) | [SEP-2596](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2596) | `2025-03-26` | [Streamable HTTP](basic/transports/streamable-http.md) | SEP-2596이 Final에 도달한 뒤 3개월 |

HTTP+SSE 트랜스포트와 `includeContext` 값은 수명 주기 정책이 생기기 전에 이미 사용 중단된 것으로 설명되어 있었습니다. SEP-2596은 [전환 조항](https://modelcontextprotocol.io/community/feature-lifecycle)에 따라 이를 사용 중단 상태로 재분류합니다.

## 제거됨

이 정책에 따라 제거된 기능은 아직 없습니다. 사용 중단된 기능이 제거되면 해당 행은 제거를 기록한 변경 로그 항목의 링크와 함께 이 섹션으로 이동합니다.
