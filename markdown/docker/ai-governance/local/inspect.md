<!-- 원문: https://docs.docker.com/ai-governance/local/inspect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 정책 상태와 규칙 살펴보기

`sbx policy ls`를 사용해 어떤 정책과 규칙이 샌드박스에 적용되며 어디에서 왔는지 확인하고, `sbx policy inspect`를 사용해 하나의 정책이나 규칙을 전체 내용으로 확인합니다. 목록에는 로컬 정책, 키트, 조직의 규칙이 포함되므로, 추가한 규칙을 확인하고 요청이 허용되거나 차단된 이유를 알아낼 수 있습니다. 네트워크 활동을 보려면 [네트워크 정책 테스트 및 모니터링하기](test-monitor.md)를 참고하세요.

## 적용되는 정책 목록 표시하기

모든 활성 정책을 보려면 `sbx policy ls`를 실행합니다.

```console
$ sbx policy ls
POLICY                                 SOURCE   APPLIES TO          SUMMARY
default-deny-all                       local    all                 network: deny when no rule decides
local-policy                           local    all                 network: 42 allow, 1 deny; filesystem read: 1 allow; filesystem write: 1 allow
1b2633ea-e604-48bb-a5e6-3ac86ba383fe   kit      sandbox:my-sandbox  network: 3 allow
```

열은 다음과 같습니다.

- `POLICY`: 정책 이름입니다.
- `SOURCE`: 정책의 출처입니다. `local`은 사전 설정과 `sbx policy`로 추가한 규칙이 들어 있는 로컬 정책을 뜻합니다. `kit`은 [키트](../../sandboxes/kits/index.md)를 뜻합니다. `org`는 조직을 뜻합니다.
- `APPLIES TO`: 정책이 적용되는 샌드박스입니다. `all`은 정책이 전역이라는 뜻이고, `sandbox:<name>`은 한 샌드박스로 한정된다는 뜻입니다.
- `SUMMARY`: 유형과 결정별 규칙 항목 수입니다. 예를 들면 `network: 5 allow, 1 deny`입니다. 여러 대상을 지정하는 규칙은 대상마다 항목 하나로 집계됩니다.

