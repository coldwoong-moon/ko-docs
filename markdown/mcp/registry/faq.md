<!-- 원문: https://modelcontextprotocol.io/registry/faq | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 자주 묻는 질문

!!! note "Note"

    MCP 레지스트리는 현재 프리뷰 단계입니다. 정식 출시 전에 호환성이 깨지는 변경이나 데이터 초기화가 있을 수 있습니다. 문제가 발생하면 [GitHub](https://github.com/modelcontextprotocol/registry/issues)에 신고해 주세요.

## 일반

### "Official MCP Registry", "MCP Registry", "MCP registry", "MCP Registry API" 등은 어떻게 다른가요?

- "MCP Registry API": MCP 레지스트리가 정의한 [OpenAPI 명세](https://github.com/modelcontextprotocol/registry/blob/main/docs/reference/api/openapi.yaml)를 구현하는 API입니다.
- "Official MCP Registry API": `https://registry.modelcontextprotocol.io`에서 제공하는 REST API이며 MCP Registry API의 상위 집합입니다. OpenAPI 명세는 [https://registry.modelcontextprotocol.io/openapi.yaml](https://registry.modelcontextprotocol.io/openapi.yaml)에서 내려받을 수 있습니다.
- "MCP registry": MCP Registry API를 제공하는 서드파티 서비스입니다.
- "Official MCP Registry"(또는 "The MCP Registry"): `https://registry.modelcontextprotocol.io`에 있는 서비스입니다.

### 서버를 삭제하거나 게시를 취소할 수 있나요?

예, `mcp-publisher status` 명령을 사용해 서버의 상태를 `deleted`로 바꿀 수 있습니다.

```bash
# Delete a specific version
mcp-publisher status --status deleted --message "No longer maintained" \
  io.github.my-username/my-server 1.0.0

# Delete all versions
mcp-publisher status --status deleted --all-versions --message "Project archived" \
  io.github.my-username/my-server
```

삭제된 서버는 기본 API 목록에서 숨겨지지만 `include_deleted=true`를 사용하면 여전히 조회할 수 있습니다. 상태를 다시 `active`로 설정하면 삭제된 서버를 복원할 수 있습니다.

**참고**: 서버 메타데이터는 레지스트리에서 영구적으로 제거되지 않습니다. `deleted` 상태는 서버를 탐색에서 숨기지만 과거 기록은 보존합니다.

### 서버 메타데이터는 어떻게 업데이트하나요?

고유한 버전 문자열을 넣은 새 `server.json`을 제출합니다. 게시된 버전 메타데이터는 변경할 수 없습니다(npm과 비슷합니다).

### 게시할 때 사용자 지정 메타데이터를 추가할 수 있나요?

예, `_meta.io.modelcontextprotocol.registry/publisher-provided` 아래의 사용자 지정 메타데이터는 레지스트리에 게시할 때 보존됩니다. 이를 통해 자신의 게시 과정에 맞는 사용자 지정 메타데이터를 포함할 수 있습니다.

!!! warning "Warning"

    크기 제한은 4KB(JSON 4096바이트)입니다. 이 제한을 초과하면 게시가 실패합니다.

## 문제 신고

### 스팸 서버나 악성 서버를 신고하려면 어떻게 하나요?

1. 기반 패키지 레지스트리(예: NPM, PyPI, DockerHub 등)에 악용 사례로 신고합니다.
2. 레지스트리 저장소에 `Abuse report: `로 시작하는 제목으로 GitHub 이슈를 등록합니다.

### 레지스트리 자체의 보안 취약점을 신고하려면 어떻게 하나요?

[MCP 커뮤니티 SECURITY.md](https://github.com/modelcontextprotocol/.github/blob/main/SECURITY.md)를 따릅니다.
