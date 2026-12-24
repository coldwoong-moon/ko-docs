<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/learn/versioning | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 버전 관리

Model Context Protocol은 `YYYY-MM-DD` 형식의 문자열 기반 버전 식별자를 사용하며, 이는 하위 호환되지 않는 변경이 마지막으로 이루어진 날짜를 나타냅니다.

!!! info "Info"

    변경 사항이 하위 호환성을 유지하는 한, 프로토콜이 업데이트되어도 프로토콜 버전은 올라가지 *않습니다*. 이를 통해 상호운용성을 유지하면서 점진적으로 개선할 수 있습니다.

## 리비전

리비전은 다음과 같이 표시될 수 있습니다.

- **초안(Draft)**: 작업 중인 명세로, 아직 사용할 준비가 되지 않았습니다.
- **현재(Current)**: 현재 프로토콜 버전으로, 사용할 준비가 되었으며 하위 호환되는 변경이 계속 반영될 수 있습니다.
- **최종(Final)**: 과거의 완성된 명세로, 더 이상 변경되지 않습니다.

**현재** 프로토콜 버전은 [**2026-07-28**](../../../specification/2026-07-28/index.md)입니다.

## 기능 상태

명세의 개별 기능은 [기능 수명 주기 및 사용 중단 정책](https://modelcontextprotocol.io/community/feature-lifecycle)에 따라 **사용 중단(Deprecated)** 으로 추가 표시될 수 있습니다. 해당 기능은 명세의 일부로 남아 있지만 제거될 예정이라는 뜻입니다. 사용 중단된 기능은 마이그레이션 경로를 문서화하며(또는 필요하지 않다고 명시하며), 최소 12개월 동안, 또는 정책의 [신속 제거 예외](https://modelcontextprotocol.io/community/feature-lifecycle#expedited-removal)에 해당하면 최소 90일 동안 명세에 남아 있습니다. 그 이후에는 제거 대상이 될 수 있고, 향후 리비전에서 **제거(Removed)** 될 수 있습니다.

현재 사용 중단 상태인 기능은 [사용 중단된 기능 목록](../../../specification/2026-07-28/deprecated.md)에 나열되어 있습니다.

## 협상

모든 요청은 [`_meta`](../../../specification/2026-07-28/basic/index.md#_meta) 필드의 `io.modelcontextprotocol/protocolVersion` 키를 통해 사용하는 프로토콜 버전을 선언하며, 서버는 각 요청을 독립적으로 수락하거나 거부합니다. Streamable HTTP에서는 같은 값이 [`MCP-Protocol-Version` 헤더](../../../specification/2026-07-28/basic/transports/streamable-http.md#protocol-version-header)에도 담깁니다. 클라이언트와 서버는 여러 프로토콜 버전을 동시에 지원할 수 있습니다(**MAY**).

서버가 요청된 버전을 지원하지 않으면, 지원하는 버전을 나열한 [`UnsupportedProtocolVersionError`](../../../specification/2026-07-28/basic/versioning.md#protocol-version-negotiation)로 응답합니다. 그러면 클라이언트는 서로 지원하는 버전으로 요청을 다시 시도하거나, 그런 버전이 없으면 사용자에게 오류를 표시할 수 있습니다.

버전을 미리 선택하려는 클라이언트는 서버가 지원하는 프로토콜 버전, 지원 기능, 신원을 한 번의 요청으로 반환하는 필수 RPC인 [`server/discover`](../../../specification/2026-07-28/server/discover.md)를 호출할 수 있습니다. 호출은 선택 사항입니다. 클라이언트는 어떤 요청이든 바로 보내고 버전 오류가 돌아오면 그때 처리해도 됩니다.

핸드셰이크 기반 프로토콜 리비전(`2025-11-25` 및 이전)을 구현하는 서버 및 클라이언트와의 상호운용성에 대해서는 [하위 호환성](../../../specification/2026-07-28/basic/versioning.md#backward-compatibility-with-initialization-based-versions)을 참고하세요.