`default-deny-all` 행은 기본 제공되는 대체 동작을 나타냅니다. 적용되는 어떤 정책도 요청을 결정하지 않으면 접근이 차단됩니다. 이 동작은 허용 규칙을 재정의하지 않습니다. 요약에서는 이를 명시적인 거부로 집계하지 않고 이 조건을 설명합니다. 각 사전 설정에서 일치하지 않는 요청을 처리하는 방식은 [규칙이 결합되는 방식](index.md#how-rules-combine)을 참고하세요.

## 한 샌드박스의 정책 목록 표시하기

전역 정책과 특정 샌드박스로 한정된 정책만 보려면 샌드박스 이름을 전달합니다.

```console
$ sbx policy ls my-sandbox
```

출력은 규칙을 유형별로 묶습니다. 예를 들어 로컬 정책에 허용된 호스트 42개와 명시적으로 거부된 호스트 1개가 있는 샌드박스의 네트워크 섹션은 다음과 같이 표시됩니다.

```text
NETWORK
  • allow 42 hosts from local-policy
  • deny 1 host from local-policy
  • fallback: deny when no rule decides from default-deny-all
```

대체 동작은 별도의 줄에 표시되므로 `deny 1 host`는 명시적인 거부만 집계합니다. 키트가 제공하는 정책 같은 다른 정책도 샌드박스의 요약에 포함됩니다. 각 규칙을 보려면 `--wide`를 추가합니다.

## 규칙 세부 정보 표시하기

`--wide`를 전달하면 각 규칙이 규칙 ID, 유형, 결정, 프로토콜, 리소스와 함께 별도의 행에 나열됩니다.

```console
$ sbx policy ls --wide
```

이 목록의 규칙 ID를 `sbx policy rm network --id`에 사용해 규칙을 제거합니다. 자세한 내용은 [규칙 제거하기](network-rules.md#remove-a-rule)를 참고하세요.

하나의 정책이나 규칙을 전체 내용으로 보려면 이름이나 규칙 ID를 `sbx policy inspect`에 전달합니다.

```console
$ sbx policy inspect local-policy
```

## 목록 필터링하기

필터는 요약 목록과 `--wide` 목록 모두에서 작동합니다.

- `--type`: `network`, `http`, `filesystem` 중 지정한 정책만 표시합니다.
- `--source`: `local`, `kit`, `org` 중 지정한 출처의 정책만 표시합니다.
- `--decision`: `allow` 또는 `deny` 규칙만 표시합니다.
- `--protocol`: `tcp` 또는 `udp`의 네트워크 규칙만 표시합니다.
- `--created-via`: 특정한 방식으로 만들어진 규칙만 표시합니다. 사전 설정 규칙은 `default`, 직접 추가한 규칙은 `added`, 키트나 애플리케이션이 추가한 규칙은 `provisioned`, 대상을 승인할 때 기록된 규칙은 `approval`을 전달합니다.

예를 들어 승인한 대상의 목록을 표시하려면 다음과 같이 합니다.

```console
$ sbx policy ls --wide --created-via approval
```

자세한 내용은 [승인 요청에 응답하기](approvals.md)를 참고하세요.

키트가 샌드박스에 추가한 규칙의 목록을 표시하려면 다음과 같이 합니다.

```console
$ sbx policy ls my-sandbox --source kit --wide
```

## HTTP 규칙 목록 표시하기

HTTP 메서드와 경로에 일치하는 규칙의 유형은 `http`입니다. 이 규칙만 나열하려면 `--type http`를 전달합니다.

```console
$ sbx policy ls --type http
```

`--wide` 목록에서 HTTP 규칙은 `METHOD`와 `PATH` 열을 채웁니다. 대상 전체와 일치하는 규칙은 두 열 모두에 `-`로 표시됩니다.

`SUMMARY` 열에서 HTTP 규칙은 네트워크 규칙으로 집계되며, 각 부분에는 일치하는 네트워크 계층의 레이블이 붙습니다. `L4`는 대상 전체와 일치하는 항목을, `L7`은 HTTP 메서드와 경로에도 일치하는 항목을 집계합니다.

```console
$ sbx policy ls
POLICY         SOURCE   APPLIES TO   SUMMARY
local-policy   local    all          network: 2 allow (L4), 1 deny (L7)
```

같은 결정에 두 계층의 항목이 모두 있으면 계층마다 따로 집계되며 L4가 먼저 표시됩니다. 호스트 허용 2개와 HTTP 허용 1개는 `network: 2 allow (L4), 1 allow (L7)`로 표시됩니다.

레이블은 목록에 HTTP 규칙이 하나 이상 포함된 경우에만 나타납니다. 필터와 숨겨진 비활성 규칙에 따라 목록에 포함되는 내용이 달라지므로, HTTP 규칙이 없는 필터링된 목록에는 `network: 42 allow`처럼 레이블이 없는 개수가 표시됩니다.

자세한 내용은 [HTTP 메서드와 경로](../reference/network-rules.md#http-method-and-path)를 참고하세요.

## 파일 시스템 마운트 규칙 목록 표시하기

파일 시스템 마운트 규칙은 샌드박스가 작업 공간으로 마운트할 수 있는 호스트 경로를 제어합니다. 이 규칙만 나열하려면 `--type filesystem`을 전달합니다.

```console
$ sbx policy ls --type filesystem
POLICY         SOURCE   APPLIES TO   SUMMARY
local-policy   local    all          filesystem read: 1 allow; filesystem write: 1 allow
```

로컬 정책은 위의 두 허용 항목에서 볼 수 있듯이 기본적으로 모든 경로에 대한 읽기와 쓰기 접근을 허용합니다. 읽기 규칙과 쓰기 규칙이 결합되는 방식은 [파일 시스템 마운트 규칙 구문](../reference/filesystem-rules.md)을 참고하세요.

## 조직 거버넌스 상태 확인하기

조직 정책이 강제되면 `sbx policy ls`는 상태 줄로 시작합니다.

```console
$ sbx policy ls
Governance: Managed by my-org · Sync: OK, last synced 08:21:01 · Hidden: 9 inactive rules. Show with: sbx policy ls --include-inactive

POLICY               SOURCE   APPLIES TO   SUMMARY
default filesystem   org      all          filesystem read: 2 allow; filesystem write: 7 allow, 2 deny
default network      org      all          network: 38 allow, 4 deny
```

`--wide` 목록은 같은 필드를 표 위의 `POLICY RULES` 블록으로 표시합니다.

- `Governance`는 어떤 조직이 정책을 관리하는지 보여줍니다.
- `Sync`는 데몬이 조직 정책을 마지막으로 가져온 시점을 보여줍니다. 오류나 오래된 타임스탬프가 표시되면 `sbx policy refresh`를 실행해 최신 조직 정책을 바로 가져와 적용하세요. 자세한 내용은 [조직 정책 변경 사항이 적용되지 않음](../troubleshooting.md#organization-policy-changes-arent-taking-effect)을 참고하세요.
- `Hidden`은 목록에서 제외된 비활성 규칙의 수를 보여줍니다. 자세한 내용은 [비활성 규칙 표시하기](#show-inactive-rules)를 참고하세요.

상태에 `Governance: Unresolved`가 표시되면 [`sbx policy ls`에 Governance: Unresolved가 표시됨](../troubleshooting.md#sbx-policy-ls-shows-governance-unresolved)을 참고하세요.

## 비활성 규칙 표시하기

조직 정책이 강제되면 로컬 및 키트 허용 규칙은 평가되지 않으므로 `sbx policy ls`는 이를 숨깁니다. 예를 들어 조직 정책이 허용 규칙 중 어떤 것을 재정의하는지 확인하기 위해 이 규칙을 나열하려면 `--include-inactive`를 `--wide`와 함께 전달합니다.

```console
$ sbx policy ls --wide --include-inactive
```

`STATUS` 열에는 각 규칙이 `active` 또는 `inactive`로 표시됩니다. 비활성 규칙은 조직 정책이 강제되는 동안 효과가 없습니다. 거부는 조직 정책에 더해 계속 적용되므로 로컬 및 키트 거부 규칙은 활성 상태로 유지되며 숨겨지지 않습니다. 자세한 내용은 [조직 정책과 로컬 및 키트 규칙의 관계](../organization/policies/index.md#how-organization-policy-relates-to-local-and-kit-rules)를 참고하세요.
