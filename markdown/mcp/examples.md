<!-- 원문: https://modelcontextprotocol.io/examples | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 예제 서버

예제 서버와 구현 목록

이 페이지에서는 프로토콜의 기능과 다재다능함을 보여 주는 다양한 Model Context Protocol(MCP) 서버를 소개합니다. 이 서버들을 사용하면 대규모 언어 모델(LLM)이 도구와 데이터 소스에 안전하게 접근할 수 있습니다.

## 레퍼런스 구현

다음 공식 레퍼런스 서버는 핵심 MCP 기능과 SDK 사용법을 보여 줍니다.

### 현재 레퍼런스 서버

- **[Everything](https://github.com/modelcontextprotocol/servers/tree/main/src/everything)** - 프롬프트, 리소스, 도구가 있는 레퍼런스/테스트 서버
- **[Fetch](https://github.com/modelcontextprotocol/servers/tree/main/src/fetch)** - 효율적인 LLM 사용을 위한 웹 콘텐츠 가져오기와 변환
- **[Filesystem](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem)** - 접근 제어를 설정할 수 있는 안전한 파일 작업
- **[Git](https://github.com/modelcontextprotocol/servers/tree/main/src/git)** - Git 저장소를 읽고, 검색하고, 조작하는 도구
- **[Memory](https://github.com/modelcontextprotocol/servers/tree/main/src/memory)** - 지식 그래프 기반 지속 메모리 시스템
- **[Sequential Thinking](https://github.com/modelcontextprotocol/servers/tree/main/src/sequentialthinking)** - 사고 순서를 통한 역동적이고 성찰적인 문제 해결
- **[Time](https://github.com/modelcontextprotocol/servers/tree/main/src/time)** - 시간과 시간대 변환 기능

### 추가 예제 서버(보관됨)

더 이상 활발히 유지 관리되지 않는 보관된 예제 서버는 [servers-archived 저장소](https://github.com/modelcontextprotocol/servers-archived)에서 볼 수 있습니다.

이는 과거 참고용으로만 제공됩니다.

## 더 많은 서버

회사와 커뮤니티 구성원이 게시한 서버는 [registry.modelcontextprotocol.io](https://registry.modelcontextprotocol.io/)의 MCP Registry에서 볼 수 있습니다.

## 시작하기

### 레퍼런스 서버 사용하기

TypeScript 기반 서버는 `npx`로 직접 사용할 수 있습니다.

```bash
npx -y @modelcontextprotocol/server-memory@2.2.2
```

Python 기반 서버는 `uvx`(권장)나 `pip`로 사용할 수 있습니다.

```bash
# Using uvx
uvx mcp-server-git@2026.11.27

# Using pip
pip install mcp-server-git==2026.11.27
python -m mcp_server_git
```

위와 같이 항상 정확한 버전을 지정하세요. 패키지의 npm 또는 PyPI 페이지에서 현재 버전을 확인하고, 보안 수정이 릴리스되면 고정 버전을 업데이트하세요. 고정은 패키지의 의존성에는 적용되지 않습니다. [로컬 서버 보안](docs/2026-07-28/tutorials/security/local-server-security.md#check-provenance-before-you-install)을 참고하세요.

### Claude에서 설정하기

Claude에서 MCP 서버를 사용하려면 설정에 추가하세요.

```json
{
  "mcpServers": {
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory@2.2.2"],
      "env": {
        "MEMORY_FILE_PATH": "/path/to/memory.jsonl"
      }
    },
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem@2.4.1",
        "/path/to/allowed/files"
      ]
    }
  }
}
```

## 추가 자료

MCP 커뮤니티에 참여하려면 [GitHub 토론](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions)을 방문하세요.
