<!-- 원문: https://docs.docker.com/ai-governance/organization/policies/network/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 조직 네트워크 접근 정책

**구독:** AI Governance<br>
**대상:** 관리자

네트워크 접근 정책은 샌드박스에서 나가는 연결을 제어하는 조직 정책입니다. 개발자에게 조직 정책이 강제되면 해당 개발자의 샌드박스는 네트워크 규칙이 허용하는 목적지에만 접근할 수 있습니다. 각 정책에는 워크플로에 필요한 호스트, IP 범위, 포트를 허용하거나, 사용할 수 없는 상태로 유지해야 하는 목적지를 차단하는 규칙이 하나 이상 들어 있습니다. 규칙은 요청의 HTTP 메서드, 경로, 쿼리 매개변수와도 일치시킬 수 있으므로, 정책에서 API 전체를 허용하지 않고 일부만 허용할 수 있습니다.

개발자는 [로컬 정책](../../local/network-rules.md)으로 자신의 머신에 네트워크 규칙을 추가할 수도 있지만, 강제된 조직 정책 아래에서는 조직의 허용 규칙만 접근 권한을 부여합니다. 자세한 내용은 [조직 정책과 로컬 및 키트 규칙의 관계](index.md#how-organization-policy-relates-to-local-and-kit-rules)를 참고하세요.

사람이 확인해야 하는 목적지에 대해서는 정책이 접근을 바로 부여하는 대신 승인을 요구하게 할 수 있습니다. 이 페이지에서는 규칙이 무엇과 일치할 수 있는지, 승인이 어떻게 동작하는지, 변경 사항이 언제 개발자에게 적용되는지 설명합니다. 네트워크 접근 정책을 만들려면 [조직 정책 생성 및 관리](create-manage.md)를 참고하세요.

## 네트워크 규칙이 일치시킬 수 있는 대상

각 규칙에는 선택 사항인 **Rule name**, 규칙이 무엇과 일치하는지 결정하는 **Type**, 그리고 **Allow** 또는 **Deny** 중 하나인 **Decision**이 있습니다. 유형은 목적지 전체를 다루는 **All traffic** 또는 한 목적지에 대한 특정 요청을 다루는 **HTTP**입니다.

### All traffic 규칙

**All traffic** 규칙은 포트, 메서드, 경로에 관계없이 나열한 목적지로 가는 모든 요청과 일치합니다.

- **Protocols**에서 **TCP**, **UDP**, **Both** 중 하나를 선택합니다.
- **Destinations**에서 규칙이 다룰 호스트, IP 주소 또는 CIDR 범위를 추가합니다. `example.com:8080`처럼 포트를 추가하지 않으면 목적지는 모든 포트와 일치합니다.

### HTTP 규칙

**HTTP** 규칙은 지정한 메서드, 경로, 쿼리 매개변수를 가진 HTTP 요청에만 일치합니다.

- **Destination**에 규칙이 다룰 호스트 또는 IP 주소를 입력합니다. 포트를 추가하지 않으면 모든 포트와 일치합니다. 목적지는 스킴과 경로 없이 입력합니다. 즉, `https://api.github.com/repos`가 아니라 `api.github.com`으로 입력합니다.
- **HTTP methods**에서 규칙을 적용할 메서드를 선택합니다. 모든 메서드를 선택하려면 **Select all**을, `GET`, `HEAD`, `OPTIONS`를 선택하려면 **Read-only**를 사용합니다. 메서드를 하나 이상 선택하세요. 메서드를 선택하지 않은 규칙은 유효성 검사에 실패합니다. 작성기에는 `CONNECT`와 `TRACE`가 표시되지 않는데, 이는 `--method ANY`가 모든 HTTP 메서드와 일치하는 CLI와 다른 점입니다.
- **Path patterns**에서 `/repos/*`, `/v1/**`처럼 규칙이 다룰 경로를 하나 이상 추가합니다. 모든 경로와 일치시키려면 비워 둡니다.
- **Query parameters**에서 `ref=Release*`처럼 요청에 반드시 포함되어야 하는 매개변수마다 `name=value` 항목을 추가합니다. 각 항목 뒤에 Enter를 누르거나 항목을 `&`로 구분합니다. 요청은 모든 항목을 포함할 때만 일치합니다. 모든 쿼리 문자열과 일치시키려면 비워 둡니다. 항목은 규칙의 모든 경로 패턴에 적용됩니다.

HTTP 규칙의 경로는 모두 그 규칙의 단일 목적지에 속하므로, 두 번째 호스트의 경로를 다루려면 두 번째 규칙을 추가하세요. 패턴과 쿼리 매개변수 구문, 그리고 HTTP 규칙이 **All traffic** 규칙과 결합되는 방식은 [HTTP 규칙](../../reference/network-rules.md#http-method-and-path)을 참고하세요.

## 승인이 필요한 접근

네트워크 접근 정책은 접근을 바로 부여하는 대신 승인을 요구할 수 있습니다. 정책이 허용하는 목적지라도 개발자가 확인하기 전에는 접근할 수 없습니다. 따라서 허용 목록을 실제로 쓸 수 있을 만큼 넓게 유지하면서도, 에이전트가 접근하려는 각 목적지를 사람이 확인하게 할 수 있습니다. 정책을 만들거나 편집할 때 이 기능을 켜려면 [조직 정책 생성 및 관리](create-manage.md)를 참고하세요.

조직 정책에서 승인은 개별 규칙이 아니라 정책의 속성이므로, 승인을 켜면 그 정책의 모든 허용 규칙에 적용됩니다. 목적지를 허용하는 정책 중 승인을 요구하는 정책이 하나도 없을 때만 그 목적지에 바로 접근할 수 있습니다. 승인을 요구하는 정책도 일치하면 다른 정책이 무엇을 허용하든 요청에 승인이 필요합니다.

요청은 다음과 같이 처리됩니다.

```mermaid
flowchart TD
  request["Sandbox sends an outbound request"] --> denied{"Does any deny rule match?"}
  denied -->|"Yes, from any source"| block["Block request"]
  denied -->|"No"| orgallow{"Does an organization policy allow it?"}
  orgallow -->|"No"| block
  orgallow -->|"Yes"| needs{"Does any allowing policy require approval?"}
  needs -->|"No"| allow["Allow request"]
  needs -->|"Yes"| approved{"Did the developer already approve this destination?"}
  approved -->|"Yes"| allow
  approved -->|"No"| ask["Block request and ask the developer to approve"]
  ask -.->|"Later requests after approval"| allow
```

개발자가 이미 승인한 목적지만 이 요구 사항을 충족합니다. 사전 설정 규칙, 키트 규칙, 개발자가 `sbx policy allow network`로 추가한 규칙은 이 요구 사항을 충족하지 못합니다. 또한 승인으로는 조직이 전혀 허용하지 않는 목적지에 접근할 수 없고, 거부 규칙을 재정의할 수도 없습니다. 목적지를 철회하려면 거부 규칙을 추가하세요. 거부 규칙은 이미 기록된 모든 승인보다 우선합니다.

개발자는 명령줄에서 승인 요청에 응답합니다. 개발자에게 표시되는 내용과 응답 방법은 [승인 요청에 응답하기](../../local/approvals.md)를 참고하세요.

## 변경 사항이 적용되는 시점

네트워크 정책은 모든 아웃바운드 요청마다 평가됩니다. 정책 변경 사항이 [개발자의 머신에 동기화되면](index.md#when-policy-changes-reach-developers) 이후 요청에 즉시 적용됩니다.

승인 요구 사항은 정책 변경 사항이 동기화된 시점부터 적용됩니다. 승인은 개발자의 머신에 기록되므로, 개발자가 이미 승인한 목적지에는 계속 접근할 수 있습니다.
