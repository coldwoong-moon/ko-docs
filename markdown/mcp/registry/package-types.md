<!-- 원문: https://modelcontextprotocol.io/registry/package-types | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP 레지스트리가 지원하는 패키지 유형

!!! note "Note"

    MCP 레지스트리는 현재 프리뷰 단계입니다. 정식 출시 전에 호환성이 깨지는 변경이나 데이터 초기화가 있을 수 있습니다. 문제가 발생하면 [GitHub](https://github.com/modelcontextprotocol/registry/issues)에 신고해 주세요.

# 패키지 유형

MCP 레지스트리는 여러 패키지 유형을 지원하며, 패키지 유형마다 고유한 확인 방법이 있습니다.

## npm 패키지

npm 패키지의 경우 MCP 레지스트리는 현재 npm 공개 레지스트리(`https://registry.npmjs.org`)만 지원합니다.

npm 패키지는 `server.json`에서 `"registryType": "npm"`을 사용합니다. 예를 들면 다음과 같습니다.

```json hl_lines="9" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.username/email-integration-mcp",
  "title": "Email Integration",
  "description": "Send emails and manage email accounts",
  "version": "1.0.0",
  "packages": [
    {
      "registryType": "npm",
      "identifier": "@username/email-integration-mcp",
      "version": "1.0.0",
      "transport": {
        "type": "stdio"
      }
    }
  ]
}
```

### 소유권 확인

MCP 레지스트리는 `package.json`의 `mcpName`을 확인해 npm 패키지의 소유권을 확인합니다. `mcpName` 프로퍼티는 반드시 `server.json`의 서버 이름과 일치해야 합니다(**MUST**). 예를 들면 다음과 같습니다.

```json title="package.json"
{
  "name": "@username/email-integration-mcp",
  "version": "1.0.0",
  "mcpName": "io.github.username/email-integration-mcp"
}
```

## PyPI 패키지

PyPI 패키지의 경우 MCP 레지스트리는 현재 공식 PyPI 레지스트리(`https://pypi.org`)만 지원합니다.

PyPI 패키지는 `server.json`에서 `"registryType": "pypi"`를 사용합니다. 예를 들면 다음과 같습니다.

```json hl_lines="9" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.username/database-query-mcp",
  "title": "Database Query",
  "description": "Execute SQL queries and manage database connections",
  "version": "1.0.0",
  "packages": [
    {
      "registryType": "pypi",
      "identifier": "database-query-mcp",
      "version": "1.0.0",
      "transport": {
        "type": "stdio"
      }
    }
  ]
}
```

### 소유권 확인

MCP 레지스트리는 패키지 README(PyPI에서 패키지 설명이 됩니다)에 `mcp-name: $SERVER_NAME` 문자열이 있는지 확인해 PyPI 패키지의 소유권을 확인합니다. 문자열은 주석에 숨길 수 있지만, `$SERVER_NAME` 부분은 반드시 `server.json`의 서버 이름과 일치해야 합니다(**MUST**). 예를 들면 다음과 같습니다.

```markdown hl_lines="5" title="README.md"
# Database Query MCP Server

This MCP server executes SQL queries and manages database connections.

<!-- mcp-name: io.github.username/database-query-mcp -->
```

`mcp-name:` 토큰 뒤에는 반드시 경계(줄바꿈, 공백, HTML 태그, 주석 닫기 `-->`)가 와야 합니다. 토큰을 별도의 줄이나 `<!-- … -->` 안에 두고, 문장 끝의 마침표(`…/database-query-mcp.`) 같은 뒤따르는 문자에 바로 붙이지 마세요. 붙이면 일치하지 않게 됩니다.

## NuGet 패키지

NuGet 패키지의 경우 MCP 레지스트리는 현재 공식 NuGet 레지스트리(`https://api.nuget.org/v3/index.json`)만 지원합니다.

NuGet 패키지는 `server.json`에서 `"registryType": "nuget"`을 사용합니다. 예를 들면 다음과 같습니다.

```json hl_lines="9" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.username/azure-devops-mcp",
  "title": "Azure DevOps",
  "description": "Manage Azure DevOps work items and pipelines",
  "version": "1.0.0",
  "packages": [
    {
      "registryType": "nuget",
      "identifier": "Username.AzureDevOpsMcp",
      "version": "1.0.0",
      "transport": {
        "type": "stdio"
      }
    }
  ]
}
```

### 소유권 확인

MCP 레지스트리는 패키지 README에 `mcp-name: $SERVER_NAME` 문자열이 있는지 확인해 NuGet 패키지의 소유권을 확인합니다. 문자열은 주석에 숨길 수 있지만, `$SERVER_NAME` 부분은 반드시 `server.json`의 서버 이름과 일치해야 합니다(**MUST**). 예를 들면 다음과 같습니다.

```markdown hl_lines="5" title="README.md"
# Azure DevOps MCP Server

This MCP server manages Azure DevOps work items and pipelines.

<!-- mcp-name: io.github.username/azure-devops-mcp -->
```

`mcp-name:` 토큰 뒤에는 반드시 경계(줄바꿈, 공백, HTML 태그, 주석 닫기 `-->`)가 와야 합니다. 토큰을 별도의 줄이나 `<!-- … -->` 안에 두고, 문장 끝의 마침표(`…/azure-devops-mcp.`) 같은 뒤따르는 문자에 바로 붙이지 마세요. 붙이면 일치하지 않게 됩니다.

## Cargo(Rust) 패키지

Cargo 패키지의 경우 MCP 레지스트리는 현재 공식 crates.io 레지스트리(`https://crates.io`)만 지원합니다.

Cargo 패키지는 `server.json`에서 `"registryType": "cargo"`를 사용합니다. 예를 들면 다음과 같습니다.

```json hl_lines="9" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.username/widget-mcp",
  "title": "Widget",
  "description": "Rust-native MCP server",
  "version": "0.3.0",
  "packages": [
    {
      "registryType": "cargo",
      "identifier": "widget-mcp",
      "version": "0.3.0",
      "transport": {
        "type": "stdio"
      }
    }
  ]
}
```

### 런타임 모델

Cargo의 런타임 모델은 npm/PyPI/NuGet과 다릅니다. `cargo install <crate>`는 컴파일된 바이너리를 PATH에 있는 `~/.cargo/bin`에 배치하며, 그 뒤 MCP 클라이언트는 이름으로 바이너리를 직접 호출합니다. `npx`(npm), `uvx`(PyPI), `dnx`(NuGet, .NET 10 SDK Preview 6 이상)에 해당하는 호출별 러너는 없습니다. 설치는 한 번만 하고 실행은 바이너리 이름으로 합니다. 위의 Cargo 예시에서 `runtimeHint`를 의도적으로 생략한 이유가 이것입니다.

Rust MCP 작성자에게는 두 가지 일급 배포 경로가 있습니다.

- **Cargo(`registryType: cargo`)**: crates.io를 통해 소스로 배포합니다. 최종 사용자가 `cargo install`을 실행하려면 Rust 툴체인(`rustup`)이 필요합니다. Rust 생태계의 관용적인 방식이며 Rust CLI가 일반적으로 게시되는 방식과 일치합니다.
- **MCPB(`registryType: mcpb`)**: 미리 빌드된 바이너리를 GitHub나 GitLab 릴리스를 통해 배포합니다. 최종 사용자에게 툴체인이 필요하지 않습니다. "Rust 툴체인이 필요 없음"이 우선이라면 적합한 선택입니다.

두 경로 모두 지원되며 선택은 작성자의 몫입니다. Cargo를 네이티브로 지원하는 이유는 소스 배포를 선호하는 Rust 작성자가 MCPB 바이너리 패키징이라는 우회 방법을 강요받지 않게 하기 위해서입니다.

### 소유권 확인

MCP 레지스트리는 패키지 README(HTML로 렌더링되어 crates.io의 정적 CDN에서 제공됩니다)에 `mcp-name: $SERVER_NAME` 문자열이 있는지 확인해 Cargo 패키지의 소유권을 확인합니다. `$SERVER_NAME` 부분은 반드시 `server.json`의 서버 이름과 일치해야 합니다(**MUST**). 예를 들면 다음과 같습니다.

```markdown hl_lines="5" title="README.md"
# Widget MCP Server

A Rust-native MCP server for widget operations.

- MCP Registry name: `mcp-name: io.github.username/widget-mcp`
```

**Cargo에서 주의할 점:** README를 렌더링할 때 HTML 주석을 유지하는 PyPI, NuGet과 달리, **crates.io는 markdown→HTML 변환 중에 HTML 주석을 제거합니다**. PyPI/NuGet에서 동작하는 `<!-- mcp-name: ... -->` 형태의 숨긴 주석은 **cargo에서는 동작하지 않습니다**. 검사기가 살펴보는 렌더링된 HTML에 토큰이 나타나지 않기 때문입니다. Cargo 작성자는 반드시 `mcp-name:` 토큰을 눈에 보이는 마크다운 텍스트로 포함해야 합니다. Links 절에 간단한 글머리 기호 항목으로 넣는 방식을 권장합니다.

## Docker/OCI 이미지

Docker/OCI 이미지의 경우 MCP 레지스트리는 현재 다음을 지원합니다.

- Docker Hub(`docker.io`)
- GitHub Container Registry(`ghcr.io`)
- Quay.io(`quay.io`)
- Google Artifact Registry(모든 `*.pkg.dev` 도메인)
- Azure Container Registry(`*.azurecr.io`)
- Microsoft Container Registry(`mcr.microsoft.com`)

Docker/OCI 이미지는 `server.json`에서 `"registryType": "oci"`를 사용합니다. 예를 들면 다음과 같습니다.

```json hl_lines="9" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.username/kubernetes-manager-mcp",
  "title": "Kubernetes Manager",
  "description": "Deploy and manage Kubernetes resources",
  "version": "1.0.0",
  "packages": [
    {
      "registryType": "oci",
      "identifier": "docker.io/yourusername/kubernetes-manager-mcp:1.0.0",
      "transport": {
        "type": "stdio"
      }
    }
  ]
}
```

`identifier`의 형식은 `registry/namespace/repository:tag`입니다. 예를 들면 `docker.io/user/app:1.0.0`, `ghcr.io/user/app:1.0.0`, `quay.io/myorg/my-mcp-server:1.0.0`입니다. 태그는 다이제스트로 지정할 수도 있습니다.

### 소유권 확인

MCP 레지스트리는 `io.modelcontextprotocol.server.name` 어노테이션을 확인해 Docker/OCI 이미지의 소유권을 확인합니다. `io.modelcontextprotocol.server.name` 어노테이션의 값은 반드시 `server.json`의 서버 이름과 일치해야 합니다(**MUST**). 예를 들면 다음과 같습니다.

```dockerfile title="Dockerfile"
LABEL io.modelcontextprotocol.server.name="io.github.username/kubernetes-manager-mcp"
```

## MCPB 패키지

MCPB 패키지의 경우 MCP 레지스트리는 현재 GitHub 또는 GitLab 릴리스로 호스팅되는 MCPB 아티팩트를 지원합니다.

MCPB 패키지는 `server.json`에서 `"registryType": "mcpb"`를 사용합니다. 예를 들면 다음과 같습니다.

```json hl_lines="9" title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.username/image-processor-mcp",
  "title": "Image Processor",
  "description": "Process and transform images with various filters",
  "version": "1.0.0",
  "packages": [
    {
      "registryType": "mcpb",
      "identifier": "https://github.com/username/image-processor-mcp/releases/download/v1.0.0/image-processor.mcpb",
      "fileSha256": "fe333e598595000ae021bd27117db32ec69af6987f507ba7a63c90638ff633ce",
      "transport": {
        "type": "stdio"
      }
    }
  ]
}
```

### 확인

MCPB 패키지 URL(`server.json`의 `identifier`)은 "mcp" 문자열을 반드시 포함해야 합니다(**MUST**). `.mcpb` 파일 확장자의 일부로 들어 있어도 되고 저장소 이름에 들어 있어도 됩니다.

`server.json`의 패키지 메타데이터는 MCPB 아티팩트의 SHA-256 해시를 담은 `fileSha256` 프로퍼티를 반드시 포함해야 합니다(**MUST**). 해시는 `openssl` 명령으로 계산할 수 있습니다.

```bash
openssl dgst -sha256 image-processor.mcpb
```

MCP 레지스트리는 이 해시를 검증하지 않습니다. 하지만 MCP 클라이언트는 파일 무결성을 보장하기 위해 설치 전에 해시를 **검증합니다**. 다운스트림 레지스트리도 자체 검증을 구현할 수 있습니다.
