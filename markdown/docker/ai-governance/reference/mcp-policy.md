<!-- 원문: https://docs.docker.com/ai-governance/reference/mcp-policy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MCP 정책 레퍼런스

MCP 정책은 Docker의 `MCP` 네임스페이스를 사용해 Cedar로 작성하는 조직 정책입니다. 이 레퍼런스는 Docker의 [MCP 게이트웨이](../../sandboxes-cli/mcp-gateway.md)를 통해 샌드박스에 제공되는 Model Context Protocol(MCP) 활동에 대한 Docker 고유의 정책 표면을 정의합니다. MCP 정책은 개발자가 서버를 등록할 때와 에이전트가 MCP 게이트웨이를 사용할 때 적용됩니다. 등록 규칙은 향후 `sbx mcp add` 작업을 제어합니다. 사용 시점 규칙은 이미 등록되었거나 로드된 서버의 도구 호출, 기본 제공 게이트웨이 도구, 리소스 읽기, 프롬프트 가져오기를 제어합니다.

일반적인 정책 패턴은 이 레퍼런스와 함께 [조직 MCP 접근 정책](../organization/policies/mcp.md)을 참고하세요. Cedar 언어는 [Cedar 문서](https://docs.cedarpolicy.com/)를 참고하세요.

## 평가 모델

Cedar는 주체(principal), 작업(action), 리소스(resource), 컨텍스트(context)를 기준으로 MCP 요청을 평가합니다. Docker MCP 정책에서는 정책 범위가 주체를 제공합니다. 정책은 작업, 리소스, 컨텍스트를 기준으로 작성하세요. `principal in ...`, `principal.role`, `principal.tenant`처럼 주체 어트리뷰트를 참조하는 절은 일치하지 않습니다.

관리 대상 MCP 활동은 기본적으로 거부됩니다. 일치하는 `permit`이 허용하지 않는 한 요청은 차단됩니다. 일치하는 `forbid`는 `@requireApproval` 어노테이션이 있는 permit을 포함한 모든 `permit`보다 우선합니다.

Docker Sandboxes가 사용자에 대해 MCP 정책을 평가하는 시점은 [MCP 정책이 적용되는 위치](../organization/policies/mcp.md#where-mcp-policy-applies)를 참고하세요.

작업을 지정하지 않은 `permit`은 Cedar 평가에 도달하는 모든 MCP 작업과 일치합니다.

```plaintext
permit (principal, action, resource);
```

## 작업

| 작업 | 관리 대상 | 참고 |
| --- | --- | --- |
| `register` | MCP 서버 등록 | 서버 등록에는 명시적인 `permit`이 필요합니다. 서버 어트리뷰트를 사용해 등록 범위를 지정하세요. |
| `invokeTool` | MCP 도구 호출 | 대부분의 도구 접근 정책은 이 작업을 대상으로 합니다. |
| `invokePrimordial` | 기본 제공 게이트웨이 도구 호출 | `mcp-exec`, `mcp-add`, `code-mode`, OAuth 인증 도우미 같은 기본 제공 게이트웨이 도구에 적용됩니다. |
| `readResource` | MCP 리소스 읽기 | 규칙은 `MCP::Resource`와 `resource.uri`에 일치합니다. |
| `getPrompt` | MCP 프롬프트 가져오기 | 규칙은 `MCP::Prompt`와 `resource.name`에 일치합니다. |
| `listTools` | MCP 도구 나열 | 스키마에 정의되어 있지만 Cedar로 통제되지 않습니다. 도구 목록에는 호출 시 거부되는 도구가 포함될 수 있습니다. |
| `listResources` | MCP 리소스 나열 | 스키마에 정의되어 있지만 Cedar로 통제되지 않습니다. 리소스 목록에는 정책이 거부하는 리소스가 포함될 수 있습니다. |
| `subscribeResource` | MCP 리소스 구독 | 스키마에 정의되어 있지만 Cedar로 통제되지 않습니다. |

## 자료

요청에 해당하는 MCP 엔터티 유형과 어트리뷰트로 리소스를 일치시킵니다.

| 엔터티 | 일치 기준 | 참고 |
| --- | --- | --- |
| `MCP::Server` | 등록된 서버 이름 | 정식 서버 ID는 엔터티 ID가 아니라 `resource.identityURL` 어트리뷰트입니다. |
| `MCP::Tool` | 접두사 없는 도구 이름 | `resource.name`을 사용하세요. 표시용 접두사는 포함되지 않습니다. 접두사 없는 이름과의 일치는 그 이름의 도구를 노출하는 모든 서버에 적용됩니다. |
| `MCP::Resource` | 리소스 URI | `resource.uri`를 사용하세요. |
| `MCP::Prompt` | 프롬프트 이름 | `resource.name`을 사용하세요. |
| `MCP::Primordial` | 기본 제공 게이트웨이 도구 이름 | 특정 기본 제공 게이트웨이 도구는 엔터티 참조로 일치시키세요. |

예는 다음과 같습니다.

```plaintext
resource in MCP::Server::"notion"
resource.name == "move_file"
resource.uri like "*/docs/*"
resource in MCP::Primordial::"code-mode"
```

## 리소스 어트리뷰트

도구 어노테이션 어트리뷰트는 MCP 도구 어노테이션이나 카탈로그 메타데이터에서 가져오는 참고 정보입니다.

| 어트리뷰트 | 적용 대상 | 참고 |
| --- | --- | --- |
| `resource.name` | 도구 및 프롬프트 | 도구의 경우 표시용 접두사가 붙은 이름이 아니라 접두사 없는 도구 이름입니다. |
| `resource.uri` | 리소스 | `like` 같은 문자열 연산자와 함께 사용하세요. |
| `resource.readOnly` | 도구 | 도구가 선언하지 않으면 기본값은 `false`입니다. |
| `resource.destructive` | 도구 | 도구가 선언하지 않으면 기본값은 `true`입니다. |
| `resource.idempotent` | 도구 | 도구가 선언하지 않으면 기본값은 `false`입니다. |
| `resource.openWorld` | 도구 | 도구가 선언하지 않으면 기본값은 `true`입니다. |
| `resource.type` | 서버 | 서버 등록 규칙에 사용하세요. 자세한 내용은 [서버 유형 값](#server-type-values)을 참고하세요. |
| `resource.identityURL` | 서버 | 정식 서버 ID. 값은 등록 유형에 따라 다릅니다. 자세한 내용은 [서버 ID 값](#server-identity-values)을 참고하세요. |
| `resource.requiresOAuth` | 서버 | 서버 등록 규칙에 사용하세요. |
| `resource.requiresNetwork` | 서버 | 서버 등록 규칙에 사용하세요. |
| `resource.command` | 서버 | 사용 가능한 경우 `npx`나 `docker` 같은 로컬 stdio 서버 명령. 원격 서버와 명령 세부 정보를 포함하지 않는 등록에서는 비어 있습니다. |
| `resource.args` | 서버 | 사용 가능한 경우 로컬 stdio 서버 인수. 집합(set)이므로 `.contains()`로 값을 일치시킬 수 있습니다. 명령 세부 정보를 사용할 수 없으면 비어 있습니다. |

문자열 어트리뷰트에는 `like`를 사용하세요. Cedar에서 `like`는 `*`를 와일드카드로 사용하고, 전체 문자열과 일치시키며, `?`를 리터럴 문자로, `\*`를 리터럴 별표로 취급합니다.

`.contains()`는 `resource.args` 같은 집합 어트리뷰트에만 사용하세요. 문자열 어트리뷰트에는 `like`를 사용하세요.

### 서버 유형 값

MCP 게이트웨이를 통한 등록에는 다음 값이 사용됩니다.

- `local-stdio`: 호스트에서 실행되는 stdio 서버. 명시적 명령과, `--local`을 사용해 메타데이터에서 해석된 OCI 패키지 stdio 서버가 포함됩니다.
- `container-stdio`: `--local` 없이 메타데이터에서 해석된 OCI 패키지 서버. 이 값은 `register` 결정에 나타날 수 있지만, MCP 게이트웨이는 이 서버 유형을 연결하거나 실행할 수 없습니다.
- `remote-dcr`: OAuth가 필요 없거나 OAuth Dynamic Client Registration을 지원하는 원격 엔드포인트.
- `remote-no-dcr`: Dynamic Client Registration을 지원하지 않는 원격 OAuth 엔드포인트.

### 서버 ID 값

원격 서버의 경우 `resource.identityURL`은 엔드포인트 URL입니다. 명시적 로컬 명령의 경우 호스트에서 해석된 실행 파일 경로입니다. `--local` 메타데이터 등록의 경우 레지스트리나 매니페스트 URL이 아니라 `local://stdio/<name>`입니다.

## 컨텍스트 필드

| 필드 | 참고 |
| --- | --- |
| `context.request_time` | 도구 호출, 기본 제공 게이트웨이 도구 호출, 리소스 읽기, 프롬프트 가져오기에 바인딩됩니다. 등록 요청에는 포함되지 않습니다. |
| `context.args` | 게이트웨이가 평가하는 `invokeTool` 및 `invokePrimordial` 요청의 인수. 인수를 JSON 객체로 사용할 수 있을 때 존재합니다. |

`context.request_time`을 조건으로 하는 등록 `permit`은 일치하지 않으므로 등록은 기본 거부로 처리됩니다.

도구 호출 인수 규칙은 `context has args`와 필드 검사로 보호하세요.

```plaintext
permit (principal, action == MCP::Action::"invokeTool", resource)
when {
  resource.name == "approve_expense" &&
  context has args &&
  context.args has amount &&
  context.args.amount <= 500
};
```

누락된 인수를 조건으로 하는 `permit`은 일치하지 않으므로 요청은 기본 거부로 처리됩니다. 누락된 인수를 조건으로 하는 `forbid`는 일치하지 않으므로 요청을 차단하지 않습니다.

`context.args`에는 객체 형태의 도구 인수만 표시됩니다. 지원되지 않거나 형식이 잘못된 인수는 생략됩니다.

## 승인 어노테이션

일치하는 요청이 실행되기 전에 MCP elicitation을 통한 세션 내 확인을 요구하려면 `permit` 구문에 `@requireApproval("reason")`을 사용하세요.

```plaintext
@requireApproval("write tool call")
permit (principal, action == MCP::Action::"invokeTool", resource)
when { resource.readOnly == false };
```

요청이 어노테이션이 있는 `permit`과 일치하고 이를 재정의하는 `forbid`가 없으면, 정책 엔진은 승인 필요 결과를 반환합니다. 어노테이션 문자열은 elicitation 이유로 표시됩니다. 승인 필요 결과는 일반 `permit`보다 우선합니다. 일치하는 `forbid`는 elicitation 없이 요청을 거부합니다.

요청 흐름과 신뢰 모델은 [MCP elicitation으로 확인 요구하기](../organization/policies/mcp.md#require-confirmation-with-mcp-elicitation)를 참고하세요.

승인에는 사용자에게 MCP elicitation 요청을 표시할 수 있는 클라이언트 세션이 필요합니다. 승인을 위해 요청을 표시할 수 없으면 요청이 거부됩니다. 승인은 세션 내 확인이며 대역 외 승인 워크플로가 아닙니다. 각 확인은 권한 부여 요청 하나에 적용됩니다. 클라이언트가 확인하면 게이트웨이는 승인 다이제스트를 사용해 요청을 다시 평가합니다.

`sbx mcp add`는 elicitation 요청을 표시할 수 없습니다. 따라서 `@requireApproval`이 있는 등록 permit은 거부로 이어집니다.

정확한 어노테이션 이름 `@requireApproval`만 승인 동작을 적용합니다. `@requireConsent`나 `@requireConfirmation` 같은 다른 어노테이션 이름은 승인을 요구하지 않습니다.

## 제한 사항

- 도구 및 리소스 나열 작업은 Cedar로 통제되지 않습니다. 목록에는 샌드박스가 사용하려고 하면 정책이 거부하는 항목이 포함될 수 있습니다.
- 실행 컨텍스트가 MCP elicitation을 요청을 보낸 클라이언트에 전달할 수 없으면 승인이 필요한 요청은 거부됩니다. 여기에는 `code-mode` 내부에서 이루어진 도구 호출이 포함됩니다.
- 등록 규칙은 서버를 등록할 때 평가됩니다. 등록 규칙만으로는 기존 등록이 제거되거나 이미 로드된 서버가 중지되지 않습니다. 기존 등록은 `invokeTool`, `readResource`, `getPrompt` 같은 사용 시점 규칙으로 관리하세요.
- `resource.command`나 `resource.args`를 사용하는 서버 명령 및 인수 규칙은 해석된 서버 등록에 로컬 stdio 명령 세부 정보가 포함된 경우에만 적용됩니다. 원격 서버와 메타데이터에서 해석된 로컬 서버는 이 어트리뷰트의 값이 비어 있을 수 있습니다. 명령 세부 정보와 관계없이 호스트 실행 서버를 일치시키려면 `resource.type == "local-stdio"`를 사용하세요.
- 주체 기반 규칙은 효력이 없습니다. 사용자를 대상으로 지정하려면 조직 및 팀 정책 범위를 사용하세요.
- MCP 정책에서는 서버 그룹이 지원되지 않습니다. 서버를 개별적으로 참조하세요.
