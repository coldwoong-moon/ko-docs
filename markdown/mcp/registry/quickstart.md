<!-- 원문: https://modelcontextprotocol.io/registry/quickstart | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 빠른 시작: MCP 레지스트리에 MCP 서버 게시하기

!!! note "Note"

    MCP 레지스트리는 현재 프리뷰 단계입니다. 정식 출시 전에 호환성이 깨지는 변경이나 데이터 초기화가 있을 수 있습니다. 문제가 발생하면 [GitHub](https://github.com/modelcontextprotocol/registry/issues)에 신고해 주세요.

이 튜토리얼에서는 공식 `mcp-publisher` CLI 도구를 사용해 TypeScript로 작성한 MCP 서버를 MCP 레지스트리에 게시하는 방법을 설명합니다.

!!! note "Note"

    npm이 아닌 패키지(PyPI, NuGet, OCI, MCPB)를 게시하는 경우 전체 흐름은 같지만 [1단계](#step-1-add-verification-information-to-the-package)의 소유권 확인 절차가 패키지 유형마다 다릅니다. 해당 패키지에 적용되는 확인 메커니즘은 [패키지 유형](package-types.md)에서 살펴본 다음, 여기로 돌아와 나머지 단계를 진행하세요.

## 원격 전용 서버

MCP 서버를 공개 원격 엔드포인트에서만 제공한다면 패키지 없이 메타데이터를 게시할 수 있습니다. Node.js와 npm 사전 요구 사항, 1~2단계를 건너뛰고 [3단계](#step-3-install-mcp-publisher)부터 진행합니다. `server.json`에는 `remotes` 항목이 반드시 있어야 하며 `packages`는 생략할 수 있습니다.

```json title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.my-username/weather",
  "title": "Weather",
  "description": "A remote MCP server for weather information.",
  "repository": {
    "url": "https://github.com/my-username/mcp-weather-server",
    "source": "github"
  },
  "version": "1.0.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://weather.example.com/mcp"
    }
  ]
}
```

원격 URL은 반드시 공개적으로 접근할 수 있어야 합니다. 트랜스포트, URL 변수, 헤더 옵션은 [원격 서버 게시하기](remote-servers.md)를 참고하세요.

어떤 인증 방법을 사용하든 레지스트리는 `name`에 있는 네임스페이스를 통제하고 있는지 확인합니다. 원격 URL을 통제하고 있는지는 확인하지 않습니다. 자세한 내용은 [소유권 확인](remote-servers.md#ownership-verification)을 참고하세요.

## 사전 준비 사항

- **Node.js**: 이 튜토리얼은 MCP 서버가 TypeScript로 작성되었다고 가정합니다.
- **npm 계정(패키지 기반 서버만 해당)**: MCP 레지스트리는 메타데이터만 호스팅하고 아티팩트는 호스팅하지 않습니다. 패키지 기반 MCP 서버를 MCP 레지스트리에 게시하기 전에 패키지를 npm에 게시하므로 [npm](https://www.npmjs.com) 계정이 필요합니다.
- **GitHub 계정**: MCP 레지스트리는 [여러 인증 방법](authentication.md)을 지원합니다. 이 튜토리얼에서는 간단히 GitHub 기반 인증을 사용하므로 [GitHub](https://github.com/) 계정이 필요합니다.

TypeScript로 작성한 MCP 서버가 없다면 [`modelcontextprotocol/quickstart-resources` 저장소](https://github.com/modelcontextprotocol/quickstart-resources)에서 `weather-server-typescript` 서버를 복사해 이 튜토리얼을 따라 할 수 있습니다.

```bash
git clone --depth 1 https://github.com/modelcontextprotocol/quickstart-resources.git
cp -r quickstart-resources/weather-server-typescript .
rm -rf quickstart-resources
cd weather-server-typescript
```

그리고 자신의 정보에 맞게 `package.json`을 편집합니다.

```diff title="package.json"
 {
-  "name": "mcp-quickstart-ts",
-  "version": "1.0.0",
+  "name": "@my-username/mcp-weather-server",
+  "version": "1.0.1",
   "main": "index.js",
```

```diff title="package.json"
   "license": "ISC",
-  "description": "",
+  "repository": {
+    "type": "git",
+    "url": "https://github.com/my-username/mcp-weather-server.git"
+  },
+  "description": "An MCP server for weather information.",
   "devDependencies": {
```

## 1단계: 패키지에 확인 정보 추가하기

MCP 레지스트리는 서버의 기반 패키지가 메타데이터와 일치하는지 확인합니다. npm 패키지의 경우 `package.json`에 `mcpName` 프로퍼티를 추가해야 합니다.

```diff title="package.json"
 {
   "name": "@my-username/mcp-weather-server",
   "version": "1.0.1",
+  "mcpName": "io.github.my-username/weather",
   "main": "index.js",
```

`mcpName`의 값이 MCP 레지스트리에서 서버의 이름이 됩니다.

GitHub 기반 인증을 사용할 것이므로 `mcpName`은 **반드시** `io.github.my-username/`으로 시작해야 합니다.

## 2단계: 패키지 게시하기

MCP 레지스트리는 메타데이터만 호스팅하고 아티팩트는 호스팅하지 않으므로, 서버를 MCP 레지스트리에 게시하기 전에 패키지를 반드시 npm에 게시해야 합니다.

배포 파일이 빌드되어 있는지 확인합니다.

```bash
# Install dependencies
npm install

# Build the distribution files
npm run build
```

그런 다음 npm의 [게시 가이드](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages)를 따릅니다. 특히 다음 명령을 실행해야 할 가능성이 큽니다.

```bash
# If necessary, authenticate to npm
npm adduser

# Publish the package
npm publish --access public
```

https://www.npmjs.com/package/@my-username/mcp-weather-server 와 같은 npm URL을 방문해 패키지가 게시되었는지 확인할 수 있습니다.

## 3단계: `mcp-publisher` 설치하기

미리 빌드된 바이너리나 [Homebrew](https://brew.sh)를 사용해 `mcp-publisher` CLI 도구를 설치합니다.

=== "macOS/Linux"

    ```bash
    curl -L "https://github.com/modelcontextprotocol/registry/releases/latest/download/mcp-publisher_$(uname -s | tr '[:upper:]' '[:lower:]')_$(uname -m | sed 's/x86_64/amd64/;s/aarch64/arm64/').tar.gz" | tar xz mcp-publisher && sudo mv mcp-publisher /usr/local/bin/
    ```

=== "Windows"

    ```powershell
    $arch = if ([System.Runtime.InteropServices.RuntimeInformation]::ProcessArchitecture -eq "Arm64") { "arm64" } else { "amd64" }; Invoke-WebRequest -Uri "https://github.com/modelcontextprotocol/registry/releases/latest/download/mcp-publisher_windows_$arch.tar.gz" -OutFile "mcp-publisher.tar.gz"; tar xf mcp-publisher.tar.gz mcp-publisher.exe; rm mcp-publisher.tar.gz
    # Move mcp-publisher.exe to a directory in your PATH
    ```

=== "Homebrew"

    ```bash
    brew install mcp-publisher
    ```

다음을 실행해 `mcp-publisher`가 올바르게 설치되었는지 확인합니다.

```bash
mcp-publisher --help
```

다음과 같은 출력이 표시됩니다.

```text title="Output"
MCP Registry Publisher Tool

Usage:
  mcp-publisher <command> [arguments]

Commands:
  init          Create a server.json file template
  login         Authenticate with the registry
  logout        Clear saved authentication
  publish       Publish server.json to the registry
  status        Update the status of a server version
  validate      Validate server.json without publishing

Use 'mcp-publisher <command> --help' for more information about a command.
```

## 4단계: `server.json` 만들기

`mcp-publisher init` 명령은 프로젝트에서 가져온 일부 정보를 담은 `server.json` 템플릿 파일을 생성할 수 있습니다.

레지스트리는 `description` 필드를 100자로 제한합니다. 설명은 서버가 하는 일에 집중해 작성하세요. 이보다 긴 설명은 유효성 검사에 실패합니다.

서버 프로젝트 디렉터리에서 `mcp-publisher init`을 실행합니다.

```bash
mcp-publisher init
```

생성된 `server.json` 파일을 열면 다음과 같은 내용이 표시됩니다.

```json title="server.json"
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.my-username/weather",
  "description": "An MCP server for weather information.",
  "repository": {
    "url": "https://github.com/my-username/mcp-weather-server",
    "source": "github"
  },
  "version": "1.0.1",
  "packages": [
    {
      "registryType": "npm",
      "identifier": "@my-username/mcp-weather-server",
      "version": "1.0.1",
      "transport": {
        "type": "stdio"
      },
      "environmentVariables": [
        {
          "description": "Your API key for the service",
          "isRequired": true,
          "format": "string",
          "isSecret": true,
          "name": "YOUR_API_KEY"
        }
      ]
    }
  ]
}
```

필요에 따라 내용을 편집합니다.

```diff title="server.json"
 {
   "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
   "name": "io.github.my-username/weather",
   "description": "An MCP server for weather information.",
   "repository": {
     "url": "https://github.com/my-username/mcp-weather-server",
     "source": "github"
   },
   "version": "1.0.1",
   "packages": [
     {
       "registryType": "npm",
       "identifier": "@my-username/mcp-weather-server",
       "version": "1.0.1",
       "transport": {
         "type": "stdio"
-      },
-      "environmentVariables": [
-        {
-          "description": "Your API key for the service",
-          "isRequired": true,
-          "format": "string",
-          "isSecret": true,
-          "name": "YOUR_API_KEY"
-        }
-      ]
+      }
     }
   ]
 }
```

`server.json`의 `name` 프로퍼티는 **반드시** `package.json`의 `mcpName` 프로퍼티와 일치해야 합니다.

!!! note "Note"

    [원격 전용 서버](#remote-only-servers)의 경우에도 `mcp-publisher init`은 `packages` 항목을 생성합니다. 위의 원격 전용 예시처럼 `packages` 배열을 `remotes` 배열로 바꿉니다.

## 5단계: MCP 레지스트리에 인증하기

이 튜토리얼에서는 GitHub 기반 인증으로 MCP 레지스트리에 인증합니다.

`mcp-publisher login` 명령을 실행해 인증을 시작합니다.

```bash
mcp-publisher login github
```

다음과 같은 출력이 표시됩니다.

```text title="Output"
Logging in with github...

To authenticate, please:
1. Go to: https://github.com/login/device
2. Enter code: ABCD-1234
3. Authorize this application
Waiting for authorization...
```

링크를 방문해 안내를 따르고, 터미널에 출력된 인증 코드(예: 위 출력의 `ABCD-1234`)를 입력합니다. 완료한 뒤 터미널로 돌아가면 다음과 같은 출력이 표시됩니다.

```text title="Output"
Successfully authenticated!
✓ Successfully logged in
```

## 6단계: MCP 레지스트리에 게시하기

마지막으로 `mcp-publisher publish` 명령을 사용해 서버를 MCP 레지스트리에 게시합니다.

```bash
mcp-publisher publish
```

다음과 같은 출력이 표시됩니다.

```text title="Output"
Publishing to https://registry.modelcontextprotocol.io...
✓ Successfully published
✓ Server io.github.my-username/weather version 1.0.1
```

MCP 레지스트리 API로 서버를 검색해 게시되었는지 확인할 수 있습니다.

```bash
curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.my-username/weather"
```

검색 결과 JSON에 서버의 메타데이터가 표시됩니다.

```text title="Output"
{"servers":[{ ... "name":"io.github.my-username/weather" ... }]}
```

## 문제 해결

| 오류 메시지 | 조치 |
| --- | --- |
|"Registry validation failed for package"|패키지 유형에 필요한 소유권 확인 표식이 패키지에 포함되어 있는지 확인합니다. npm에서는 `package.json`의 `mcpName`이고, PyPI와 NuGet에서는 패키지 README에 있는 `mcp-name: <server-name>` 줄(또는 HTML 주석)입니다. 다른 유형은 [패키지 유형](package-types.md)을 참고하세요.|
|"Invalid or expired Registry JWT token"|`mcp-publisher login github`를 실행해 다시 인증합니다.|
|"You do not have permission to publish this server"|인증 방법이 서버의 네임스페이스 형식과 맞지 않습니다. GitHub 인증을 사용하면 서버 이름이 반드시 `io.github.your-username/`으로 시작해야 합니다.|

## 다음 단계

- [다른 패키지 유형 지원](package-types.md)을 알아봅니다.
- [원격 서버 지원](remote-servers.md)을 알아봅니다.
- 서버 이름 접두사에 사용자 지정 도메인을 쓸 수 있게 해 주는 [DNS 인증](authentication.md#dns-authentication) 등 [다른 인증 방법을 사용](authentication.md)하는 방법을 알아봅니다.
- [GitHub Actions로 게시를 자동화](github-actions.md)하는 방법을 알아봅니다.
