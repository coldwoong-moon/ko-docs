<!-- 원문: https://docs.docker.com/ai-governance/organization/policies/mcp/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 조직 MCP 접근 정책

**구독:** AI Governance<br>
**대상:** 관리자

MCP 접근 정책을 사용하면 조직 관리자가 개발자가 등록할 수 있는 Model Context Protocol(MCP) 서버와 에이전트가 Docker의 MCP 게이트웨이를 통해 할 수 있는 작업을 제어할 수 있습니다. 이 정책을 사용해 신뢰할 수 있는 서버를 승인하고, 서버에 대한 접근을 철회하고, 도구 호출에 승인을 요구하고, 호스트에서 실행되는 서버를 제한하세요. MCP 서버를 등록하고 샌드박스에 연결하려면 [MCP 게이트웨이](../../../sandboxes-cli/mcp-gateway.md)를 참고하세요.

MCP 접근 정책은 서버 등록과 Docker의 MCP 게이트웨이가 처리하는 요청에만 적용됩니다. 에이전트나 MCP 클라이언트가 샌드박스 내부에서 직접 구성하고 연결하는 MCP 서버는 관리하지 않습니다. 원격 MCP 서버에 대한 직접 연결은 샌드박스의 아웃바운드 트래픽이므로, 샌드박스가 서버에 접근할 수 있는지는 [조직 네트워크 접근 정책](network.md)이 결정합니다. 두 경로를 통한 접근을 모두 막으려면 MCP 접근 정책에서 서버를 차단하고 네트워크 접근 정책에서 서버의 네트워크 목적지를 차단하세요.

