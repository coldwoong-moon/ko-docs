<!-- 원문: https://docs.docker.com/ai-governance/troubleshooting/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 거버넌스 문제 해결

이 문제들은 샌드박스가 접근하고 마운트할 수 있는 대상을 제어하는 거버넌스 규칙과, 그 결정을 기록하는 감사 로그에서 발생합니다. 그 밖의 Docker Sandboxes 문제는 [문제 해결](../sandboxes-cli/troubleshooting.md)을 참고하세요.

## 명령이 "global network policy has not been initialized"로 실패함

네트워크 사전 설정이 지정되지 않았고, CI 파이프라인이나 스크립트처럼 CLI가 대화형 터미널에서 실행되고 있지 않아 선택하라는 프롬프트를 표시할 수 없는 경우입니다. `sbx run`, `sbx create`, `sbx exec`처럼 샌드박스를 다루는 명령은 사전 설정이 지정될 때까지 이 오류를 반환합니다. 먼저 사전 설정을 지정하세요.

```console
$ sbx policy init balanced
```

사용할 수 있는 값은 `allow-all`(Open), `balanced`(Balanced), `deny-all`(Locked Down)입니다. 자세한 내용은 [프롬프트 없이 사전 설정 지정하기](local/network-rules.md#set-the-preset-without-the-prompt)를 참고하세요.

## 에이전트가 패키지를 설치하거나 API에 접근할 수 없음

Docker Sandboxes는 [네트워크 규칙](local/network-rules.md)을 사용해 아웃바운드 트래픽을 제어합니다. 에이전트가 패키지를 설치하거나 외부 API를 호출하지 못한다면 목적지가 허용되지 않았을 가능성이 높습니다. 어떤 요청이 차단되고 있는지 확인하세요.

```console
$ sbx policy log
```

그런 다음 워크플로에 필요한 목적지를 허용합니다.

```console
$ sbx policy allow network "*.npmjs.org,*.pypi.org,files.pythonhosted.org"
```

대신 모든 아웃바운드 트래픽을 허용하려면 다음과 같이 합니다.

```console
$ sbx policy allow network "**"
```

`sbx policy allow`로 요청 차단이 해제되지 않으면 [로컬 허용 규칙이 효과가 없음](#a-local-allow-rule-has-no-effect)을 참고하세요.

## 샌드박스의 모든 요청이 차단됨

정책 강제 적용이 유효한 조직 정책을 가져올 수 없으면, 규칙이 무엇을 허용하든 거부로 처리되어(fail closed) 모든 네트워크 요청과 작업 공간 마운트를 차단합니다. 차단된 요청이 반환하는 메시지에서 이유를 알 수 있습니다.

- `Denied because governance could not be resolved`: `sbx policy ls`를 실행합니다. 상태 줄에 `Governance: Unresolved`가 표시되면 [`sbx policy ls`에 Governance: Unresolved가 표시됨](#sbx-policy-ls-shows-governance-unresolved)을 참고하세요.
- `Denied because the policy snapshot is stale`: 데몬과 거버넌스 서비스의 연결이 끊어졌거나 Docker 세션이 만료되었습니다. 네트워크 연결을 확인하고, 문제가 계속되면 `sbx login`을 실행해 다시 로그인하세요.

## 로컬 허용 규칙이 효과가 없음

로컬 허용 규칙을 추가한 후에도 목적지가 계속 차단된다면 조직 정책이 강제되고 있을 가능성이 높습니다. `sbx policy ls`를 실행하고 상태 줄에서 `Governance: Managed by <org>`를 확인하세요. 조직 정책이 강제되면 로컬 허용 규칙은 비활성 상태가 되며, 조직 정책이 허용하는 범위를 완화할 수 없습니다.

이를 확인하려면 `sbx policy ls --wide --include-inactive`를 실행하고 규칙의 `STATUS` 열에 `inactive`가 표시되는지 확인하세요.

다른 목적지에 대한 접근이 필요하면 관리자에게 조직 정책 업데이트를 요청하세요. 자세한 내용은 [조직 정책과 로컬 및 키트 규칙의 관계](organization/policies/index.md#how-organization-policy-relates-to-local-and-kit-rules)를 참고하세요.

## `sbx policy ls`에 Governance: Unresolved가 표시됨

Docker가 어느 조직이 계정을 관리하는지 판단할 수 없습니다. 예를 들어 Audit only 또는 Enforce policies 중 어느 쪽으로든 AI 거버넌스가 켜진 조직 둘 이상에 계정이 속해 있을 때 발생합니다. 상태 아래의 `Details` 줄에서 원인을 설명합니다.

충돌이 해결될 때까지 정책 강제 적용은 거부로 처리되므로(fail closed) 로컬 허용 규칙으로 접근 권한을 부여할 수 없습니다. 충돌하는 거버넌스 구성을 해결하려면 해당 조직의 관리자에게 문의하세요.

## 요청이 "Approval required"로 차단됨

목적지에 사용자의 확인이 필요합니다. 일치하는 허용 또는 거부 규칙이 없고 강제되는 조직 정책도 없거나, 조직 정책이 목적지를 허용하지만 먼저 승인을 요구하는 경우입니다.

`sbx policy approval ls`를 실행해 대기 중인 요청을 확인하고 `sbx policy approval respond`로 응답하세요. 승인은 차단된 요청이 아니라 이후 요청에 적용되므로, 승인한 다음 작업을 다시 실행하세요. 자세한 내용은 [승인 요청에 응답하기](local/approvals.md)를 참고하세요.

## 허용된 호스트에서 HTTP 메서드나 경로가 차단됨

호스트 규칙이 허용하는 목적지라도 HTTP 규칙이 개별 메서드나 경로를 거부할 수 있습니다. 어떤 HTTP 규칙이 적용되는지 보려면 `sbx policy ls --type http`를 실행하세요. `sbx policy check network`는 호스트에 대한 결정만 보고하므로, 특정 요청이 거부되더라도 호스트를 허용된 것으로 표시합니다. 자세한 내용은 [HTTP 메서드와 경로 허용 또는 차단하기](local/network-rules.md#allow-or-block-http-methods-and-paths)를 참고하세요.

## 샌드박스가 작업 공간을 마운트할 수 없음

샌드박스가 `mount policy denied` 오류로 마운트에 실패하면, 조직 파일 시스템 정책이 경로를 허용하지 않거나 Docker Sandboxes가 경로를 해석하지 못한 것입니다.

데몬이 마지막으로 샌드박스를 로드했을 때 또는 샌드박스가 마지막으로 시작을 시도했을 때 작업 공간이 거부되었다면, `sbx ls`는 작업 공간 뒤에 `(blocked by policy)`를 표시합니다. 이 레이블은 정책 변경 사항이 동기화되어도 업데이트되지 않습니다. 차단된 샌드박스는 정책이 경로를 허용할 때까지 시작할 수 없지만 `sbx rm`으로 제거할 수 있습니다.

정책이 경로를 거부하면, 개발자 머신의 `sbx` 명령은 거부된 각 경로, 거부된 접근, 이유를 나열하는 오류를 반환합니다. 예를 들어 이름이 `block-ssh`인 거부 규칙이 `~/.ssh`의 읽기 전용 마운트를 거부하면 오류는 다음과 같습니다.

```text
mount policy denied: /Users/dev/.ssh: fs:mount:read denied: denied: rule "block-ssh" matched op(action=fs:mount:read, resource=fs:path:/Users/dev/.ssh)
```

| 부분   | 예제에서의 값                          | 설명                                                                                                                                                                    |
| ------ | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 경로   | `/Users/dev/.ssh`                      | 규칙과 대조한 해석된 경로                                                                                                                                               |
| 접근   | `fs:mount:read denied`                 | 거부된 접근. 둘 다 허용되지 않은 쓰기 가능한 마운트는 `fs:mount:read`와 `fs:mount:write`를 따로 나열합니다                                                              |
| 이유   | `denied: rule "block-ssh" matched ...` | 일치한 거부 규칙. 이름이 없는 거부 규칙은 `rule ""`로 나타납니다. 경로를 다루는 허용 규칙이 없으면 이유가 대신 `no allow rule matched`로 시작합니다                     |

관리자는 감사 로그에서 작업 유형이 `filesystem_mount`인 레코드로 같은 결정을 찾을 수 있습니다. 자세한 내용은 [작업 유형](reference/audit-records.md#action-types)을 참고하세요.

다음과 같은 일반적인 원인을 확인하세요.

| 원인 | 마운트가 거부되는 이유 | 해결 방법 |
| --- | --- | --- |
| 허용 규칙이 `**`가 아니라 `*`를 사용함 | `*` 하나는 경로 세그먼트 하나와 일치하므로, `~/*`는 `~/project`와 일치하지만 `~/project/src`와는 일치하지 않습니다 | `**`를 사용해 전체 디렉터리 트리와 일치시킵니다. 예: `~/**` |
| 작업 공간은 쓰기 가능하지만 정책은 `read`만 허용함 | 쓰기 가능한 작업 공간에는 `read`와 `write`가 모두 필요합니다 | 규칙에 `write`를 추가합니다 |
| 규칙이 `%USERPROFILE%`이나 `$HOME` 같은 환경 변수를 사용함 | 정책 엔진은 `~`만 확장하므로 변수는 리터럴 텍스트로 비교됩니다 | 변수를 `~`로 바꿉니다. 예: `~/**` |
| 규칙이 다른 운영 체제의 경로 형식을 사용함 | `/data/**` 같은 macOS 또는 Linux 경로는 `C:\data` 같은 Windows 경로나 `\\wsl.localhost\<distro>\`로 시작하는 WSL 경로와 일치하지 않습니다 | 개발자의 운영 체제 형식으로 규칙을 추가합니다 |
| 규칙의 대소문자가 macOS 또는 Linux 경로와 일치하지 않음 | macOS와 Linux 경로는 대소문자를 구분하므로 `~/Projects/**`는 `~/projects/app`과 일치하지 않습니다 | 디스크에 있는 디렉터리 이름의 대소문자와 맞춥니다 |
| 작업 공간이 어떤 규칙도 허용하지 않는 디렉터리를 가리키는 심볼릭 링크임 | 정책은 링크가 아니라 링크가 가리키는 디렉터리를 확인합니다 | 링크의 대상 디렉터리를 허용하거나 대상을 직접 마운트합니다 |

경로를 작성하고 일치시키는 방식은 [파일 시스템 마운트 규칙 구문](reference/filesystem-rules.md)을 참고하세요.

## 조직 정책 변경 사항이 적용되지 않음

관리자가 조직 정책을 업데이트한 후 변경 사항이 개발자 머신에 도달하는 데 최대 5분이 걸립니다. 개발자 머신에 바로 적용하려면 `sbx policy refresh`를 실행하세요. 데몬을 다시 시작하거나 실행 중인 샌드박스를 중지하지 않고 최신 조직 정책을 가져와 적용합니다.

새로 고친 정책은 새 연결에만 적용됩니다. 이전 정책이 허용하는 동안 샌드박스가 연 연결은 새 정책이 거부하더라도 열린 상태로 유지됩니다. 이러한 연결을 닫으려면 샌드박스를 다시 시작하세요.

동기화된 변경 사항이 효력을 발휘하는 시점은 정책 유형에 따라서도 다릅니다. 자세한 내용은 [정책 변경 사항이 개발자에게 적용되는 시점](organization/policies/index.md#when-policy-changes-reach-developers)을 참고하세요.

## 감사 레코드가 누락됨

조직의 감사 로그에 특정 구성원의 레코드가 없다면 다음을 확인하세요.

- AI 거버넌스가 꺼져 있지 않아야 합니다. 레코드는 거버넌스 모드가 Audit only 또는 Enforce policies인 동안 로그인한 조직 구성원에게서만 생성됩니다. Docker Home의 **AI Platform** > **Manage**에서 모드를 확인하세요. 자세한 내용은 [AI 거버넌스 켜기](organization/manage-governance.md#turn-on-ai-governance)를 참고하세요.
- 구성원이 조직에 로그인되어 있고 AI Governance 라이선스가 있어야 합니다. 조직이 정책을 강제한다면 구성원의 머신에서 `sbx policy ls`를 실행하고 상태 줄에서 `Governance: Managed by <org>`를 확인하세요.
- 구성원이 최신 버전의 Docker Sandboxes를 실행해야 합니다. `sbx version`을 실행해 확인하고, 필요하면 최신 버전을 [설치](../sandboxes-cli/install.md)하세요.
- 클라우드 전달이 켜져 있어야 합니다. 레코드는 클라우드 전달을 통해서만 Docker Home의 감사 이벤트와 SIEM 스트리밍에 도달합니다. 호스팅된 감사 로그가 제공되기 전에 로컬 감사 로깅을 사용하던 조직은 클라우드 전달이 꺼진 상태로 시작합니다. 자세한 내용은 [감사 전달 구성](organization/audit/configure.md)을 참고하세요.
- 로컬 파일이 완료된 상태여야 합니다. 로컬 전달에서 데몬은 레코드를 `.tmp` 파일에 쓰고, 5분, 이벤트 1000개, 50 MiB 중 하나에 도달하거나 데몬이 정상적으로 종료될 때 파일 이름을 `.jsonl`로 바꿉니다. 자세한 내용은 [레코드가 저장되는 위치](organization/audit/index.md#where-records-are-stored)를 참고하세요.