개발자는 로컬 정책으로 MCP 활동을 제한할 수 없습니다. 강제된 조직 정책이 없으면 게이트웨이는 Cedar 정책을 평가하지 않고 모든 MCP 활동을 허용합니다. 자세한 내용은 [조직 정책과 로컬 및 키트 규칙의 관계](index.md#how-organization-policy-relates-to-local-and-kit-rules)를 참고하세요.

MCP 정책은 Cedar로 작성합니다. Docker는 구문에서 사용하는 `MCP` 네임스페이스를 정의하며, 여기에는 일치시킬 수 있는 작업, 리소스 유형, 어트리뷰트, 승인 어노테이션이 포함됩니다. 이 페이지의 예제는 일반적인 접근 패턴을 다룹니다. 모든 작업과 어트리뷰트는 [MCP 정책 레퍼런스](../../reference/mcp-policy.md)를, Cedar 구문은 [Cedar 문서](https://docs.cedarpolicy.com/)를 참고하세요. [AI Governance API](https://docs.docker.com/reference/api/ai-governance/)로 정책을 관리하는 경우, MCP 정책은 구문이 별도의 규칙이 아니라 정책 텍스트의 일부인 `cedar_v1` 정책입니다.

이 페이지에서는 MCP 정책이 적용되는 위치, 허용 목록과 차단 목록 중에서 선택하는 방법, 일반적인 작업을 위한 예제 정책, 변경 사항이 언제 개발자에게 적용되는지 설명합니다. MCP 접근 정책을 만들고 범위를 설정하려면 [조직 정책 생성 및 관리](create-manage.md)를 참고하세요.

## MCP 정책이 적용되는 위치

MCP 정책은 서버 수명 주기의 두 지점에서 적용됩니다. 한 지점에 대한 규칙이 다른 지점을 자동으로 관리하지는 않습니다.

| 관리자의 결정                                       | 평가 지점                                     | 일치 기준                                                       |
| --------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------- |
| 서버를 등록할 수 있는지 여부                        | 개발자가 `sbx mcp add`를 실행할 때            | 등록된 이름과 `identityURL` 같은 해석된 서버 어트리뷰트         |
| 에이전트가 MCP 게이트웨이를 통해 할 수 있는 작업    | 게이트웨이가 관리 대상 요청을 처리할 때       | 등록된 서버 이름, 도구 어노테이션, 리소스 URI 또는 프롬프트 이름 |

등록 규칙은 개발자가 서버를 등록할 때 적용됩니다. 향후 등록에만 영향을 주므로, 저장된 등록을 제거하거나 기존 등록이 `sbx mcp load`로 로드되는 것을 막지 않습니다.

사용 시점 규칙은 이미 등록되었거나 로드된 서버의 도구 호출, 리소스 읽기, 프롬프트 가져오기에 적용됩니다. 이 규칙은 아무것도 숨기지 않습니다. 등록은 저장된 상태로 유지되며, 도구 및 리소스 목록에는 에이전트가 사용하려고 하면 정책이 거부하는 항목이 계속 표시될 수 있습니다.

서버 이름은 개발자가 서버를 등록할 때 정합니다. 등록 규칙은 그 이름을 해석된 서버 ID와 함께 일치시킬 수 있습니다. 사용 시점에는 도구, 리소스, 프롬프트가 등록된 이름에 연결되므로, 기존 서버에 대한 규칙은 그 서버가 등록된 모든 이름과 일치해야 합니다.

`mcp-add`, `code-mode`, OAuth 인증 도우미 같은 기본 제공 게이트웨이 도구도 사용 시점에 관리됩니다. 이들은 등록된 서버의 도구가 아니라 `MCP::Primordial` 리소스입니다. 자세한 내용은 [기본 제공 게이트웨이 도구](../../../sandboxes-cli/mcp-gateway.md#built-in-gateway-tools)를 참고하세요.

## 허용 목록 및 차단 목록 정책

개발자에게 조직 정책이 강제되면, 등록과 관리 대상 MCP 요청은 일치하는 `permit`이 허용하지 않는 한 거부됩니다. 일치하는 `forbid`는 `@requireApproval`이 있는 permit을 포함한 모든 `permit`보다 우선합니다.

허용 목록 정책에는 permit을 사용하세요. 명시적으로 제한한 것을 제외한 MCP 활동을 허용하는 차단 목록 정책은 작업을 지정하지 않은 permit으로 시작하세요.

```plaintext
permit (principal, action, resource);
```

이 구문은 Cedar 평가에 도달하는 모든 MCP 작업을 허용합니다. 정책이 강제해야 하는 제한마다 `forbid` 구문을 추가하세요.

Cedar에서 사용자, 팀, 테넌트, 역할을 일치시킬 필요는 없습니다. 정책의 조직 또는 팀 범위가 적용 대상을 결정하고 주체(principal)를 제공합니다.

## 예제 정책

다음 정책은 MCP 서버를 승인, 확인, 철회, 제한하는 일반적인 방법을 보여 줍니다. 하나의 정책으로 결합하거나 여러 정책으로 나누고, 서버 이름과 ID URL을 자체 서버에 맞게 조정하세요.

### 서버 승인하기

허용 목록에서는 서버 등록과 사용 시점 기능을 모두 승인하세요. 다음 정책은 원격 서버가 예상한 ID URL을 가지고 `example`로 등록될 때만 승인합니다. 그리고 등록된 그 서버의 읽기 전용 도구 호출, 리소스 읽기, 프롬프트 가져오기를 허용합니다.

```plaintext
// Permit registration with the expected name and identity URL.
permit (principal, action == MCP::Action::"register", resource)
when {
  resource in MCP::Server::"example" &&
  resource.identityURL == "https://mcp.example.com/mcp"
};

// Permit read-only tool calls.
permit (principal, action == MCP::Action::"invokeTool", resource)
when {
  resource in MCP::Server::"example" &&
  resource.readOnly == true
};

// Permit resource reads.
permit (principal, action == MCP::Action::"readResource", resource)
when { resource in MCP::Server::"example" };

// Permit prompt retrieval.
permit (principal, action == MCP::Action::"getPrompt", resource)
when { resource in MCP::Server::"example" };
```

이름과 ID URL을 모두 일치시키면 정식 등록이 확립됩니다. 이렇게 하면 개발자가 승인된 이름으로 다른 엔드포인트를 등록하거나 승인된 엔드포인트를 다른 이름으로 등록하지 못합니다. 개발자에게 리소스나 프롬프트 기능이 필요하지 않다면 해당 permit을 제거하세요.

### MCP elicitation으로 확인 요구하기

MCP를 통해 요청마다 확인을 요구하려면 `@requireApproval`을 사용하세요. 요청이 어노테이션이 있는 `permit`과 일치하면, 게이트웨이는 관리 대상 요청을 보낸 동일한 MCP 클라이언트 세션에 `elicitation/create` 요청을 보냅니다. 사람이 조작하는 클라이언트에서는 에이전트를 운영하는 사람에게 프롬프트가 표시되고, 그 사람이 진행할지 결정합니다.

다음 정책은 `example`로 등록된 서버의 읽기 전용이 아닌 도구에 확인을 요구합니다. 서버를 등록하거나 다른 기능을 사용하는 데 필요한 permit과 함께 사용하세요. 어노테이션 문자열은 elicitation에 표시되는 이유가 됩니다.

```plaintext
@requireApproval("non-read-only tool call")
permit (principal, action == MCP::Action::"invokeTool", resource)
when {
  resource in MCP::Server::"example" &&
  resource.readOnly == false
};
```

도구 어노테이션은 서버가 제공하는 참고 정보입니다. `readOnly`를 선언하지 않은 도구에서는 기본값이 `false`이므로, 이 패턴은 어노테이션이 없는 도구에 확인을 요구합니다.

게이트웨이는 일치하는 요청을 다음과 같이 처리합니다.

```mermaid
flowchart TD
  request["Agent sends a governed MCP request"] --> evaluate["Gateway evaluates MCP policy"]
  evaluate -->|"Normal permit"| forward["Forward request"]
  evaluate -->|"No permit or matching forbid"| deny["Deny request"]
  evaluate -->|"Permit with @requireApproval"| elicit["Send MCP elicitation to connected client"]
  elicit --> confirm{"Client returns explicit confirmation?"}
  confirm -->|"No, unsupported, or error"| deny
  confirm -->|"Yes"| reevaluate["Re-evaluate with approval digest"]
  reevaluate -->|"Allowed"| forward
  reevaluate -->|"Denied or changed"| deny
```

프롬프트는 서버 또는 게이트웨이 도구를 식별하고 어노테이션의 이유를 포함합니다. 원시 도구 인수는 포함하지 않습니다. 일치하는 요청마다 새로운 확인이 필요합니다. 확인 후 게이트웨이는 응답을 평가된 권한 부여 요청에 묶는 다이제스트를 사용해 요청을 다시 평가합니다.

이 메커니즘은 사람이 조작하는 클라이언트를 위한 확인용 안전장치로 사용하세요. 관리자 승인이나 직무 분리를 제공하지는 않습니다. 자율 MCP 클라이언트는 프로토콜 내 elicitation에 프로그래밍 방식으로 응답할 수 있습니다. 절대 실행되어서는 안 되는 작업에는 `forbid`를 사용하세요.

요청을 보낸 클라이언트 세션이 MCP elicitation을 처리할 수 없거나, 사용자가 거절하거나, elicitation이 실패하거나, 재평가에서 요청이 허용되지 않으면 요청이 거부됩니다. `sbx mcp add`는 elicitation을 표시할 수 없으므로, `@requireApproval`이 있는 등록 permit은 거부로 이어집니다. `code-mode` 내부에서의 호출을 포함해 elicitation을 전달할 수 없는 실행 컨텍스트에서 이루어진 도구 호출도 거부됩니다.

### 서버 접근 철회하기

더 넓은 규칙이 허용하는 서버의 접근을 철회하려면 등록 시점과 사용 시점에서 차단하세요. 등록 규칙은 향후 `sbx mcp add` 작업을 제어하고, 사용 시점 규칙은 이미 등록되었거나 로드된 서버의 요청을 제어합니다.

ID URL을 일치시켜 서버의 향후 등록을 막습니다.

```plaintext
forbid (principal, action == MCP::Action::"register", resource)
when { resource.identityURL == "https://mcp.example.com/mcp" };
```

서버를 가리키는 등록된 이름마다 사용 시점 요청을 거부합니다.

```plaintext
forbid (principal, action == MCP::Action::"invokeTool", resource)
when { resource in MCP::Server::"example" };

forbid (principal, action == MCP::Action::"readResource", resource)
when { resource in MCP::Server::"example" };

forbid (principal, action == MCP::Action::"getPrompt", resource)
when { resource in MCP::Server::"example" };
```

등록은 저장된 상태로 유지되며 계속 나열하거나 로드할 수 있습니다. 이 규칙은 해당 ID URL의 추가 등록을 막고, 등록된 이름으로 이루어지는 관리 대상 사용을 거부합니다. 서버가 다른 이름으로도 등록되었다면 그 이름에 대한 사용 시점 규칙도 추가하세요.

OAuth 인증 도우미는 등록된 서버의 하위 항목이 아니라 기본 제공 게이트웨이 도구입니다. 에이전트가 서버에 대한 인증을 시작하지 못하게 하려면 도우미를 별도로 관리하세요.

```plaintext
forbid (principal, action == MCP::Action::"invokePrimordial", resource)
when { resource in MCP::Primordial::"example-authorize" };
```

### 호스트에서 실행되는 서버 제한하기

로컬 stdio 서버는 샌드박스 VM 외부의 호스트에서 실행됩니다. 여기에는 명시적인 호스트 명령과 호스트 Docker로 시작되는 OCI 패키지 stdio 서버가 포함됩니다. 이 경계에 대한 자세한 내용은 [Docker Engine 격리](../../../sandboxes/security/isolation.md#docker-engine-isolation)를 참고하세요.

그 밖의 등록을 허용하는 차단 목록 정책에서 호스트 실행 서버 유형을 거부합니다.

```plaintext
forbid (principal, action == MCP::Action::"register", resource)
when { resource.type == "local-stdio" };
```

`local-stdio`는 Docker 컨테이너를 시작하는 명령을 포함한 명시적 명령과, `--local`을 사용해 레지스트리 또는 매니페스트 메타데이터에서 해석된 OCI 패키지 stdio 서버를 포함합니다.

## 변경 사항이 적용되는 시점

등록 규칙은 서버를 `sbx mcp add`로 등록할 때 평가됩니다. 등록 규칙을 변경하는 것만으로는 기존 등록이 제거되거나 이미 로드된 서버가 중지되지 않습니다.

사용 시점 규칙은 샌드박스가 도구 호출, 리소스 읽기, 프롬프트 가져오기, 기본 제공 게이트웨이 도구 호출 같은 관리 대상 MCP 요청을 보낼 때 MCP 게이트웨이가 평가합니다. 정책 변경 사항이 [개발자의 머신에 동기화되면](index.md#when-policy-changes-reach-developers) 사용 시점 규칙은 게이트웨이를 통한 이후의 관리 대상 MCP 요청에 적용됩니다.

이미 등록되었거나 로드된 MCP 서버의 사용을 막으려면 등록된 서버 이름에 대한 사용 시점 규칙을 추가하세요. 자세한 내용은 [서버 접근 철회하기](#withdraw-server-access)를 참고하세요.
